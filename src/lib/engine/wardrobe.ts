import type { Category, WardrobeItem } from '@/lib/types';
import { CATEGORIES } from '@/lib/types';
import { family } from './colour';

export interface Essential { key: string; label: string; category: Category; test: (i: WardrobeItem) => boolean; why: string }

export const ESSENTIALS: Essential[] = [
  { key: 'white-tee', label: 'White T-shirt', category: 'T-shirts', test: (i) => i.category === 'T-shirts' && family(i.colour) === 'white', why: 'The base layer for almost every casual outfit.' },
  { key: 'oxford', label: 'White or blue Oxford shirt', category: 'Shirts', test: (i) => i.category === 'Shirts' && ['white', 'blue'].includes(family(i.colour)), why: 'Works dressed up or down, with or without a tie.' },
  { key: 'knit', label: 'Neutral crew-neck knit', category: 'Knitwear', test: (i) => i.category === 'Knitwear', why: 'Layers over shirts and tees from October to April.' },
  { key: 'dark-jeans', label: 'Dark straight jeans', category: 'Jeans', test: (i) => i.category === 'Jeans' && ['navy', 'blue', 'black'].includes(family(i.colour)), why: 'The most-worn trouser in most wardrobes.' },
  { key: 'smart-trousers', label: 'Navy, grey or charcoal trousers', category: 'Trousers', test: (i) => i.category === 'Trousers' && ['navy', 'grey'].includes(family(i.colour)), why: 'Covers work, dinners and smart-casual dress codes.' },
  { key: 'casual-jacket', label: 'Casual jacket', category: 'Jackets', test: (i) => i.category === 'Jackets', why: 'Finishes an outfit in transitional weather.' },
  { key: 'overcoat', label: 'Wool overcoat', category: 'Coats', test: (i) => i.category === 'Coats', why: 'Essential for a UK winter and covers tailoring.' },
  { key: 'suit', label: 'Navy, charcoal or black suit', category: 'Suits & formalwear', test: (i) => i.category === 'Suits & formalwear', why: 'Weddings, interviews and formal occasions need one.' },
  { key: 'white-trainers', label: 'Clean white trainers', category: 'Trainers', test: (i) => i.category === 'Trainers', why: 'Smart-casual footwear that goes with everything.' },
  { key: 'smart-shoes', label: 'Leather shoes or boots', category: 'Shoes & boots', test: (i) => i.category === 'Shoes & boots', why: 'Needed whenever trainers are too casual.' },
  { key: 'watch', label: 'Everyday watch or accessory', category: 'Accessories', test: (i) => i.category === 'Accessories', why: 'A small finishing detail.' },
];

const monthsSince = (d?: string | null) => (d ? Math.max(0.5, (Date.now() - new Date(d).getTime()) / (30.4 * 864e5)) : 6);

export function costPerWear(i: WardrobeItem) {
  if (!i.purchase_price) return null;
  return i.purchase_price / Math.max(1, i.wear_count);
}

export interface WardrobeReport {
  total: number;
  value: number;
  missing: Essential[];
  duplicates: { label: string; count: number; items: WardrobeItem[] }[];
  mostWorn: WardrobeItem[];
  underused: WardrobeItem[];
  colours: { family: string; count: number; pct: number }[];
  seasons: { season: string; count: number; gap: string | null }[];
  byCategory: { category: Category; count: number }[];
  patterns: string[];
  avgCostPerWear: number | null;
}

export function analyseWardrobe(items: WardrobeItem[]): WardrobeReport {
  const total = items.length;
  const value = items.reduce((s, i) => s + (i.purchase_price ?? 0), 0);
  const missing = ESSENTIALS.filter((e) => !items.some(e.test));

  const groups = new Map<string, WardrobeItem[]>();
  for (const i of items) {
    const k = `${i.category}|${family(i.colour)}`;
    groups.set(k, [...(groups.get(k) ?? []), i]);
  }
  const duplicates = [...groups.entries()]
    .filter(([k, g]) => g.length >= 2 && !k.startsWith('T-shirts|white'))
    .map(([k, g]) => ({ label: `${g.length} × ${k.split('|')[1]} ${k.split('|')[0].toLowerCase()}`, count: g.length, items: g }))
    .sort((a, b) => b.count - a.count);

  const rate = (i: WardrobeItem) => i.wear_count / monthsSince(i.purchase_date);
  const mostWorn = [...items].sort((a, b) => rate(b) - rate(a)).slice(0, 4);
  const underused = items
    .filter((i) => monthsSince(i.purchase_date) > 2 && rate(i) < 0.8)
    .sort((a, b) => rate(a) - rate(b))
    .slice(0, 4);

  const cmap = new Map<string, number>();
  items.forEach((i) => cmap.set(family(i.colour), (cmap.get(family(i.colour)) ?? 0) + 1));
  const colours = [...cmap.entries()].map(([f, count]) => ({ family: f, count, pct: total ? count / total : 0 })).sort((a, b) => b.count - a.count);

  const outer = (s: string) => items.some((i) => i.seasons.includes(s) && (i.category === 'Coats' || i.category === 'Jackets'));
  const seasons = ['Spring', 'Summer', 'Autumn', 'Winter'].map((season) => {
    const count = items.filter((i) => i.seasons.includes(season)).length;
    let gap: string | null = null;
    if (count < 5) gap = `Only ${count} pieces suit ${season.toLowerCase()}`;
    else if ((season === 'Winter' || season === 'Autumn') && !outer(season)) gap = `No ${season.toLowerCase()} outerwear`;
    else if (season === 'Summer' && !items.some((i) => i.category === 'Shorts')) gap = 'No shorts for warm weather';
    return { season, count, gap };
  });

  const byCategory = CATEGORIES.map((category) => ({ category, count: items.filter((i) => i.category === category).length }));

  const patterns: string[] = [];
  const dated = items.filter((i) => i.purchase_date && i.purchase_price);
  if (dated.length) {
    const avg = dated.reduce((s, i) => s + (i.purchase_price ?? 0), 0) / dated.length;
    patterns.push(`Average spend per piece: £${avg.toFixed(0)}.`);
    const recent = dated.filter((i) => monthsSince(i.purchase_date) <= 6);
    if (recent.length) {
      const topCat = Object.entries(recent.reduce<Record<string, number>>((m, i) => ((m[i.category] = (m[i.category] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1])[0];
      patterns.push(`${recent.length} pieces bought in the last six months, mostly ${topCat[0].toLowerCase()}.`);
    }
    const best = [...dated].map((i) => ({ i, cpw: costPerWear(i)! })).sort((a, b) => a.cpw - b.cpw)[0];
    if (best) patterns.push(`Best value: ${best.i.name} at £${best.cpw.toFixed(2)} per wear.`);
  }
  const neutralShare = colours.filter((c) => ['white', 'black', 'grey', 'navy', 'beige', 'brown', 'blue'].includes(c.family)).reduce((s, c) => s + c.pct, 0);
  if (total) patterns.push(neutralShare > 0.85 ? 'Wardrobe is almost entirely neutral — one accent colour would add range.' : 'Good mix of neutrals and colour.');

  const cpws = items.map(costPerWear).filter((x): x is number => x !== null);
  const avgCostPerWear = cpws.length ? cpws.reduce((a, b) => a + b, 0) / cpws.length : null;

  return { total, value, missing, duplicates, mostWorn, underused, colours, seasons, byCategory, patterns, avgCostPerWear };
}
