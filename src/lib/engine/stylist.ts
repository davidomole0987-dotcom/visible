import type { Category, StylePreferences, WardrobeItem } from '@/lib/types';
import { harmony, family } from './colour';
import { analyseWardrobe } from './wardrobe';

// Rule-based stylist. Used when ANTHROPIC_API_KEY isn't set, and as a
// safety net if the AI call fails. It only ever uses items the user owns;
// purchase ideas are returned separately and labelled as such.

export interface StyledOutfit { name: string; item_ids: string[]; why: string }
export interface StylistReply { reply: string; outfits: StyledOutfit[]; suggestions: { category: string; idea: string }[]; quick_replies?: string[]; club_nudge?: boolean; engine: 'claude' | 'form-rules' }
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


// ─── "What goes with X?" know-how for when the AI isn't connected ──────────────
interface Pairing { match: RegExp; name: string; category: Category; ask: string; quick: string[]; smart: string; casual: string; colour: string }
const PAIRINGS: Pairing[] = [
  { match: /trench/, name: 'trench coat', category: 'Coats', ask: 'What colour is it, and are you going smarter or more casual?', quick: ['It’s black', 'It’s beige', 'Loafer vibe', 'More casual'],
    smart: 'Smarter, go fine knit or a crisp shirt, tailored trousers and loafers. Belt it or leave it open and let it hang.',
    casual: 'Casual, a hoodie or tee underneath, straight or wide jeans and clean trainers. Throwing a trench over streetwear is a cheat code.',
    colour: 'If it’s black, an all-black fit goes hard. If it’s beige or stone, play it off navy, cream or chocolate brown.' },
  { match: /overcoat|top ?coat|wool coat/, name: 'overcoat', category: 'Coats', ask: 'What colour is the coat, and where are you wearing it?', quick: ['It’s camel', 'It’s navy', 'It’s black', 'Night out'],
    smart: 'Smart, roll neck or funnel neck, pleated trousers, loafers or Chelsea boots.', casual: 'Casual, hoodie, relaxed jeans and chunky trainers. The coat does the heavy lifting.',
    colour: 'Camel loves navy, cream and brown. Navy and black work with almost anything.' },
  { match: /pea ?coat/, name: 'peacoat', category: 'Coats', ask: 'Navy or black, and how dressed up?', quick: ['Navy', 'Black', 'Smart', 'Casual'],
    smart: 'Smart, cable knit, grey wool trousers and loafers.', casual: 'Casual, Breton or plain tee, straight raw denim and boots or retro runners.',
    colour: 'Navy with cream, grey and brown is timeless.' },
  { match: /leather jacket/, name: 'leather jacket', category: 'Jackets', ask: 'What style is it, biker, bomber or more of a blazer cut?', quick: ['Biker', 'Bomber', 'Blazer cut', 'Night out'],
    smart: 'Smarter, fine knit or polo, tailored trousers, loafers. Leather over tailoring looks expensive.', casual: 'Casual, white tee, straight black or washed jeans, boots or clean trainers.',
    colour: 'Black leather keeps it sharp. Brown leather pairs with denim, cream and olive.' },
  { match: /suede/, name: 'suede jacket', category: 'Jackets', ask: 'What colour is the suede?', quick: ['Brown', 'Tan', 'Black', 'Smart casual'],
    smart: 'Smart casual, knit polo or roll neck, cream or grey trousers, loafers.', casual: 'Casual, tee and straight denim, keep shoes clean.',
    colour: 'Brown and tan suede love cream, navy, light denim and olive.' },
  { match: /bomber/, name: 'bomber', category: 'Jackets', ask: 'What colour, and is it more street or smart?', quick: ['Black', 'Olive', 'Suede', 'Smart'],
    smart: 'Smarter, fine knit and wool trousers with loafers.', casual: 'Street, hoodie or tee, cargos or wide jeans, chunky trainers.', colour: 'Black and olive bombers work with nearly everything.' },
  { match: /loafer/, name: 'loafers', category: 'Shoes & boots', ask: 'What colour are they, and smart or relaxed?', quick: ['Black', 'Burgundy', 'Brown suede', 'Relaxed'],
    smart: 'Smart, tailored or pleated trousers with a little break, knit or shirt on top.', casual: 'Relaxed, wide or straight jeans with white socks, a knit or rugby shirt.',
    colour: 'Burgundy and brown loafers pop with cream, grey and navy. Black keeps it sharp.' },
  { match: /flare|bootcut/, name: 'flared jeans', category: 'Jeans', ask: 'What wash, and what shoes are you thinking?', quick: ['Dark wash', 'Light wash', 'Loafers', 'Boots'],
    smart: 'Smarter, tucked knit or shirt, leather jacket, pointed boots or loafers.', casual: 'Casual, fitted tee, cropped jacket, boots so the flare sits right.', colour: 'Dark indigo is the easiest. Light washes want earthy tones up top.' },
  { match: /pleated trouser|pleated pant|trouser/, name: 'trousers', category: 'Trousers', ask: 'What colour, and what are they for?', quick: ['Black', 'Grey', 'Cream', 'Night out'],
    smart: 'Smart, knit or open-collar shirt, loafers.', casual: 'Casual, oversized tee or hoodie, clean trainers, a chore or bomber jacket.', colour: 'Grey and black go with everything; cream wants brown, navy or black.' },
  { match: /henley/, name: 'henley', category: 'T-shirts', ask: 'What colour, and what are you layering over it?', quick: ['White', 'Grey', 'Black', 'Under a coat'],
    smart: 'Smarter, under an overcoat with tailored trousers and boots.', casual: 'Casual, straight jeans and boots or retro runners, chore jacket on top.', colour: 'Neutral henleys work with denim and earth tones.' },
];

