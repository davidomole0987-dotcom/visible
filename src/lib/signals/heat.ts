import type { FeedItem } from './rss';
import type { TermSocial, FigurePost } from './social';
import type { OutfitRead } from './enrich';
import type { ViralPost } from './viral';
import { WATCH_TERMS } from './terms';
import type { Lane } from './sources';

// The DVYZE heat score. Built only from counts we actually measured:
//  - TikTok: views on the past week's top videos, and change versus a week ago
//  - News: stories and distinct outlets mentioning it in the last 7 days
//  - Style figures: how many of them wore it in the last 14 days
// Each part only counts if we have data for it. The evidence lines shown to
// the user are the raw numbers, so the score can always be checked.

export type HeatStatus = 'Heating up' | 'Hot' | 'Steady' | 'Cooling';

export interface Heat {
  label: string;
  lane: Lane;
  score: number;
  status: HeatStatus;
  evidence: string[];
  news7: number;
  outlets7: number;
  tiktokViews: number | null;
  tiktokGrowth: number | null;
  wornBy: string[];
  top?: { url: string; views: number; author: string };
}

const fmt = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n));
const pct = (g: number) => `${g >= 0 ? '+' : ''}${Math.round(g * 100)}%`;

export function computeHeat(news: FeedItem[], social: TermSocial[], posts: FigurePost[], outfits: Record<string, OutfitRead>, viral: ViralPost[] = []): Heat[] {
  const now = Date.now();
  const age = (d: string | null) => (d ? (now - Date.parse(d)) / 864e5 : Infinity);

  const rows = WATCH_TERMS.map((w) => {
    const hits = news.filter((n) => n.terms.includes(w.label));
    const h7 = hits.filter((n) => age(n.published_at) <= 7);
    const prev = hits.filter((n) => age(n.published_at) > 7 && age(n.published_at) <= 14);
    const outlets7 = new Set(h7.map((n) => n.source)).size;
    const s = social.find((x) => x.label === w.label);
    const wornBy = [...new Set(posts.filter((p) => age(p.posted_at) <= 14 && outfits[p.id]?.terms.includes(w.label)).map((p) => p.figure.name))];
    const inViral = viral.filter((v) => v.terms.includes(w.label)).length;
    return { w, news7: h7.length, newsPrev: prev.length, outlets7, s, wornBy, inViral };
  });

  const maxViews = Math.max(1, ...rows.map((r) => r.s?.views ?? 0));
  const maxNews = Math.max(1, ...rows.map((r) => r.outlets7 + r.news7 * 0.5));
  const maxWorn = Math.max(1, ...rows.map((r) => r.wornBy.length + r.inViral));
  const haveTiktok = rows.some((r) => r.s);
  const haveGrowth = rows.some((r) => r.s?.growth != null);
  const haveFigures = posts.length > 0 || viral.length > 0;

  const scored = rows.map(({ w, news7, newsPrev, outlets7, s, wornBy, inViral }): Heat => {
    const parts: [number, number][] = [[(outlets7 + news7 * 0.5) / maxNews, 25]];
    if (haveTiktok) parts.push([s ? Math.log10(1 + s.views) / Math.log10(1 + maxViews) : 0, 35]);
    if (haveGrowth) parts.push([s?.growth != null ? Math.max(0, Math.min(1, (s.growth + 0.25) / 1.25)) : 0.2, 25]);
    if (haveFigures) parts.push([(wornBy.length + inViral) / maxWorn, 15]);
    const weight = parts.reduce((a, [, wt]) => a + wt, 0);
    const score = Math.round((parts.reduce((a, [v, wt]) => a + v * wt, 0) / weight) * 100);

    const evidence: string[] = [];
    if (s) evidence.push(`TikTok: ${fmt(s.views)} views on this week’s top ${s.videos} videos${s.growth != null ? ` (${pct(s.growth)} on last week)` : ''}`);
    if (news7) evidence.push(`${news7} ${news7 === 1 ? 'story' : 'stories'} across ${outlets7} ${outlets7 === 1 ? 'outlet' : 'outlets'} this week${newsPrev ? `, ${newsPrev} the week before` : ''}`);
    if (inViral) evidence.push(`In ${inViral} of this week’s most viral TikTok fits`);
    if (wornBy.length) evidence.push(`Worn by ${wornBy.slice(0, 3).join(', ')}${wornBy.length > 3 ? ` and ${wornBy.length - 3} more` : ''} in the last two weeks`);

    const growing = s?.growth != null ? s.growth > 0.25 : news7 > newsPrev && outlets7 >= 2;
    const cooling = s?.growth != null ? s.growth < -0.2 : newsPrev > 0 && news7 === 0;
    const status: HeatStatus = cooling ? 'Cooling' : growing ? 'Heating up' : 'Steady';
    return { label: w.label, lane: w.lane, score, status, evidence, news7, outlets7, tiktokViews: s?.views ?? null, tiktokGrowth: s?.growth ?? null, wornBy, top: s?.top };
  });

  // Big but not accelerating: the three strongest steady trends (score 60+) read as "Hot".
  const ranked = scored.filter((h) => h.evidence.length).sort((a, b) => b.score - a.score);
  const hot = new Set(ranked.filter((h) => h.status === 'Steady' && h.score >= 60).slice(0, 3).map((h) => h.label));
  return ranked.map((h): Heat => (hot.has(h.label) ? { ...h, status: 'Hot' } : h));
}
