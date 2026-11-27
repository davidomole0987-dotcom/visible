import type { Category, StylePreferences, WardrobeItem } from '@/lib/types';
import { analyseWardrobe } from './wardrobe';
import { family, harmony } from './colour';

export interface AdviceInput { name: string; price: number; category: Category; colour: string; urgent?: boolean }
export interface Advice { verdict: 'BUY' | 'WAIT' | 'SKIP'; confidence: number; points: { label: string; tone: 'good' | 'warn' | 'bad'; text: string }[]; summary: string }

// Purchase adviser. Deterministic and explainable. This is guidance on
// wardrobe fit and budget, not financial advice.
export function advise(input: AdviceInput, ctx: { wardrobe: WardrobeItem[]; style: StylePreferences; remaining: number; monthly: number; upcomingNeeds: string[] }): Advice {
  const report = analyseWardrobe(ctx.wardrobe);
  const points: Advice['points'] = [];
  let score = 0;

  // Affordability
  const share = input.price / Math.max(ctx.monthly, 1);
  if (input.price <= ctx.remaining) {
    points.push({ label: 'Affordability', tone: 'good', text: `£${input.price.toFixed(0)} fits — £${(ctx.remaining - input.price).toFixed(0)} would remain this month.` });
    score += share < 0.4 ? 2 : 1;
  } else {
    points.push({ label: 'Affordability', tone: 'bad', text: `£${(input.price - ctx.remaining).toFixed(0)} over this month’s remaining £${ctx.remaining.toFixed(0)}.` });
    score -= input.price > ctx.remaining * 2 ? 3 : 2;
  }

  // Duplicates
  const dupes = ctx.wardrobe.filter((i) => i.category === input.category && family(i.colour) === family(input.colour));
  if (dupes.length) { points.push({ label: 'Duplicates', tone: dupes.length > 1 ? 'bad' : 'warn', text: `You own ${dupes.length} similar: ${dupes.slice(0, 2).map((d) => d.name).join(', ')}.` }); score -= dupes.length > 1 ? 3 : 1.5; }
  else points.push({ label: 'Duplicates', tone: 'good', text: 'Nothing similar in your wardrobe.' });

  // Gap / compatibility
  const fillsGap = report.missing.find((m) => m.category === input.category);
  const pairs = ctx.wardrobe.filter((i) => i.category !== input.category && harmony(i.colour, input.colour) >= 0.8).length;
  if (fillsGap) { points.push({ label: 'Wardrobe fit', tone: 'good', text: `Fills a gap: ${fillsGap.label.toLowerCase()}.` }); score += 3; }
  points.push({ label: 'Versatility', tone: pairs >= 6 ? 'good' : pairs >= 3 ? 'warn' : 'bad', text: `Works with about ${pairs} pieces you own.` });
  score += pairs >= 6 ? 2 : pairs >= 3 ? 0.5 : -1.5;

  // Style
  if (ctx.style.disliked_colours.some((c) => family(c) === family(input.colour))) { points.push({ label: 'Style', tone: 'bad', text: `${input.colour} is on your disliked list.` }); score -= 2; }
  else if (ctx.style.favourite_colours.some((c) => family(c) === family(input.colour))) { points.push({ label: 'Style', tone: 'good', text: `${input.colour} is one of your colours.` }); score += 1; }

  // Upcoming need
  const need = ctx.upcomingNeeds.find((n) => n.toLowerCase().includes(input.category.split(' ')[0].toLowerCase()));
  if (need || input.urgent) { points.push({ label: 'Priority', tone: 'good', text: need ? `Needed for an upcoming occasion: ${need}.` : 'You marked this as needed soon.' }); score += 2; }

  // Price alternatives
  if (input.price > 150) points.push({ label: 'Alternatives', tone: 'warn', text: 'Worth setting a target price in Saved — premium pieces are often discounted in seasonal sales.' });

  const verdict: Advice['verdict'] = score >= 3 ? 'BUY' : score >= 0 ? 'WAIT' : 'SKIP';
  const summary = verdict === 'BUY'
    ? 'Strong case: it earns its place in your wardrobe and fits the budget.'
    : verdict === 'WAIT'
      ? 'Not a bad buy, but not urgent. Save it with a target price and revisit next month.'
      : 'Skip it for now — it either repeats what you own or stretches the budget too far.';
  return { verdict, confidence: Math.min(0.95, 0.55 + Math.abs(score) * 0.06), points, summary };
}
