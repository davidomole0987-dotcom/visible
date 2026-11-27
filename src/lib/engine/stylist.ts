import type { Category, StylePreferences, WardrobeItem } from '@/lib/types';
import { harmony, family } from './colour';
import { analyseWardrobe } from './wardrobe';

// Rule-based stylist. Used when ANTHROPIC_API_KEY isn't set, and as a
// safety net if the AI call fails. It only ever uses items the user owns;
// purchase ideas are returned separately and labelled as such.

export interface StyledOutfit { name: string; item_ids: string[]; why: string }
export interface StylistReply { reply: string; outfits: StyledOutfit[]; suggestions: { category: string; idea: string }[]; engine: 'claude' | 'form-rules' }
export interface StylistContext { wardrobe: WardrobeItem[]; style: StylePreferences; weather?: { temp: number; summary: string } | null; budgetRemaining?: number }

type Slot = 'top' | 'layer' | 'bottom' | 'outer' | 'shoes' | 'acc';
const SLOT: Record<Category, Slot> = {
  'T-shirts': 'top', Shirts: 'top', Knitwear: 'layer', 'Hoodies & sweatshirts': 'layer', Trousers: 'bottom', Jeans: 'bottom', Shorts: 'bottom',
  Jackets: 'outer', Coats: 'outer', 'Suits & formalwear': 'outer', Trainers: 'shoes', 'Shoes & boots': 'shoes', Accessories: 'acc', Bags: 'acc',
};

const INTENTS: { key: string; words: string[]; tags: string[]; label: string; formality: number }[] = [
  { key: 'wedding', words: ['wedding', 'black tie', 'formal', 'funeral', 'gala'], tags: ['Formal'], label: 'formal occasion', formality: 3 },
  { key: 'date', words: ['date', 'dinner', 'drinks', 'night out', 'bar'], tags: ['Date', 'Smart casual'], label: 'date', formality: 2 },
  { key: 'work', words: ['work', 'office', 'meeting', 'interview', 'client', 'presentation'], tags: ['Work', 'Smart casual'], label: 'work', formality: 2 },
  { key: 'weekend', words: ['weekend', 'casual', 'brunch', 'errands', 'relaxed', 'chill'], tags: ['Weekend', 'Everyday'], label: 'relaxed weekend', formality: 1 },
  { key: 'travel', words: ['travel', 'holiday', 'trip', 'flight', 'pack'], tags: ['Travel', 'Everyday'], label: 'travel', formality: 1 },
];

const season = () => ['Winter', 'Winter', 'Spring', 'Spring', 'Spring', 'Summer', 'Summer', 'Summer', 'Autumn', 'Autumn', 'Autumn', 'Winter'][new Date().getMonth()];

function pick(items: WardrobeItem[], slot: Slot, ctx: { tags: string[]; formality: number; temp: number; anchor: WardrobeItem[]; avoid: Set<string>; rotate: number }) {
  const s = season();
  const pool = items.filter((i) => SLOT[i.category] === slot && !ctx.avoid.has(i.id));
  const scored = pool.map((i) => {
    let sc = 0;
    sc += i.occasions.filter((o) => ctx.tags.includes(o)).length * 2;
    if (i.seasons.includes(s)) sc += 1.5;
    if (ctx.formality === 3 && i.category === 'Suits & formalwear') sc += 6;
    if (ctx.formality === 3 && (i.category === 'Trainers' || i.category === 'Hoodies & sweatshirts' || i.category === 'T-shirts')) sc -= 6;
    if (ctx.formality === 1 && i.category === 'Suits & formalwear') sc -= 5;
    if (slot === 'outer' && ctx.temp < 9 && i.category === 'Coats') sc += 3;
    if (slot === 'outer' && ctx.temp >= 14 && i.category === 'Coats') sc -= 3;
    if (i.category === 'Shorts' && ctx.temp < 18) sc -= 8;
    for (const a of ctx.anchor) sc += harmony(a.colour, i.colour) * 2;
    sc += Math.min(1, 6 / (1 + i.wear_count)) * 0.6; // nudge underused pieces
    return { i, sc };
  }).sort((a, b) => b.sc - a.sc);
  return scored[Math.min(ctx.rotate, scored.length - 1)]?.i ?? scored[0]?.i;
}

