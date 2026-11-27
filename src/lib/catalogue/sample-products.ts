import type { Product } from '@/lib/types';
import { img } from '@/lib/images';

// ── SAMPLE DATA ──────────────────────────────────────────────────
// These are illustrative listings for demo mode only. Names and prices are
// representative of each retailer's typical range, NOT verified live
// products. Every one is flagged is_sample and the UI badges it as such.
// Links open the retailer's men's landing page, not a fabricated product URL.
// Sizes and stock are deliberately null/unknown: we never invent availability.

const d = (daysAgo: number) => new Date(Date.now() - daysAgo * 864e5).toISOString();

type Seed = Omit<Product, 'id' | 'is_sample' | 'discovered_at' | 'sizes_verified' | 'availability' | 'product_url' | 'sponsored'> & { days: number; sponsored?: boolean; url: string };

const seeds: Seed[] = [
  { retailer_id: 'cos', name: 'Relaxed wool-blend overcoat', brand: 'COS', category: 'Coats', colour: 'Camel', price: 225, sale_price: null, image_url: img.brownCoat, trend_tags: ['Chocolate & brown', 'Mid-length coats'], versatility: 0.9, aesthetic: ['minimal', 'smart casual'], fit: 'Relaxed', days: 2, url: 'https://www.cos.com/en-gb/men' },
  { retailer_id: 'arket', name: 'Lambswool crew-neck jumper', brand: 'ARKET', category: 'Knitwear', colour: 'Chocolate', price: 79, sale_price: null, image_url: img.brownKnit, trend_tags: ['Chocolate & brown', 'Heavy knitwear'], versatility: 0.85, aesthetic: ['minimal', 'classic'], fit: 'Regular', days: 1, url: 'https://www.arket.com/en-gb/men' },
  { retailer_id: 'uniqlo', name: 'Supima cotton crew T-shirt', brand: 'UNIQLO', category: 'T-shirts', colour: 'White', price: 14.9, sale_price: null, image_url: img.whiteTee, trend_tags: [], versatility: 1, aesthetic: ['minimal', 'classic', 'streetwear'], fit: 'Regular', days: 6, url: 'https://www.uniqlo.com/uk/en/men' },
  { retailer_id: 'reiss', name: 'Single-breasted wool suit', brand: 'Reiss', category: 'Suits & formalwear', colour: 'Navy', price: 545, sale_price: 395, image_url: img.suitJackets, trend_tags: ['Soft tailoring', 'Black evening suit'], versatility: 0.7, aesthetic: ['classic', 'smart casual'], fit: 'Tailored', days: 3, url: 'https://www.reiss.com/men' },
  { retailer_id: 'weekday', name: 'Straight-leg rigid jeans', brand: 'Weekday', category: 'Jeans', colour: 'Mid blue', price: 60, sale_price: null, image_url: img.jeansHanger, trend_tags: ['Straight-leg trousers', 'Washed leather over loose denim'], versatility: 0.9, aesthetic: ['streetwear', 'minimal'], fit: 'Straight', days: 4, url: 'https://www.weekday.com/en-gb/men' },
  { retailer_id: 'end', name: 'Suede leather trucker jacket', brand: 'END. Edit', category: 'Jackets', colour: 'Tobacco', price: 420, sale_price: null, image_url: img.suedeJacket, trend_tags: ['Leather layers', 'Chocolate & brown'], versatility: 0.75, aesthetic: ['classic', 'rugged'], fit: 'Regular', days: 1, url: 'https://www.endclothing.com/gb' },
  { retailer_id: 'mrporter', name: 'Small steel dress watch, leather strap', brand: 'MR PORTER Edit', category: 'Accessories', colour: 'Brown', price: 310, sale_price: null, image_url: img.watchLeather, trend_tags: ['Small watches'], versatility: 0.95, aesthetic: ['classic', 'minimal'], fit: null, days: 5, url: 'https://www.mrporter.com/en-gb/mens' },
  { retailer_id: 'mango', name: 'Linen-blend Oxford shirt', brand: 'Mango', category: 'Shirts', colour: 'White', price: 39.99, sale_price: 29.99, image_url: img.whiteShirt, trend_tags: ['Ivy & prep revival'], versatility: 0.95, aesthetic: ['classic', 'smart casual'], fit: 'Regular', days: 8, url: 'https://shop.mango.com/gb/en/h/men' },
  { retailer_id: 'asos', name: 'Leather Chelsea boots', brand: 'ASOS Edit', category: 'Shoes & boots', colour: 'Dark brown', price: 95, sale_price: null, image_url: img.chelsea, trend_tags: ['Chocolate & brown'], versatility: 0.85, aesthetic: ['classic', 'smart casual'], fit: null, days: 2, url: 'https://www.asos.com/men/' },
  { retailer_id: 'flannels', name: 'Minimal leather low-top trainers', brand: 'Flannels Edit', category: 'Trainers', colour: 'White', price: 185, sale_price: null, image_url: img.whiteSneaker, trend_tags: [], versatility: 0.95, aesthetic: ['minimal', 'streetwear'], fit: null, days: 9, url: 'https://www.flannels.com/men' },
  { retailer_id: 'selfridges', name: 'Brushed-wool houndstooth coat', brand: 'Selfridges Edit', category: 'Coats', colour: 'Brown check', price: 650, sale_price: null, image_url: img.houndstooth, trend_tags: ['Mid-length coats', 'Ivy & prep revival'], versatility: 0.65, aesthetic: ['classic'], fit: 'Regular', days: 3, url: 'https://www.selfridges.com/GB/en/cat/mens/' },
  { retailer_id: 'abercrombie', name: 'Heavyweight loopback hoodie', brand: 'Abercrombie & Fitch', category: 'Hoodies & sweatshirts', colour: 'Charcoal', price: 70, sale_price: 49, image_url: img.clothesPile, trend_tags: ['Retro sportswear'], versatility: 0.7, aesthetic: ['streetwear', 'casual'], fit: 'Relaxed', days: 7, url: 'https://www.abercrombie.com/shop/uk/mens' },
  { retailer_id: 'ssense', name: 'Pleated wide wool trousers', brand: 'SSENSE Edit', category: 'Trousers', colour: 'Charcoal', price: 340, sale_price: null, image_url: img.suitSteps, trend_tags: ['Straight-leg trousers', 'Soft tailoring'], versatility: 0.8, aesthetic: ['minimal', 'directional'], fit: 'Wide', days: 4, url: 'https://www.ssense.com/en-gb/men' },
  { retailer_id: 'zara', name: 'Quilted puffer jacket', brand: 'Zara', category: 'Jackets', colour: 'Black', price: 69.99, sale_price: null, image_url: img.puffer, trend_tags: ['Retro sportswear'], versatility: 0.7, aesthetic: ['streetwear', 'casual'], fit: 'Relaxed', days: 2, url: 'https://www.zara.com/uk/en/man-l534.html' },
  { retailer_id: 'cos', name: 'Merino polo-collar knit', brand: 'COS', category: 'Knitwear', colour: 'Ecru', price: 85, sale_price: null, image_url: img.knit, trend_tags: ['Heavy knitwear', 'Soft tailoring'], versatility: 0.85, aesthetic: ['minimal', 'smart casual'], fit: 'Regular', days: 1, url: 'https://www.cos.com/en-gb/men' },
  { retailer_id: 'arket', name: 'Cotton Oxford button-down shirt', brand: 'ARKET', category: 'Shirts', colour: 'Light blue', price: 55, sale_price: null, image_url: img.blueShirt, trend_tags: ['Ivy & prep revival'], versatility: 0.95, aesthetic: ['classic', 'smart casual'], fit: 'Regular', days: 10, url: 'https://www.arket.com/en-gb/men' },
  { retailer_id: 'reiss', name: 'Leather Derby shoes', brand: 'Reiss', category: 'Shoes & boots', colour: 'Brown', price: 198, sale_price: null, image_url: img.brownLaceShoes, trend_tags: ['Chocolate & brown'], versatility: 0.8, aesthetic: ['classic', 'smart casual'], fit: null, days: 6, url: 'https://www.reiss.com/men' },
  { retailer_id: 'end', name: 'Grained-leather lace-up boots', brand: 'END. Edit', category: 'Shoes & boots', colour: 'Tan', price: 280, sale_price: null, image_url: img.brownBoots, trend_tags: [], versatility: 0.7, aesthetic: ['rugged', 'classic'], fit: null, days: 5, url: 'https://www.endclothing.com/gb' },
  { retailer_id: 'uniqlo', name: 'Pleated wide chino', brand: 'UNIQLO', category: 'Trousers', colour: 'Stone', price: 39.9, sale_price: null, image_url: img.greyWall, trend_tags: ['Straight-leg trousers'], versatility: 0.85, aesthetic: ['minimal', 'casual'], fit: 'Wide', days: 3, url: 'https://www.uniqlo.com/uk/en/men' },
  { retailer_id: 'mrporter', name: 'Double-breasted brown wool blazer', brand: 'MR PORTER Edit', category: 'Suits & formalwear', colour: 'Chocolate', price: 720, sale_price: null, image_url: img.brownCoat2, trend_tags: ['Chocolate & brown', 'Soft tailoring'], versatility: 0.6, aesthetic: ['classic', 'directional'], fit: 'Tailored', days: 2, url: 'https://www.mrporter.com/en-gb/mens', sponsored: true },
  { retailer_id: 'weekday', name: 'Boxy heavyweight T-shirt (3-pack)', brand: 'Weekday', category: 'T-shirts', colour: 'Black / grey / brown', price: 35, sale_price: null, image_url: img.vnecks, trend_tags: [], versatility: 0.9, aesthetic: ['streetwear', 'minimal'], fit: 'Oversized', days: 11, url: 'https://www.weekday.com/en-gb/men' },
  { retailer_id: 'asos', name: 'Leather weekender bag', brand: 'ASOS Edit', category: 'Bags', colour: 'Black', price: 120, sale_price: null, image_url: img.blackSuitBag, trend_tags: ["Men's bags go mainstream"], versatility: 0.6, aesthetic: ['classic', 'minimal'], fit: null, days: 4, url: 'https://www.asos.com/men/' },
  { retailer_id: 'selfridges', name: 'Silk-blend knitted tie', brand: 'Selfridges Edit', category: 'Accessories', colour: 'Navy', price: 95, sale_price: null, image_url: img.tiePile, trend_tags: ['Ivy & prep revival'], versatility: 0.5, aesthetic: ['classic'], fit: null, days: 12, url: 'https://www.selfridges.com/GB/en/cat/mens/' },
  { retailer_id: 'mango', name: 'Tailored grey wool coat', brand: 'Mango', category: 'Coats', colour: 'Grey', price: 199.99, sale_price: 149.99, image_url: img.greyCoatScarf, trend_tags: ['Mid-length coats'], versatility: 0.85, aesthetic: ['classic', 'minimal'], fit: 'Regular', days: 1, url: 'https://shop.mango.com/gb/en/h/men' },
];

export const SAMPLE_PRODUCTS: Product[] = seeds.map((s, i) => {
  const { days, url, sponsored, ...rest } = s;
  return {
    ...rest,
    id: `sample-${i + 1}`,
    product_url: url,
    sponsored: !!sponsored,
    sizes_verified: null,
    availability: 'unknown',
    is_sample: true,
    discovered_at: d(days),
    currency: 'GBP',
    source: 'sample' as const,
  };
});
