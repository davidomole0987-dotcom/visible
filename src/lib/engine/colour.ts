// Colour families and pairing rules used by the stylist and recommender.

const FAMILIES: [string, string[]][] = [
  ['white', ['white', 'ecru', 'off-white', 'cream', 'ivory']],
  ['black', ['black', 'jet', 'onyx']],
  ['grey', ['grey', 'gray', 'charcoal', 'marl', 'slate', 'silver']],
  ['navy', ['navy', 'midnight', 'indigo', 'ink']],
  ['blue', ['blue', 'denim', 'light blue', 'sky', 'mid blue']],
  ['brown', ['brown', 'chocolate', 'tobacco', 'tan', 'cognac', 'espresso', 'mocha']],
  ['beige', ['camel', 'beige', 'stone', 'sand', 'oatmeal', 'taupe', 'khaki']],
  ['green', ['green', 'olive', 'sage', 'forest', 'emerald', 'bottle']],
  ['red', ['red', 'burgundy', 'oxblood', 'wine', 'rust']],
  ['purple', ['purple', 'aubergine', 'plum', 'lilac']],
  ['yellow', ['yellow', 'mustard', 'gold']],
  ['orange', ['orange', 'neon']],
  ['pink', ['pink', 'rose']],
];

export function family(colour?: string | null): string {
  const c = (colour ?? '').toLowerCase();
  for (const [f, words] of FAMILIES) if (words.some((w) => c.includes(w))) return f;
  return 'other';
}

export const NEUTRALS = new Set(['white', 'black', 'grey', 'navy', 'beige', 'brown', 'blue']);

export const FAMILY_SWATCH: Record<string, string> = {
  white: '#F4F1EA', black: '#232320', grey: '#8D8E89', navy: '#283247', blue: '#6F8FB3', brown: '#6B4A33',
  beige: '#C8B79B', green: '#6E7A55', red: '#8A3B34', purple: '#5D3E5A', yellow: '#C9A43B', orange: '#D9792B', pink: '#D7A3A6', other: '#B9B6AD',
};

/** 0–1: how well two colours sit together in one outfit. */
export function harmony(a?: string | null, b?: string | null): number {
  const fa = family(a), fb = family(b);
  if (fa === 'other' || fb === 'other') return 0.6;
  if (fa === fb) return fa === 'black' || fa === 'navy' ? 0.7 : 0.75;
  if (NEUTRALS.has(fa) && NEUTRALS.has(fb)) {
    if ((fa === 'black' && fb === 'navy') || (fa === 'navy' && fb === 'black')) return 0.45;
    if ((fa === 'black' && fb === 'brown') || (fa === 'brown' && fb === 'black')) return 0.55;
    return 0.92;
  }
  if (NEUTRALS.has(fa) || NEUTRALS.has(fb)) return 0.8;
  return 0.35;
}

export function matchesAny(colour: string | null | undefined, list: string[]) {
  const f = family(colour);
  const c = (colour ?? '').toLowerCase();
  return list.some((x) => c.includes(x.toLowerCase()) || family(x) === f);
}
