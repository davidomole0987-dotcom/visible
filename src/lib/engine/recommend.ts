import type { Feedback, Product, StylePreferences, WardrobeItem, Weights } from '@/lib/types';
import { DEFAULT_WEIGHTS } from '@/lib/types';
import { analyseWardrobe } from './wardrobe';
import { family, harmony, matchesAny } from './colour';
import { trendScores } from '@/lib/catalogue/trend-stories';

export type RecLabel = 'Made for You' | 'Worth a Look' | 'Trending Now' | 'Wardrobe Essential' | 'Good Deal';

export interface Scored {
  product: Product;
  score: number; // 0–100
  breakdown: Record<keyof Weights, number>; // each 0–1
  label: RecLabel;
  reasons: string[];
  wardrobeNote: string;
  budgetNote: string;
  trendNote: string;
  pairsWith: WardrobeItem[];
}

export interface RecContext {
  style: StylePreferences;
  wardrobe: WardrobeItem[];
  favouriteBrands: string[];
  remainingBudget: number;
  feedback: Feedback[];
  weights?: Weights;
  products: Product[];
}

const clamp = (n: number) => Math.max(0, Math.min(1, n));
// Approximate rates, only used to compare foreign prices with a GBP budget.
const APPROX_GBP: Record<string, number> = { GBP: 1, USD: 0.79, EUR: 0.85 };
const price = (p: Product) => (p.sale_price ?? p.price) * (APPROX_GBP[p.currency ?? 'GBP'] ?? 1);

/** Signals learned from likes/saves/rejections, keyed `cat:`, `col:`, `ret:`. */
export function learnSignals(feedback: Feedback[], products: Product[]) {
  const sig: Record<string, number> = {};
  const w = { like: 1, save: 1.5, reject: -1.2, hide: -0.6 } as const;
  for (const f of feedback) {
    const p = products.find((x) => x.id === f.product_id);
    if (!p) continue;
    for (const k of [`cat:${p.category}`, `col:${family(p.colour)}`, `ret:${p.retailer_id}`]) sig[k] = (sig[k] ?? 0) + w[f.action];
  }
  return sig;
}

