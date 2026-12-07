import 'server-only';
import type { TrendStory } from '@/lib/types';
import { TREND_STORIES } from '@/lib/catalogue/trend-stories';
import { getSignalsCached } from '@/lib/signals/cached';
import { proxied } from '@/lib/img-proxy';
import { WATCH_TERMS, classifyKind, matchTerms } from '@/lib/signals/terms';
import type { HeatStatus } from '@/lib/signals/heat';

// News provider abstraction. Each provider maps raw articles to TrendStory.
// Live stories come from the publication feeds in src/lib/signals/sources.ts.
// NewsAPI / GNews are optional extras. We never invent popularity numbers.

interface Raw { title: string; description: string | null; url: string; image: string | null; publishedAt: string | null; source: string }

async function newsApi(key: string): Promise<Raw[]> {
  const q = encodeURIComponent('menswear OR "men\'s fashion" OR "mens style"');
  const r = await fetch(`https://newsapi.org/v2/everything?q=${q}&language=en&sortBy=publishedAt&pageSize=30`, { headers: { 'X-Api-Key': key }, next: { revalidate: 3600 } });
  if (!r.ok) throw new Error(`NewsAPI ${r.status}`);
  const j = await r.json();
  return j.articles.map((a: { title: string; description: string | null; url: string; urlToImage: string | null; publishedAt: string; source: { name: string } }) => ({ title: a.title, description: a.description, url: a.url, image: a.urlToImage, publishedAt: a.publishedAt, source: a.source.name }));
}

async function gnews(key: string): Promise<Raw[]> {
  const r = await fetch(`https://gnews.io/api/v4/search?q=menswear&lang=en&max=25&apikey=${key}`, { next: { revalidate: 3600 } });
  if (!r.ok) throw new Error(`GNews ${r.status}`);
  const j = await r.json();
  return j.articles.map((a: { title: string; description: string; url: string; image: string | null; publishedAt: string; source: { name: string } }) => ({ title: a.title, description: a.description, url: a.url, image: a.image, publishedAt: a.publishedAt, source: a.source.name }));
}

export function newsProvider(): 'newsapi' | 'gnews' | null {
  if (process.env.NEWSAPI_KEY) return 'newsapi';
  if (process.env.GNEWS_API_KEY) return 'gnews';
  return null;
}

const STAGE: Record<HeatStatus, TrendStory['trend_stage']> = { 'Heating up': 'emerging', Hot: 'viral', Steady: 'established', Cooling: 'declining' };

/** Live feed stories first (newest), then DVYZE's researched edit. */
export async function getStories(): Promise<{ stories: TrendStory[]; live: boolean; provider: string | null; sources: number; error?: string }> {
  const provider = newsProvider();
  const out: TrendStory[] = [];
  let error: string | undefined;
  let sources = 0;

  try {
    const sig = await getSignalsCached();
    sources = sig.status.feeds.filter((f) => f.ok).length;
    const heatOf = (label: string) => sig.heat.find((h) => h.label === label);
    for (const n of sig.news.slice(0, 80)) {
      const term = n.terms[0];
      const h = term ? heatOf(term) : undefined;
      out.push({
        id: `feed-${n.id}`, headline: n.hook || n.title, summary: n.hook && n.hook !== n.title ? `${n.title}. ${n.summary}` : n.summary, why_it_matters: n.why,
        image: proxied(n.image), image_credit: n.image ? `Image via ${n.source}` : '',
        source_name: n.source, source_url: n.url, published_at: n.published_at,
        trend: term ?? n.lane, trend_stage: h ? STAGE[h.status] : 'established', signal_type: h?.evidence.length ? 'verified' : 'qualitative',
        kind: n.kind, lane: n.lane, live: true,
        related_categories: WATCH_TERMS.filter((w) => n.terms.includes(w.label)).flatMap((w) => w.categories),
      });
    }
  } catch (e) { error = e instanceof Error ? e.message : 'Feeds failed'; }

  if (provider) {
    try {
      const raw = provider === 'newsapi' ? await newsApi(process.env.NEWSAPI_KEY!) : await gnews(process.env.GNEWS_API_KEY!);
      const seen = new Set(out.map((s) => s.source_url));
      raw.filter((a) => a.title && a.url && !seen.has(a.url)).forEach((a, i) => {
        const text = `${a.title} ${a.description ?? ''}`;
        out.push({
          id: `api-${i}`, headline: a.title, summary: a.description ?? '', why_it_matters: '',
          image: proxied(a.image), image_credit: a.image ? `Image via ${a.source}` : '',
          source_name: a.source, source_url: a.url, published_at: a.publishedAt, trend: matchTerms(text)[0]?.label ?? 'Menswear news',
          trend_stage: 'established', signal_type: 'qualitative', kind: classifyKind(text), live: true, related_categories: [],
        });
      });
    } catch (e) { error = e instanceof Error ? e.message : 'News provider failed'; }
  }

  const curated = TREND_STORIES.map((s) => ({ ...s, lane: s.lane ?? matchTerms(`${s.headline} ${s.trend}`)[0]?.lane ?? (s.kind === 'Runway' ? 'High fashion' as const : 'Smart casual' as const) }));
  const live = out.length > 0;
  // Live stories arrive already ranked (importance, then freshness); NewsAPI extras go after them.
  return { stories: [...out, ...curated], live, provider, sources, error };
}
