import 'server-only';
import type { RetailerAdapter } from './types';
import type { Product, Category } from '@/lib/types';

// Awin product feeds (https://wiki.awin.com/index.php/Product_Feeds_for_Publishers).
// Requires an approved publisher account and per-advertiser approval.
// Map DVYZE retailer ids → Awin advertiser ids once you're approved.
export const AWIN_ADVERTISERS: Record<string, string | undefined> = {
  cos: process.env.AWIN_ADV_COS, arket: process.env.AWIN_ADV_ARKET, uniqlo: process.env.AWIN_ADV_UNIQLO,
  weekday: process.env.AWIN_ADV_WEEKDAY, mango: process.env.AWIN_ADV_MANGO, asos: process.env.AWIN_ADV_ASOS,
  end: process.env.AWIN_ADV_END, flannels: process.env.AWIN_ADV_FLANNELS, reiss: process.env.AWIN_ADV_REISS,
};

const CAT_MAP: [RegExp, Category][] = [
  [/t-?shirt|tee/i, 'T-shirts'], [/shirt/i, 'Shirts'], [/knit|jumper|sweater|cardigan/i, 'Knitwear'], [/hood|sweatshirt/i, 'Hoodies & sweatshirts'],
  [/jean|denim/i, 'Jeans'], [/short/i, 'Shorts'], [/trouser|chino|pant/i, 'Trousers'], [/suit|blazer|tux/i, 'Suits & formalwear'],
  [/coat|parka/i, 'Coats'], [/jacket|overshirt/i, 'Jackets'], [/trainer|sneaker/i, 'Trainers'], [/boot|shoe|loafer|derby/i, 'Shoes & boots'],
  [/bag|tote|backpack/i, 'Bags'],
];
export const mapCategory = (s: string): Category => CAT_MAP.find(([re]) => re.test(s))?.[1] ?? 'Accessories';

export const awinAdapter: RetailerAdapter = {
  id: 'awin',
  label: 'Awin affiliate feeds',
  requiredEnv: ['AWIN_API_TOKEN', 'AWIN_PUBLISHER_ID'],
  retailers: Object.keys(AWIN_ADVERTISERS),
  isConfigured: () => Boolean(process.env.AWIN_API_TOKEN && process.env.AWIN_PUBLISHER_ID),
  async fetchProducts(retailerId) {
    const adv = AWIN_ADVERTISERS[retailerId];
    if (!this.isConfigured() || !adv) return [];
    // Awin "Create-a-Feed" CSV/JSON download for one advertiser, menswear only.
    const url = `https://productdata.awin.com/datafeed/download/apikey/${process.env.AWIN_API_TOKEN}/language/en/fid/${adv}/columns/aw_product_id,product_name,brand_name,merchant_category,colour,search_price,rrp_price,aw_deep_link,merchant_image_url,in_stock,size_stock_status/format/json/`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(`Awin feed ${r.status}`);
    const rows = (await r.json()) as Record<string, string>[];
    return rows.slice(0, 500).map((row): Product => {
      const price = Number(row.rrp_price || row.search_price);
      const sale = Number(row.search_price);
      return {
        id: `${retailerId}-${row.aw_product_id}`, retailer_id: retailerId, name: row.product_name, brand: row.brand_name,
        category: mapCategory(`${row.merchant_category} ${row.product_name}`), colour: row.colour || '',
        price, sale_price: sale && sale < price ? sale : null, image_url: row.merchant_image_url, product_url: row.aw_deep_link,
        sizes_verified: row.size_stock_status ? row.size_stock_status.split('|').filter((s) => /in/i.test(s)).map((s) => s.split(':')[0]) : null,
        availability: row.in_stock === '1' ? 'in_stock' : row.in_stock === '0' ? 'out_of_stock' : 'unknown',
        sponsored: false, trend_tags: [], versatility: 0.6, aesthetic: [], fit: null, is_sample: false, discovered_at: new Date().toISOString(),
      };
    });
  },
};
