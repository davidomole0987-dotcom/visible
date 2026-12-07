import 'server-only';
import { finishedRuns } from './apify';
import { describeOne } from './enrich';

// "Viral right now": fashion TikToks from the past week, ranked by how fast they're picking up views,
// boosted when people are commenting and sharing (that's where "where's that from?" lives).
export interface ViralPost {
  id: string;
  url: string;
  cover: string;
  author: string;
  followers: number | null;
  caption: string;
  plays: number;
  likes: number;
  comments: number;
  shares: number;
  posted_at: string;
  hours: number;
  score: number;
  talked_about: boolean;
  look: string;
  terms: string[];
}

type Raw = Record<string, unknown>;
const num = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : Number(v) || 0);
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const get = (o: Raw, path: string): unknown => path.split('.').reduce<unknown>((a, k) => (a && typeof a === 'object' ? (a as Raw)[k] : undefined), o);

const MIN_PLAYS = Number(process.env.VIRAL_MIN_PLAYS ?? 50_000);

export async function viralPosts(limit = 12): Promise<ViralPost[]> {
  const { runs, items } = await finishedRuns('tiktokViral', 1);
  if (!runs[0]) return [];
  const rows = await items<Raw>(runs[0]);
  const now = Date.now();
  const seen = new Set<string>();
  const ranked = rows.map((r): ViralPost | null => {
    const url = str(r.webVideoUrl); const cover = str(get(r, 'videoMeta.coverUrl')) || str(get(r, 'videoMeta.originalCoverUrl'));
    const posted = str(r.createTimeISO);
    if (!url || !cover || !posted || seen.has(url)) return null;
    seen.add(url);
    const plays = num(r.playCount), likes = num(r.diggCount), comments = num(r.commentCount), shares = num(r.shareCount);
    const hours = Math.max(6, (now - Date.parse(posted)) / 36e5);
    if (plays < MIN_PLAYS || hours > 24 * 8) return null;
    const engagement = (likes + comments * 3 + shares * 4) / Math.max(plays, 1);
    return {
      id: str(r.id) || url, url, cover, author: str(get(r, 'authorMeta.name')), followers: num(get(r, 'authorMeta.fans')) || null,
      caption: str(r.text).slice(0, 300), plays, likes, comments, shares, posted_at: posted, hours,
      score: (plays / hours) * (1 + Math.min(engagement, 0.3) * 5), talked_about: comments / Math.max(plays, 1) > 0.004,
      look: '', terms: [],
    };
  }).filter(Boolean) as ViralPost[];
  const top = ranked.sort((a, b) => b.score - a.score).slice(0, limit);
  // Describe the fit in each, so the card says what's actually being worn.
  if (process.env.ANTHROPIC_API_KEY) {
    await Promise.all(top.slice(0, 10).map(async (p) => {
      const r = await describeOne(`viral-${p.id}`, p.cover, p.caption).catch(() => null);
      if (r) { p.look = r.look; p.terms = r.terms; }
    }));
  }
  return top;
}