export function buildOutfit(items: WardrobeItem[], opts: { tags: string[]; formality: number; temp: number; anchor?: WardrobeItem; rotate?: number }): WardrobeItem[] {
  const chosen: WardrobeItem[] = opts.anchor ? [opts.anchor] : [];
  const avoid = new Set(chosen.map((c) => c.id));
  const has = (s: Slot) => chosen.some((c) => SLOT[c.category] === s);
  const order: Slot[] = ['bottom', 'top', 'outer', 'shoes', 'layer', 'acc'];
  for (const slot of order) {
    if (has(slot)) continue;
    if (slot === 'layer' && opts.temp > 15) continue;
    if (slot === 'outer' && opts.temp > 20 && opts.formality < 3) continue;
    const p = pick(items, slot, { ...opts, anchor: chosen, avoid, rotate: slot === 'top' || slot === 'bottom' ? opts.rotate ?? 0 : 0 });
    if (p) { chosen.push(p); avoid.add(p.id); }
  }
  // A roll-neck replaces the shirt/tee rather than layering over it.
  const roll = chosen.find((c) => SLOT[c.category] === 'layer' && /roll|turtle|polo-neck/i.test(c.name));
  if (roll && roll !== opts.anchor) return chosen.filter((c) => SLOT[c.category] !== 'top' || c === opts.anchor);
  return chosen;
}

function explain(outfit: WardrobeItem[], intent: string, temp: number) {
  const fams = [...new Set(outfit.map((i) => family(i.colour)))];
  const parts: string[] = [];
  const bright = fams.filter((f) => !['white', 'black', 'grey', 'navy', 'beige', 'brown', 'blue', 'other'].includes(f));
  parts.push(fams.length <= 3 ? `A tight ${fams.join(', ')} palette keeps it cohesive.` : bright.length ? `Neutrals keep the ${bright.join(' and ')} in check.` : 'All neutrals, so every piece works with the others.');
  const outer = outfit.find((i) => SLOT[i.category] === 'outer');
  if (outer) parts.push(`The ${outer.name.toLowerCase()} sets the tone for a ${intent}.`);
  const shoes = outfit.find((i) => SLOT[i.category] === 'shoes');
  if (shoes) parts.push(`${shoes.name} ${shoes.category === 'Trainers' ? 'keep it relaxed' : 'sharpen it up'}.`);
  if (temp < 9) parts.push(`Layered for ${Math.round(temp)}°C.`);
  const fresh = outfit.find((i) => i.wear_count < 6);
  if (fresh) parts.push(`Gives your ${fresh.name.toLowerCase()} a rare outing.`);
  return parts.join(' ');
}