export function scoreProducts(ctx: RecContext): Scored[] {
  const weights = ctx.weights ?? DEFAULT_WEIGHTS;
  const wsum = Object.values(weights).reduce((a, b) => a + b, 0) || 100;
  const report = analyseWardrobe(ctx.wardrobe);
  const gapCats = new Set(report.missing.map((m) => m.category));
  const trends = trendScores();
  const hidden = new Set(ctx.feedback.filter((f) => f.action === 'hide' || f.action === 'reject').map((f) => f.product_id));
  const signals = learnSignals(ctx.feedback, ctx.products);
  const aesthetics = ctx.style.aesthetics.map((a) => a.toLowerCase());
  const favBrands = ctx.favouriteBrands.map((b) => b.toLowerCase());

  return ctx.products
    .filter((p) => !hidden.has(p.id))
    .map((p) => {
      const reasons: string[] = [];
      const pr = price(p);

      // 1. Personal style
      let style = 0.45;
      const overlap = p.aesthetic.filter((a) => aesthetics.some((x) => x.includes(a) || a.includes(x))).length;
      if (overlap) { style += 0.15 * Math.min(2, overlap); reasons.push(`Fits your ${ctx.style.aesthetics.slice(0, 2).join(' / ').toLowerCase()} aesthetic`); }
      if (matchesAny(p.colour, ctx.style.favourite_colours)) { style += 0.15; reasons.push(`${p.colour} is one of your colours`); }
      if (matchesAny(p.colour, ctx.style.disliked_colours)) style -= 0.4;
      if (p.fit && ctx.style.preferred_fits.some((f) => f.toLowerCase() === p.fit!.toLowerCase())) style += 0.1;
      if (favBrands.some((b) => p.brand.toLowerCase().includes(b)) || ctx.style.favourite_retailers.includes(p.retailer_id)) { style += 0.1; reasons.push('From a retailer you follow'); }
      const learned = (signals[`cat:${p.category}`] ?? 0) + (signals[`col:${family(p.colour)}`] ?? 0) * 0.5 + (signals[`ret:${p.retailer_id}`] ?? 0) * 0.5;
      style += Math.max(-0.25, Math.min(0.2, learned * 0.06));

      // 2. Wardrobe compatibility & gaps
      const sameSlot = ctx.wardrobe.filter((i) => i.category === p.category);
      const dupes = sameSlot.filter((i) => family(i.colour) === family(p.colour));
      const pairsWith = ctx.wardrobe
        .filter((i) => i.category !== p.category)
        .map((i) => ({ i, h: harmony(i.colour, p.colour) }))
        .filter((x) => x.h >= 0.8)
        .sort((a, b) => b.i.wear_count - a.i.wear_count)
        .map((x) => x.i);
      let wardrobe = 0.4 + Math.min(0.3, pairsWith.length * 0.025);
      let wardrobeNote: string;
      if (gapCats.has(p.category)) { wardrobe += 0.35; wardrobeNote = `Fills a gap — you don’t own any ${p.category.toLowerCase()} yet that covers this.`; reasons.unshift('Fills a wardrobe gap'); }
      else if (dupes.length) { wardrobe -= 0.25 * dupes.length; wardrobeNote = `You already own ${dupes.length} similar ${family(p.colour)} ${p.category.toLowerCase()} (${dupes[0].name}).`; }
      else if (sameSlot.length >= 4) { wardrobe -= 0.1; wardrobeNote = `You have ${sameSlot.length} ${p.category.toLowerCase()} already; this adds a new colour.`; }
      else wardrobeNote = `Adds a ${family(p.colour)} option to your ${sameSlot.length} ${p.category.toLowerCase()}.`;
      if (pairsWith.length >= 5) reasons.push(`Pairs with ${pairsWith.length} pieces you own`);

      // 3. Budget suitability
      let budget: number;
      let budgetNote: string;
      const max = ctx.style.price_max ?? Infinity, min = ctx.style.price_min ?? 0;
      if (pr <= ctx.remainingBudget) { budget = 0.75 + 0.25 * (1 - pr / Math.max(ctx.remainingBudget, 1)); budgetNote = `${p.currency && p.currency !== 'GBP' ? '≈' : ''}£${pr.toFixed(0)} leaves £${(ctx.remainingBudget - pr).toFixed(0)} of this month’s budget.`; }
      else { budget = clamp(0.5 - (pr - ctx.remainingBudget) / Math.max(ctx.remainingBudget + pr, 1)); budgetNote = `£${(pr - ctx.remainingBudget).toFixed(0)} over what’s left this month.`; }
      if (pr > max) budget *= 0.6;
      if (pr < min) budget *= 0.9;

      // 4. Trend relevance (editorial stage weights — see trend-stories.ts)
      const t = p.trend_tags.map((x) => trends[x] ?? 0.5);
      const trend = t.length ? Math.max(...t) : 0.35;
      const trendNote = p.trend_tags.length ? `Linked to ${p.trend_tags.join(', ')} in What’s Hot.` : 'A timeless piece rather than a trend buy.';

      // 5. Versatility
      const versatility = clamp(p.versatility * 0.8 + Math.min(0.2, pairsWith.length * 0.02));

      const breakdown = { style: clamp(style), wardrobe: clamp(wardrobe), budget: clamp(budget), trend: clamp(trend), versatility };
      const score = (Object.keys(weights) as (keyof Weights)[]).reduce((s, k) => s + breakdown[k] * weights[k], 0) / wsum * 100;

      const discount = p.sale_price ? 1 - p.sale_price / p.price : 0;
      let label: RecLabel = 'Worth a Look';
      if (gapCats.has(p.category) && score >= 66) label = 'Wardrobe Essential';
      else if (discount >= 0.2 && score >= 55) label = 'Good Deal';
      else if (score >= 76) label = 'Made for You';
      else if (breakdown.trend >= 0.8 && score >= 58) label = 'Trending Now';
      if (discount >= 0.2) reasons.push(`${Math.round(discount * 100)}% off`);

      return { product: p, score: Math.round(score), breakdown, label, reasons: [...new Set(reasons)].slice(0, 3), wardrobeNote, budgetNote, trendNote, pairsWith: pairsWith.slice(0, 4) };
    })
    // Ranking is by score only. `sponsored` is never read here.
    .sort((a, b) => b.score - a.score);
}
