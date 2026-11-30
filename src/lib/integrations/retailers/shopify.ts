import 'server-only';
import type { Product, Retailer } from '@/lib/types';
import { mapCategory } from './awin';

// Brand storefront feed. Many DTC brands run on Shopify, which publishes a
// public, unauthenticated catalogue at /products.json (no login, no CAPTCHA,
// nothing bypassed). We read it at most every 6 hours, show the brand's own
// product photos with a link straight back to the brand, and take stock and
// sizes only from what the feed states.
//
// Before charging customers, confirm each brand is happy with this (or move
// them onto an affiliate feed). Turn individual brands off with
// BRAND_FEEDS_DISABLED=buckmason,ald - or BRAND_FEEDS_DISABLED=all.

const REFRESH_SECONDS = 60 * 60 * 6;

interface ShopifyVariant { title: string; price: string; compare_at_price: string | null; available: boolean; option1: string | null; option2: string | null }
interface ShopifyProduct { id: number; title: string; handle: string; product_type: string; tags: string[] | string; published_at: string; images: { src: string }[]; options: { name: string; values: string[] }[]; variants: ShopifyVariant[] }

const TREND_WORDS: [string, RegExp][] = [
  ['Chocolate & brown', /\b(brown|chocolate|espresso|mocha|tobacco|chestnut|suede)\b/i],
  ['Leather layers', /\bleather\b/i],
  ['Heavy knitwear', /\b(knit|sweater|cardigan|mohair|cashmere|merino|wool crew)\b/i],
  ['Ivy & prep revival', /\b(oxford|rugby|varsity|cable|polo|ivy|collegiate)\b/i],
  ['Straight-leg trousers', /\b(straight|pleated|trouser|chino)\b/i],
  ['Mid-length coats', /\b(overcoat|topcoat|trench|car coat)\b/i],
  ['Retro sportswear', /\b(track|nylon|jersey|sweatpant|hoodie)\b/i],
];
const WOMENS = /\b(women|womens|woman|ladies|dress|skirt|bra)\b/i;
const NON_APPAREL = /\b(gift card|candle|mug|poster|book|sticker|journal|insurance|shipping)\b/i;

export const brandFeedsDisabled = (id: string) => {
  const v = (process.env.BRAND_FEEDS_DISABLED ?? '').toLowerCase();
  return v === 'all' || v.split(',').map((x) => x.trim()).includes(id);
};

export async function fetchBrandFeed(r: Retailer, aesthetic: string[]): Promise<Product[]> {
  if (!r.shopify_domain || brandFeedsDisabled(r.id)) return [];
  const res = await fetch(`https://${r.shopify_domain}/products.json?limit=120`, {
    headers: { Accept: 'application/json', 'User-Agent': 'DVYZE-catalogue/1.0 (+https://form.style)' },
    next: { revalidate: REFRESH_SECONDS },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`${r.name} feed ${res.status}`);
  const json = (await res.json()) as { products?: ShopifyProduct[] };
  if (!Array.isArray(json.products)) throw new Error(`${r.name} has no public product feed`);
  // The store's base currency (products.json prices are in it). Falls back to USD.
  const currency = await fetch(`https://${r.shopify_domain}/meta.json`, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(6000) })
    .then((m) => (m.ok ? m.json() : null)).then((m) => (typeof m?.currency === 'string' ? m.currency : 'USD')).catch(() => 'USD');

  return json.products
    .filter((p) => p.images?.length && p.variants?.length)
    .filter((p) => {
      const tags = Array.isArray(p.tags) ? p.tags.join(' ') : p.tags ?? '';
      const text = `${p.title} ${p.product_type} ${tags}`;
      return !WOMENS.test(text) && !NON_APPAREL.test(text);
    })
    .map((p): Product => {
      const prices = p.variants.map((v) => Number(v.price)).filter((n) => n > 0);
      const price = Math.min(...prices);
      const compare = Math.max(0, ...p.variants.map((v) => Number(v.compare_at_price ?? 0)));
      const sizeIdx = p.options.findIndex((o) => /size/i.test(o.name));
      const colourOpt = p.options.find((o) => /colou?r/i.test(o.name));
      const available = p.variants.filter((v) => v.available);
      const sizes = sizeIdx >= 0 ? [...new Set(available.map((v) => (sizeIdx === 0 ? v.option1 : v.option2)).filter(Boolean) as string[])] : null;
      const text = `${p.title} ${p.product_type}`;
      return {
        id: `${r.id}-${p.id}`,
        retailer_id: r.id,
        name: p.title,
        brand: r.name,
        category: mapCategory(text),
        colour: colourOpt?.values[0] ?? p.title.split(/ [-–|] /)[1] ?? '',
        price: compare > price ? compare : price,
        sale_price: compare > price ? price : null,
        image_url: p.images[0].src,
        product_url: `https://${r.shopify_domain}/products/${p.handle}`,
        sizes_verified: sizes,
        availability: available.length === 0 ? 'out_of_stock' : p.variants.length >= 4 && available.length <= Math.ceil(p.variants.length / 4) ? 'low_stock' : 'in_stock',
        sponsored: false,
        trend_tags: TREND_WORDS.filter(([, re]) => re.test(text)).map(([t]) => t),
        versatility: /\b(tee|t-shirt|oxford|crew|chino|jean|overshirt|trainer|sneaker)\b/i.test(text) ? 0.9 : 0.7,
        aesthetic,
        fit: /relaxed|loose|oversized/i.test(text) ? 'Relaxed' : /slim/i.test(text) ? 'Slim' : /straight/i.test(text) ? 'Straight' : null,
        is_sample: false,
        discovered_at: p.published_at,
        currency,
        source: 'brand_feed',
      };
    })
    .sort((a, b) => b.discovered_at.localeCompare(a.discovered_at))
    .slice(0, 40);
}

export const BRAND_AESTHETIC: Record<string, string[]> = {
  buckmason: ['classic', 'minimal', 'rugged'],
  ald: ['classic', 'preppy', 'smart casual', 'streetwear'],
  vivet: ['streetwear', 'directional'],
  represent: ['streetwear', 'minimal'],
};
