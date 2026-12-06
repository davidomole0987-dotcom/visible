import 'server-only';
import type { Match } from './types';

// Where each piece is sold: Google Lens visual search through SerpApi (serpapi.com),
// narrowed to one piece at a time with a text query. UK results by default.
export const searchConfigured = () => Boolean(process.env.SERPAPI_API_KEY);

interface LensMatch { title?: string; link?: string; source?: string; thumbnail?: string; in_stock?: boolean; price?: { extracted_value?: number; currency?: string } }

// Second-hand, social and image sites are not "where it's from".
const SKIP = /pinterest|instagram|tiktok|facebook|reddit|youtube|twitter|x\.com|tumblr|lookastic|lyst\.co\.uk\/(?:blog|magazine)|ebay|vinted|depop|etsy|aliexpress|temu|shein|wish\.com|dhgate|alibaba|poshmark|grailed\.com\/(?:drycleanonly)/i;

export async function findPiece(imageUrl: string, query: string): Promise<Match[]> {
  const params = new URLSearchParams({
    engine: 'google_lens', type: 'visual_matches', url: imageUrl, q: query,
    hl: 'en', country: process.env.SEARCH_COUNTRY || 'gb', api_key: process.env.SERPAPI_API_KEY ?? '',
  });
  const r = await fetch(`https://serpapi.com/search?${params}`, { signal: AbortSignal.timeout(25000), cache: 'no-store' });
  if (!r.ok) throw new Error(`search ${r.status}`);
  const j = (await r.json()) as { visual_matches?: LensMatch[] };
  const seen = new Set<string>();
  return (j.visual_matches ?? [])
    .filter((m) => m.title && m.link && !SKIP.test(m.link))
    .map((m): Match => ({
      title: m.title!, link: m.link!, source: m.source ?? new URL(m.link!).hostname.replace(/^www\./, ''),
      price: m.price?.extracted_value ?? null, currency: m.price?.currency ?? null,
      thumbnail: m.thumbnail ?? null, in_stock: m.in_stock ?? null,
    }))
    .filter((m) => { const k = m.source.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; })
    .slice(0, 12);
}

/** Top matches (priced, shoppable first) and a cheaper set from the same results. */
export function splitMatches(all: Match[]): { matches: Match[]; cheaper: Match[] } {
  const priced = all.filter((m) => m.price != null);
  const matches = [...priced.slice(0, 3), ...all.filter((m) => m.price == null)].slice(0, 3);
  const ref = matches.find((m) => m.price != null)?.price ?? null;
  const cheaper = ref == null ? [] : priced.filter((m) => !matches.includes(m) && (m.price ?? Infinity) < ref * 0.75).sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).slice(0, 2);
  return { matches, cheaper };
}
