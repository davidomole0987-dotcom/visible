import type { Category, WardrobeItem } from '@/lib/types';
import type { BreakdownItem } from './types';

// Maps a breakdown piece ("Coat", "Penny loafers") onto DVYZE's wardrobe categories.
const RULES: [RegExp, Category][] = [
  [/t-?shirt|\btee\b|vest top|tank/i, 'T-shirts'],
  [/hoodie|sweatshirt|crewneck sweat/i, 'Hoodies & sweatshirts'],
  [/knit|jumper|sweater|cardigan|polo neck|roll ?neck|funnel|quarter[- ]zip|half[- ]zip/i, 'Knitwear'],
  [/shirt|overshirt|henley|polo/i, 'Shirts'],
  [/jean|denim(?! jacket)/i, 'Jeans'],
  [/short(?!-sleeve)/i, 'Shorts'],
  [/trouser|pant|chino|slack|cargo/i, 'Trousers'],
  [/suit|blazer|tuxedo|waistcoat/i, 'Suits & formalwear'],
  [/coat|trench|parka|peacoat|overcoat|mac\b/i, 'Coats'],
  [/jacket|bomber|puffer|gilet|harrington|trucker|blouson/i, 'Jackets'],
  [/trainer|sneaker|runner/i, 'Trainers'],
  [/shoe|loafer|boot|derby|oxford|mule|sandal|slipper/i, 'Shoes & boots'],
  [/bag|tote|backpack|holdall/i, 'Bags'],
  [/hat|cap|beanie|scarf|glasses|sunglasses|watch|belt|ring|chain|necklace|bracelet|sock|tie|gloves/i, 'Accessories'],
];

export function toCategory(piece: Pick<BreakdownItem, 'category' | 'name'>): Category | null {
  const text = `${piece.category} ${piece.name}`;
  return RULES.find(([re]) => re.test(text))?.[1] ?? null;
}

const COLOUR_WORDS = ['black', 'white', 'cream', 'ecru', 'navy', 'blue', 'grey', 'gray', 'charcoal', 'brown', 'tan', 'camel', 'beige', 'stone', 'olive', 'green', 'burgundy', 'red', 'pink', 'purple', 'yellow', 'orange', 'indigo', 'khaki'];
const colours = (s: string | null | undefined) => COLOUR_WORDS.filter((c) => (s ?? '').toLowerCase().includes(c));

/** Pieces you already own that could stand in for this one: same category first, same colour ranked higher. */
export function wardrobeMatches(piece: BreakdownItem, wardrobe: WardrobeItem[]): { item: WardrobeItem; sameColour: boolean }[] {
  const cat = toCategory(piece);
  if (!cat) return [];
  const want = colours(`${piece.colour} ${piece.name}`);
  return wardrobe
    .filter((w) => w.category === cat)
    .map((w) => ({ item: w, sameColour: colours(`${w.colour} ${w.name}`).some((c) => want.includes(c)) }))
    .sort((a, b) => Number(b.sameColour) - Number(a.sameColour) || b.item.wear_count - a.item.wear_count)
    .slice(0, 3);
}