const art = (name: string) => (/s$/.test(name) ? name : `a ${name}`);

function pairingReply(text: string, items: WardrobeItem[], ctx: StylistContext): StylistReply | null {
  if (!/(go(es)? with|wear with|pair|style (my|a|an|this)|match with|what.*with (my|a|an))/.test(text)) return null;
  const p = PAIRINGS.find((x) => x.match.test(text));
  if (!p) return null;
  const owned = findMentioned(text, items);
  const smart = /loafer|smart|dinner|date|work|office/.test(text);
  const casual = /casual|street|chill|weekend|trainers?/.test(text);
  const temp = ctx.weather?.temp ?? 10;
  const intent = smart ? { tags: ['Smart casual', 'Date'], formality: 2.5, label: 'smart' } : { tags: ['Everyday', 'Weekend'], formality: 1.2, label: 'casual' };
  const look = buildOutfit(items, { tags: intent.tags, formality: intent.formality, temp, anchor: owned ?? undefined });
  const outfits: StyledOutfit[] = look.length >= 3 ? [{ name: owned ? `Your ${p.name}, styled` : `What I’d pull from your wardrobe`, item_ids: look.map((i) => i.id), why: explain(look, intent.label, temp) }] : [];
  const lines = [
    `Love ${art(p.name)}. ${p.colour}`,
    smart ? p.smart : casual ? p.casual : `${p.smart} ${p.casual}`,
    outfits.length ? (owned ? 'Here’s how I’d wear yours from what you’ve got.' : `You haven’t saved ${art(p.name)} yet, but here’s what I’d pull from your wardrobe to go with ${/s$/.test(p.name) ? 'them' : 'one'}.`) : 'Add a few more pieces and I’ll build the full fit around it.',
    p.ask,
  ];
  return {
    reply: lines.join(' '),
    outfits,
    suggestions: owned ? [] : [{ category: p.category, idea: `${art(p.name).replace(/^a /, 'A ')} that fits the vibe above` }],
    quick_replies: p.quick,
    club_nudge: true,
    engine: 'form-rules',
  };
}

export function localStylist(message: string, ctx: StylistContext): StylistReply {
  const text = message.toLowerCase();
  const temp = ctx.weather?.temp ?? 10;
  const items = ctx.wardrobe;
  const report = analyseWardrobe(items);

  const paired = pairingReply(text, items, ctx);
  if (paired) return paired;
  if (!items.length) return { reply: 'Your wardrobe’s empty right now, so I can’t build full fits yet. Add five or six go-to pieces in My Wardrobe and I’ll get to work.', outfits: [], suggestions: [], engine: 'form-rules' };

  if (/missing|gap|need to buy|what should i buy/.test(text)) {
    const miss = report.missing.slice(0, 4);
    return {
      reply: miss.length
        ? `Looking at your ${items.length} pieces, the biggest gaps are: ${miss.map((m) => m.label.toLowerCase()).join(', ')}. ${miss[0].why} ${report.duplicates[0] ? `You don’t need more ${report.duplicates[0].label.split(' ').slice(2).join(' ')}, you already have ${report.duplicates[0].count}.` : ''}`
        : `Your essentials are covered. The best next buy is something that adds range rather than repeats: ${report.patterns.find((p) => p.includes('neutral')) ?? 'a texture or colour you don’t own yet'}.`,
      outfits: [],
      suggestions: miss.map((m) => ({ category: m.category, idea: `${m.label}, ${m.why}` })),
      engine: 'form-rules',
    };
  }

  if (/capsule/.test(text)) {
    const core = ['bottom', 'top', 'layer', 'outer', 'shoes'] as Slot[];
    const ids = core.flatMap((s) => items.filter((i) => SLOT[i.category] === s).sort((a, b) => b.wear_count - a.wear_count).slice(0, s === 'top' ? 3 : 2).map((i) => i.id));
    return {
      reply: `Here’s a ${ids.length}-piece capsule from what you already own, built around your most-worn, most-combinable pieces. Everything here works with everything else, roughly ${Math.max(6, Math.round(ids.length * 2.4))} outfits.${report.missing.length ? ` Adding a ${report.missing[0].label.toLowerCase()} would round it out.` : ''}`,
      outfits: [{ name: 'Your capsule', item_ids: ids, why: 'Neutral base, two layers, two pairs of shoes, mix freely.' }],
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
    ? `Right, built around your ${anchor.name.toLowerCase()}. `
    : intent.key === 'today' ? `For today${ctx.weather ? ` (${Math.round(temp)}°C and ${ctx.weather.summary.toLowerCase()})` : ''}, here’s what I’d throw on. ` : `For a ${intent.label}, here’s the move. `;
  reply += outfits.length ? 'All from your wardrobe. Want it smarter or more relaxed?' : 'I couldn’t make a full fit from what’s saved yet. Add a couple more pieces and I’ll sort you out.';
  if (intent.key === 'wedding' && !items.some((i) => i.category === 'Suits & formalwear')) {
    reply += ' You don’t have a suit saved, so this is the smartest combination available. For a formal wedding a navy or charcoal suit would be worth considering.';
    suggestions.push({ category: 'Suits & formalwear', idea: 'Navy or charcoal two-piece suit, the one formal piece missing' });
  }
  if (temp < 6 && !items.some((i) => i.category === 'Coats')) suggestions.push({ category: 'Coats', idea: 'A wool overcoat, it’s cold and you have no coat saved' });
  return { reply, outfits, suggestions, quick_replies: outfits.length ? ['Smarter', 'More relaxed', 'Another option'] : [], club_nudge: intent.key === 'wedding' || intent.key === 'date', engine: 'form-rules' };
}