function findMentioned(text: string, items: WardrobeItem[]) {
  const t = text.toLowerCase();
  return items
    .map((i) => {
      const words = `${i.name} ${i.brand ?? ''} ${i.colour ?? ''} ${i.category}`.toLowerCase().split(/[^a-z0-9’']+/).filter((w) => w.length > 3);
      return { i, hits: words.filter((w) => t.includes(w)).length };
    })
    .filter((x) => x.hits >= 2 || (x.hits === 1 && t.includes(x.i.name.toLowerCase().split(' ').slice(-1)[0])))
    .sort((a, b) => b.hits - a.hits)[0]?.i;
}

export function localStylist(message: string, ctx: StylistContext): StylistReply {
  const text = message.toLowerCase();
  const temp = ctx.weather?.temp ?? 10;
  const items = ctx.wardrobe;
  const report = analyseWardrobe(items);

  if (!items.length) return { reply: 'Your wardrobe is empty, so I can’t build outfits yet. Add a few pieces in My Wardrobe — even five or six core items are enough to start.', outfits: [], suggestions: [], engine: 'form-rules' };

  if (/missing|gap|need to buy|what should i buy/.test(text)) {
    const miss = report.missing.slice(0, 4);
    return {
      reply: miss.length
        ? `Looking at your ${items.length} pieces, the biggest gaps are: ${miss.map((m) => m.label.toLowerCase()).join(', ')}. ${miss[0].why} ${report.duplicates[0] ? `You don’t need more ${report.duplicates[0].label.split(' ').slice(2).join(' ')} — you already have ${report.duplicates[0].count}.` : ''}`
        : `Your essentials are covered. The best next buy is something that adds range rather than repeats — ${report.patterns.find((p) => p.includes('neutral')) ?? 'a texture or colour you don’t own yet'}.`,
      outfits: [],
      suggestions: miss.map((m) => ({ category: m.category, idea: `${m.label} — ${m.why}` })),
      engine: 'form-rules',
    };
  }

  if (/capsule/.test(text)) {
    const core = ['bottom', 'top', 'layer', 'outer', 'shoes'] as Slot[];
    const ids = core.flatMap((s) => items.filter((i) => SLOT[i.category] === s).sort((a, b) => b.wear_count - a.wear_count).slice(0, s === 'top' ? 3 : 2).map((i) => i.id));
    return {
      reply: `Here’s a ${ids.length}-piece capsule from what you already own, built around your most-worn, most-combinable pieces. Everything here works with everything else — roughly ${Math.max(6, Math.round(ids.length * 2.4))} outfits.${report.missing.length ? ` Adding a ${report.missing[0].label.toLowerCase()} would round it out.` : ''}`,
      outfits: [{ name: 'Your capsule', item_ids: ids, why: 'Neutral base, two layers, two pairs of shoes — mix freely.' }],
      suggestions: report.missing.slice(0, 2).map((m) => ({ category: m.category, idea: m.label })),
      engine: 'form-rules',
    };
  }

  const intent = INTENTS.find((i) => i.words.some((w) => text.includes(w))) ?? { key: 'today', tags: ['Everyday', 'Smart casual'], label: 'day', formality: 1.5, words: [] };
  const anchor = findMentioned(text, items);
  const variants = /outfits can i|ideas|options|alternatives|few/.test(text) ? 3 : anchor ? 2 : 2;
  const outfits: StyledOutfit[] = [];
  const seen = new Set<string>();
  for (let r = 0; outfits.length < variants && r < 6; r++) {
    const o = buildOutfit(items, { tags: intent.tags, formality: intent.formality, temp, anchor, rotate: r });
    const key = o.map((i) => i.id).sort().join();
    if (seen.has(key) || o.length < 3) continue;
    seen.add(key);
    outfits.push({ name: outfits.length === 0 ? `Your ${intent.label} look` : `Alternative ${outfits.length}`, item_ids: o.map((i) => i.id), why: explain(o, intent.label, temp) });
  }

  const suggestions: StylistReply['suggestions'] = [];
  let reply = anchor
    ? `Built around your ${anchor.name.toLowerCase()}. `
    : intent.key === 'today' ? `For today${ctx.weather ? ` — ${Math.round(temp)}°C and ${ctx.weather.summary.toLowerCase()}` : ''}: ` : `For a ${intent.label}: `;
  reply += outfits.length ? 'everything below is already in your wardrobe.' : 'I couldn’t make a complete outfit from what’s saved.';
  if (intent.key === 'wedding' && !items.some((i) => i.category === 'Suits & formalwear')) {
    reply += ' You don’t have a suit saved, so this is the smartest combination available — for a formal wedding a navy or charcoal suit would be worth considering.';
    suggestions.push({ category: 'Suits & formalwear', idea: 'Navy or charcoal two-piece suit — the one formal piece missing' });
  }
  if (temp < 6 && !items.some((i) => i.category === 'Coats')) suggestions.push({ category: 'Coats', idea: 'A wool overcoat — it’s cold and you have no coat saved' });
  return { reply, outfits, suggestions, engine: 'form-rules' };
}
