import 'server-only';
import { finishedRuns } from './apify';
import { STYLE_FIGURES, type StyleFigure } from './figures';
import { WATCH_TERMS } from './terms';

type Raw = Record<string, unknown>;
const num = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : Number(v) || 0);
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const get = (o: Raw, path: string): unknown => path.split('.').reduce<unknown>((a, k) => (a && typeof a === 'object' ? (a as Raw)[k] : undefined), o);

export interface TermSocial {
  label: string;
  videos: number;
  views: number;
  /** Change in views versus the run closest to 7 days earlier. Null until a week of history exists. */
  growth: number | null;
  top?: { url: string; views: number; author: string };
  measured_at: string;
}

/** TikTok: for each watch term, views on the top videos posted in the past week, and change versus a week ago. */
export async function tiktokTerms(): Promise<TermSocial[]> {
  const { runs, items } = await finishedRuns('tiktokTerms', 12);
  if (!runs.length) return [];
  const latest = runs[0];
  const weekAgo = Date.parse(latest.startedAt) - 7 * 864e5;
  const prior = runs.slice(1).filter((r) => Math.abs(Date.parse(r.startedAt) - weekAgo) < 2.5 * 864e5).sort((a, b) => Math.abs(Date.parse(a.startedAt) - weekAgo) - Math.abs(Date.parse(b.startedAt) - weekAgo))[0];

  const tally = (rows: Raw[]) => {
    const m = new Map<string, { videos: number; views: number; top?: TermSocial['top'] }>();
    for (const row of rows) {
      // Results normally carry the query they came from; if not, fall back to matching the caption.
      const q = (str(row.searchQuery) || str(row.query) || str(get(row, 'input'))).toLowerCase();
      const caption = str(row.text);
      const term = (q && WATCH_TERMS.find((w) => w.tiktok.toLowerCase() === q)) || WATCH_TERMS.find((w) => w.match.test(caption));
      if (!term) continue;
      const views = num(row.playCount ?? get(row, 'stats.playCount'));
      const e = m.get(term.label) ?? { videos: 0, views: 0 };
      e.videos += 1; e.views += views;
      if (!e.top || views > e.top.views) e.top = { url: str(row.webVideoUrl), views, author: str(get(row, 'authorMeta.name')) };
      m.set(term.label, e);
    }
    return m;
  };
  const now = tally(await items<Raw>(latest));
  const before = prior ? tally(await items<Raw>(prior)) : null;
  return [...now.entries()].map(([label, v]) => {
    const b = before?.get(label);
    return { label, videos: v.videos, views: v.views, top: v.top, growth: b && b.views > 0 ? (v.views - b.views) / b.views : null, measured_at: latest.startedAt };
  });
}

export interface FigurePost {
  id: string;
  figure: StyleFigure;
  platform: 'Instagram' | 'TikTok';
  url: string;
  image: string;
  caption: string;
  posted_at: string | null;
  likes: number;
  views: number | null;
}

/** Latest public posts from the style figures list. */
export async function figurePosts(): Promise<FigurePost[]> {
  if (!STYLE_FIGURES.length) return [];
  const byHandle = (h: string, k: 'instagram' | 'tiktok') => STYLE_FIGURES.find((f) => (f[k] ?? '').toLowerCase() === h.toLowerCase());
  const out: FigurePost[] = [];

  const ig = await finishedRuns('figuresInstagram', 1);
  if (ig.runs[0]) for (const p of await ig.items<Raw>(ig.runs[0])) {
    const f = byHandle(str(p.ownerUsername), 'instagram');
    const image = str(p.displayUrl) || str((p.images as string[] | undefined)?.[0]);
    if (!f || !image) continue;
    out.push({ id: `ig-${str(p.id) || str(p.shortCode)}`, figure: f, platform: 'Instagram', url: str(p.url), image, caption: str(p.caption).slice(0, 400), posted_at: str(p.timestamp) || null, likes: num(p.likesCount), views: p.videoViewCount != null ? num(p.videoViewCount) : null });
  }

  const tt = await finishedRuns('figuresTiktok', 1);
  if (tt.runs[0]) for (const v of await tt.items<Raw>(tt.runs[0])) {
    const f = byHandle(str(get(v, 'authorMeta.name')), 'tiktok');
    const image = str(get(v, 'videoMeta.coverUrl')) || str(get(v, 'videoMeta.originalCoverUrl'));
    if (!f || !image) continue;
    out.push({ id: `tt-${str(v.id)}`, figure: f, platform: 'TikTok', url: str(v.webVideoUrl), image, caption: str(v.text).slice(0, 400), posted_at: str(v.createTimeISO) || null, likes: num(v.diggCount), views: num(v.playCount) });
  }

  return out.sort((a, b) => (b.posted_at ?? '').localeCompare(a.posted_at ?? ''));
}
