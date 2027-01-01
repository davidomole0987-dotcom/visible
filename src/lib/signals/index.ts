import 'server-only';
import { fillCoverImages, readAllFeeds, type FeedItem, type FeedStatus } from './rss';
import { tiktokTerms, figurePosts, type FigurePost, type TermSocial } from './social';
import { explainNews, describeOutfits, type OutfitRead } from './enrich';
import { computeHeat, type Heat } from './heat';
import { viralPosts, type ViralPost } from './viral';
import { proxied } from '@/lib/img-proxy';
import { apifyConfigured } from './apify';
import { STYLE_FIGURES } from './figures';

export type NewsItem = FeedItem & { why: string; hook: string; score: number | null };
export type FigureLook = FigurePost & { look: string; terms: string[] };

export interface Signals {
  news: NewsItem[];
  heat: Heat[];
  figures: FigureLook[];
  viral: ViralPost[];
  status: {
    feeds: FeedStatus[];
    tiktok: 'live' | 'waiting_first_run' | 'not_connected' | 'error';
    figures: 'live' | 'no_figures_yet' | 'waiting_first_run' | 'not_connected' | 'error';
    claude: boolean;
    viral: 'live' | 'waiting_first_run' | 'not_connected' | 'error';
    tiktok_measured_at: string | null;
    errors: string[];
  };
  updated_at: string;
}

const safe = async <T,>(p: Promise<T>, fallback: T, errors: string[], label: string): Promise<[T, boolean]> => {
  try { return [await p, true]; } catch (e) { errors.push(`${label}: ${e instanceof Error ? e.message : 'failed'}`); return [fallback, false]; }
};

export async function getSignals(): Promise<Signals> {
  const errors: string[] = [];
  const apify = apifyConfigured();
  const [[feeds], [social, socialOk], [posts, postsOk], [viral, viralOk]] = await Promise.all([
    safe(readAllFeeds(), { items: [], status: [] }, errors, 'feeds'),
    apify ? safe(tiktokTerms(), [] as TermSocial[], errors, 'tiktok') : Promise.resolve<[TermSocial[], boolean]>([[], true]),
    apify ? safe(figurePosts(), [] as FigurePost[], errors, 'figures') : Promise.resolve<[FigurePost[], boolean]>([[], true]),
    apify ? safe(viralPosts(), [] as ViralPost[], errors, 'viral') : Promise.resolve<[ViralPost[], boolean]>([[], true]),
  ]);

  feeds.items = await fillCoverImages(feeds.items).catch(() => feeds.items);
  const [why, outfits] = await Promise.all([explainNews(feeds.items), describeOutfits(posts)]);
  // With AI on: drop the filler (score 1 to 2) and rank by how much it matters, then how fresh it is.
  const age = (d: string | null) => (d ? (Date.now() - Date.parse(d)) / 36e5 : 999);
  const news = feeds.items
    .map((n) => ({ ...n, why: why[n.url]?.why ?? '', hook: why[n.url]?.hook ?? '', score: why[n.url]?.score ?? null }))
    .filter((n) => n.score == null || n.score >= 3)
    .sort((a, b) => (b.score ?? 3) * 12 - age(b.published_at) / 6 - ((a.score ?? 3) * 12 - age(a.published_at) / 6));
  const figures = posts.map((p) => ({ ...p, look: outfits[p.id]?.look ?? '', terms: outfits[p.id]?.terms ?? [] }));
  const heat = computeHeat(feeds.items, social, posts, outfits as Record<string, OutfitRead>, viral);

  return {
    news, heat, figures: figures.map((f) => ({ ...f, image: proxied(f.image) })),
    viral: viral.map((v) => ({ ...v, cover: proxied(v.cover, v.url) })),
    status: {
      feeds: feeds.status,
      tiktok: !apify ? 'not_connected' : !socialOk ? 'error' : social.length ? 'live' : 'waiting_first_run',
      figures: !apify ? 'not_connected' : !STYLE_FIGURES.length ? 'no_figures_yet' : !postsOk ? 'error' : posts.length ? 'live' : 'waiting_first_run',
      claude: Boolean(process.env.ANTHROPIC_API_KEY),
      viral: !apify ? 'not_connected' : !viralOk ? 'error' : viral.length ? 'live' : 'waiting_first_run',
      tiktok_measured_at: social[0]?.measured_at ?? null,
      errors,
    },
    updated_at: new Date().toISOString(),
  };
}
