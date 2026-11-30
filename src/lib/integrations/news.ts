import 'server-only';
import type { TrendStory } from '@/lib/types';
import { TREND_STORIES } from '@/lib/catalogue/trend-stories';

// News provider abstraction. Each provider maps raw articles to TrendStory.
// Classification (trend + stage) of live articles is keyword-based and
// labelled qualitative - we never invent popularity numbers.

const TRENDS: [string, RegExp][] = [
  ['Chocolate & brown', /\b(brown|chocolate|tobacco|suede)\b/i],
  ['Soft tailoring', /\b(tailor|suit|blazer|savile)\b/i],
  ['Ivy & prep revival', /\b(prep|ivy|oxford|varsity|collegiate)\b/i],
  ['Leather layers', /\bleather\b/i],
  ['Small watches', /\bwatch(es)?\b/i],
  ['Retro sportswear', /\b(sneaker|trainer|sportswear|track)\b/i],
  ['Mid-length coats', /\b(coat|outerwear|overcoat|trench)\b/i],
];
const KIND: [TrendStory['kind'], RegExp][] = [
  ['Collaboration', /\b(collab|x |teams up|partner)/i],
  ['Runway', /\b(runway|fashion week|collection|show)\b/i],
  ['Celebrity', /\b(red carpet|wore|wears|spotted|celebrity)\b/i],
  ['Release', /\b(drop|release|launch)/i],
];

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

export async function getStories(): Promise<{ stories: TrendStory[]; live: boolean; provider: string | null; error?: string }> {
  const provider = newsProvider();
  if (!provider) return { stories: TREND_STORIES, live: false, provider: null };
  try {
    const raw = provider === 'newsapi' ? await newsApi(process.env.NEWSAPI_KEY!) : await gnews(process.env.GNEWS_API_KEY!);
    const live: TrendStory[] = raw.filter((a) => a.title && a.url).map((a, i) => {
      const text = `${a.title} ${a.description ?? ''}`;
      const trend = TRENDS.find(([, re]) => re.test(text))?.[0] ?? 'Menswear news';
      return {
        id: `live-${i}`, headline: a.title, summary: a.description ?? '', why_it_matters: '',
        // Publisher images are shown only as provided by the news API with credit; swap for licensed imagery if your licence requires.
        image: a.image ?? '', image_credit: a.image ? `Image via ${a.source}` : '',
        source_name: a.source, source_url: a.url, published_at: a.publishedAt, trend,
        trend_stage: 'emerging', signal_type: 'qualitative', kind: KIND.find(([, re]) => re.test(text))?.[0] ?? 'Culture', related_categories: [],
      };
    });
    return { stories: [...live, ...TREND_STORIES], live: true, provider };
  } catch (e) {
    return { stories: TREND_STORIES, live: false, provider, error: e instanceof Error ? e.message : 'News provider failed' };
  }
}
