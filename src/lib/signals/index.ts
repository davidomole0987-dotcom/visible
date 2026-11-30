import 'server-only';
import { readAllFeeds, type FeedItem, type FeedStatus } from './rss';
import { tiktokTerms, figurePosts, type FigurePost, type TermSocial } from './social';
import { explainNews, describeOutfits, type OutfitRead } from './enrich';
import { computeHeat, type Heat } from './heat';
import { apifyConfigured } from './apify';
import { STYLE_FIGURES } from './figures';

export type NewsItem = FeedItem & { why: string };
export type FigureLook = FigurePost & { look: string; terms: string[] };

export interface Signals {
  news: NewsItem[];
  heat: Heat[];
  figures: FigureLook[];
  status: {
    feeds: FeedStatus[];
    tiktok: 'live' | 'waiting_first_run' | 'not_connected' | 'error';
    figures: 'live' | 'no_figures_yet' | 'waiting_first_run' | 'not_connected' | 'error';
    claude: boolean;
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
  const [[feeds], [social, socialOk], [posts, postsOk]] = await Promise.all([
    safe(readAllFeeds(), { items: [], status: [] }, errors, 'feeds'),
    apify ? safe(tiktokTerms(), [] as TermSocial[], errors, 'tiktok') : Promise.resolve<[TermSocial[], boolean]>([[], true]),
    apify ? safe(figurePosts(), [] as FigurePost[], errors, 'figures') : Promise.resolve<[FigurePost[], boolean]>([[], true]),
  ]);

  const [why, outfits] = await Promise.all([explainNews(feeds.items), describeOutfits(posts)]);
  const news = feeds.items.map((n) => ({ ...n, why: why[n.url] ?? '' }));
  const figures = posts.map((p) => ({ ...p, look: outfits[p.id]?.look ?? '', terms: outfits[p.id]?.terms ?? [] }));
  const heat = computeHeat(feeds.items, social, posts, outfits as Record<string, OutfitRead>);

  return {
    news, heat, figures,
    status: {
      feeds: feeds.status,
      tiktok: !apify ? 'not_connected' : !socialOk ? 'error' : social.length ? 'live' : 'waiting_first_run',
      figures: !apify ? 'not_connected' : !STYLE_FIGURES.length ? 'no_figures_yet' : !postsOk ? 'error' : posts.length ? 'live' : 'waiting_first_run',
      claude: Boolean(process.env.ANTHROPIC_API_KEY),
      tiktok_measured_at: social[0]?.measured_at ?? null,
      errors,
    },
    updated_at: new Date().toISOString(),
  };
}
