import 'server-only';
import { unstable_cache } from 'next/cache';
import { XMLParser } from 'fast-xml-parser';
import { FEEDS, type FeedSource, type Lane } from './sources';
import { classifyKind, isRelevant, matchTerms, type Kind } from './terms';

export interface FeedItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  image: string;
  published_at: string | null;
  source: string;
  source_id: string;
  lane: Lane;
  kind: Kind;
  terms: string[];
}

export interface FeedStatus { id: string; name: string; lane: Lane; ok: boolean; items: number; error?: string }

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_', textNodeName: '#text', processEntities: true, htmlEntities: true });

const text = (v: unknown): string => {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (Array.isArray(v)) return text(v[0]);
  if (typeof v === 'object') return text((v as Record<string, unknown>)['#text'] ?? (v as Record<string, unknown>)['@_href'] ?? '');
  return '';
};
const strip = (html: string) => html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const firstImg = (html: string) => html.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] ?? '';
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, s.lastIndexOf(' ', n) > 0 ? s.lastIndexOf(' ', n) : n) + '…' : s);
const arr = <T,>(v: T | T[] | undefined): T[] => (v == null ? [] : Array.isArray(v) ? v : [v]);

function imageOf(it: Record<string, unknown>, html: string): string {
  const media = arr(it['media:content'] as Record<string, string> | Record<string, string>[]).find((m) => m?.['@_url'] && (!m['@_medium'] || m['@_medium'] === 'image'));
  if (media) return media['@_url'];
  const thumb = arr(it['media:thumbnail'] as Record<string, string> | Record<string, string>[])[0];
  if (thumb?.['@_url']) return thumb['@_url'];
  const enc = arr(it.enclosure as Record<string, string> | Record<string, string>[]).find((e) => /^image\//.test(e?.['@_type'] ?? ''));
  if (enc) return enc['@_url'];
  return firstImg(html);
}

async function readFeed(src: FeedSource): Promise<FeedItem[]> {
  const r = await fetch(src.url, {
    headers: { 'User-Agent': 'DVYZE/1.0 (+https://dvyze.app; fashion news reader)', Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5' },
    signal: AbortSignal.timeout(9000),
    next: { revalidate: 1800 },
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const xml = await r.text();
  if (!/<(rss|feed|rdf:RDF)[\s>]/i.test(xml.slice(0, 2000))) throw new Error('Not a feed');
  const doc = parser.parse(xml);
  const rssItems = arr(doc?.rss?.channel?.item ?? doc?.['rdf:RDF']?.item);
  const atomItems = arr(doc?.feed?.entry);
  const raw = rssItems.length ? rssItems : atomItems;

  return raw.slice(0, 40).flatMap((it: Record<string, unknown>, i: number): FeedItem[] => {
    const title = strip(text(it.title));
    const link = atomItems.length ? (arr(it.link as Record<string, string>[]).find((l) => !l['@_rel'] || l['@_rel'] === 'alternate')?.['@_href'] ?? text(it.link)) : text(it.link);
    const html = text(it['content:encoded']) || text(it.description) || text(it.content) || text(it.summary);
    const summary = clip(strip(text(it.description) || text(it.summary) || html), 240);
    const date = text(it.pubDate) || text(it.published) || text(it.updated) || text(it['dc:date']);
    const body = `${title} ${summary}`;
    if (!title || !link || !isRelevant(body, Boolean(src.filter))) return [];
    const ts = date ? new Date(date) : null;
    const kind = classifyKind(body);
    return [{
      id: `${src.id}-${i}-${Buffer.from(link).toString('base64url').slice(-12)}`,
      title, summary, url: link, image: imageOf(it, html),
      published_at: ts && !isNaN(+ts) ? ts.toISOString() : null,
      source: src.name, source_id: src.id,
      // Creative director news and runway shows are high fashion wherever they're reported.
      lane: kind === 'Industry' || kind === 'Runway' ? 'High fashion' : src.lane,
      kind, terms: matchTerms(body).map((w) => w.label),
    }];
  });
}

/** Reads every feed in parallel. Failing feeds are skipped and reported, never fatal. */
export async function readAllFeeds(): Promise<{ items: FeedItem[]; status: FeedStatus[] }> {
  if (process.env.NEWS_FEEDS_DISABLED === '1') return { items: [], status: [] };
  const results = await Promise.allSettled(FEEDS.map(readFeed));
  const status: FeedStatus[] = [];
  const items: FeedItem[] = [];
  const seen = new Set<string>();
  results.forEach((res, i) => {
    const src = FEEDS[i];
    if (res.status === 'fulfilled') {
      status.push({ id: src.id, name: src.name, lane: src.lane, ok: true, items: res.value.length });
      for (const it of res.value) {
        const key = it.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').slice(0, 70);
        if (seen.has(key)) continue;
        seen.add(key);
        items.push(it);
      }
    } else {
      status.push({ id: src.id, name: src.name, lane: src.lane, ok: false, items: 0, error: res.reason instanceof Error ? res.reason.message : 'Failed' });
    }
  });
  items.sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? ''));
  return { items, status };
}

// Many feeds send no picture. The article page almost always has one (og:image), so we read it once and cache it.
const ogImage = unstable_cache(async (url: string): Promise<string> => {
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; DVYZE/1.0)', Accept: 'text/html' }, signal: AbortSignal.timeout(5000), cache: 'no-store' });
    if (!r.ok || !r.body) return '';
    const reader = r.body.getReader();
    let html = '';
    while (html.length < 250_000) { const { done, value } = await reader.read(); if (done) break; html += new TextDecoder().decode(value); if (/<\/head>/i.test(html)) break; }
    reader.cancel().catch(() => {});
    const m = html.match(/<meta[^>]+(?:property|name)=["'](?:og:image(?::secure_url)?|twitter:image)["'][^>]*content=["']([^"']+)["']/i) || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["'](?:og:image|twitter:image)["']/i);
    return m ? new URL(m[1].replace(/&amp;/g, '&'), url).toString() : '';
  } catch { return ''; }
}, ['dvyze-og-image-v1'], { revalidate: 60 * 60 * 24 * 30 });

export async function fillCoverImages(items: FeedItem[], max = 40): Promise<FeedItem[]> {
  const missing = items.slice(0, max).filter((i) => !i.image);
  const found = await Promise.all(missing.map((i) => ogImage(i.url)));
  const map = new Map(missing.map((i, k) => [i.url, found[k]]));
  return items.map((i) => (i.image ? i : { ...i, image: map.get(i.url) ?? '' }));
}
