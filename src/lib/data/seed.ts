import type { Tables, TableName } from '@/lib/types';
import { DEFAULT_WEIGHTS } from '@/lib/types';
import { img } from '@/lib/images';

// Demo account used when Supabase isn't configured. Every row carries
// is_sample where the schema allows, and the UI shows a "Demo data" banner.

const iso = (offsetDays: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
};
const now = () => new Date().toISOString();

type Rows = { [K in TableName]: Tables[K][] };

export function buildSeed(): Rows {
  const t = now();
  const items: Tables['wardrobe_items'][] = [
    { id: 'w1', name: 'Suede trucker jacket', brand: 'Private White V.C.', category: 'Jackets', colour: 'Tobacco', size: 'M', fit: 'Regular', purchase_price: 395, purchase_date: iso(-210), seasons: ['Autumn', 'Spring'], occasions: ['Smart casual', 'Date', 'Weekend'], notes: 'Brush monthly.', purchase_url: null, wear_count: 34, last_worn: iso(-3) },
    { id: 'w2', name: 'Crisp Oxford shirt', brand: 'Drake’s', category: 'Shirts', colour: 'White', size: '15.5', fit: 'Regular', purchase_price: 145, purchase_date: iso(-400), seasons: ['Spring', 'Summer', 'Autumn', 'Winter'], occasions: ['Work', 'Smart casual', 'Date'], notes: null, purchase_url: null, wear_count: 58, last_worn: iso(-1) },
    { id: 'w3', name: 'Light blue button-down', brand: 'Uniqlo', category: 'Shirts', colour: 'Light blue', size: 'M', fit: 'Regular', purchase_price: 29.9, purchase_date: iso(-300), seasons: ['Spring', 'Summer', 'Autumn'], occasions: ['Work', 'Everyday'], notes: null, purchase_url: null, wear_count: 41, last_worn: iso(-6) },
    { id: 'w4', name: 'Supima crew tee', brand: 'Uniqlo', category: 'T-shirts', colour: 'White', size: 'M', fit: 'Regular', purchase_price: 14.9, purchase_date: iso(-150), seasons: ['Spring', 'Summer', 'Autumn', 'Winter'], occasions: ['Everyday', 'Weekend'], notes: null, purchase_url: null, wear_count: 62, last_worn: iso(-2) },
    { id: 'w5', name: 'Heavyweight tees', brand: 'Weekday', category: 'T-shirts', colour: 'Black', size: 'M', fit: 'Oversized', purchase_price: 30, purchase_date: iso(-120), seasons: ['Spring', 'Summer', 'Autumn'], occasions: ['Everyday', 'Weekend'], notes: 'Pack of three.', purchase_url: null, wear_count: 27, last_worn: iso(-9) },
    { id: 'w6', name: 'Brushed wool crew', brand: 'ARKET', category: 'Knitwear', colour: 'Oatmeal', size: 'M', fit: 'Regular', purchase_price: 79, purchase_date: iso(-60), seasons: ['Autumn', 'Winter'], occasions: ['Everyday', 'Smart casual', 'Work'], notes: null, purchase_url: null, wear_count: 12, last_worn: iso(-4) },
    { id: 'w7', name: 'Black merino roll-neck', brand: 'COS', category: 'Knitwear', colour: 'Black', size: 'M', fit: 'Slim', purchase_price: 89, purchase_date: iso(-500), seasons: ['Autumn', 'Winter'], occasions: ['Date', 'Smart casual'], notes: null, purchase_url: null, wear_count: 3, last_worn: iso(-140) },
    { id: 'w8', name: 'Straight-leg selvedge jeans', brand: 'A.P.C.', category: 'Jeans', colour: 'Indigo', size: '32', fit: 'Straight', purchase_price: 190, purchase_date: iso(-700), seasons: ['Spring', 'Autumn', 'Winter'], occasions: ['Everyday', 'Weekend', 'Date'], notes: 'Washed twice. Fading nicely.', purchase_url: null, wear_count: 120, last_worn: iso(-2) },
    { id: 'w9', name: 'Pleated wool trousers', brand: 'Reiss', category: 'Trousers', colour: 'Charcoal', size: '32R', fit: 'Straight', purchase_price: 145, purchase_date: iso(-250), seasons: ['Autumn', 'Winter', 'Spring'], occasions: ['Work', 'Smart casual'], notes: null, purchase_url: null, wear_count: 22, last_worn: iso(-5) },
    { id: 'w10', name: 'Chinos', brand: 'Uniqlo', category: 'Trousers', colour: 'Stone', size: '32', fit: 'Slim', purchase_price: 29.9, purchase_date: iso(-600), seasons: ['Spring', 'Summer'], occasions: ['Everyday', 'Work'], notes: null, purchase_url: null, wear_count: 9, last_worn: iso(-120) },
    { id: 'w11', name: 'Camel overcoat', brand: 'COS', category: 'Coats', colour: 'Camel', size: 'M', fit: 'Relaxed', purchase_price: 225, purchase_date: iso(-380), seasons: ['Autumn', 'Winter'], occasions: ['Work', 'Smart casual', 'Formal'], notes: null, purchase_url: null, wear_count: 48, last_worn: iso(-1) },
    { id: 'w12', name: 'Leather low-top trainers', brand: 'Common Projects', category: 'Trainers', colour: 'White', size: 'UK 9', fit: null, purchase_price: 395, purchase_date: iso(-800), seasons: ['Spring', 'Summer', 'Autumn'], occasions: ['Everyday', 'Smart casual', 'Date'], notes: null, purchase_url: null, wear_count: 210, last_worn: iso(-2) },
    { id: 'w13', name: 'Suede Chelsea boots', brand: 'Grenson', category: 'Shoes & boots', colour: 'Dark brown', size: 'UK 9', fit: null, purchase_price: 230, purchase_date: iso(-320), seasons: ['Autumn', 'Winter'], occasions: ['Smart casual', 'Date', 'Work'], notes: null, purchase_url: null, wear_count: 40, last_worn: iso(-4) },
    { id: 'w14', name: 'Dress watch', brand: 'Seiko', category: 'Accessories', colour: 'Brown', size: null, fit: null, purchase_price: 260, purchase_date: iso(-900), seasons: ['Spring', 'Summer', 'Autumn', 'Winter'], occasions: ['Work', 'Formal', 'Date'], notes: '36mm.', purchase_url: null, wear_count: 300, last_worn: iso(-1) },
    { id: 'w15', name: 'Grey marl hoodie', brand: 'Reigning Champ', category: 'Hoodies & sweatshirts', colour: 'Grey', size: 'M', fit: 'Regular', purchase_price: 120, purchase_date: iso(-420), seasons: ['Autumn', 'Winter', 'Spring'], occasions: ['Weekend', 'Sport'], notes: null, purchase_url: null, wear_count: 66, last_worn: iso(-7) },
    { id: 'w16', name: 'Leather weekender', brand: 'Tusting', category: 'Bags', colour: 'Black', size: null, fit: null, purchase_price: 320, purchase_date: iso(-1000), seasons: ['Spring', 'Summer', 'Autumn', 'Winter'], occasions: ['Travel'], notes: null, purchase_url: null, wear_count: 14, last_worn: iso(-60) },
  ].map((i) => ({ ...i, category: i.category as Tables['wardrobe_items']['category'], is_sample: true, created_at: t, updated_at: t }));

  const pics: Record<string, string> = {
    w1: img.suedeJacket, w2: img.whiteShirt, w3: img.blueShirt, w4: img.whiteTee, w5: img.vnecks, w6: img.knit,
    w7: img.blackSweater, w8: img.jeansHanger, w9: img.greyWall, w10: img.foldedStack, w11: img.brownCoat,
    w12: img.whiteSneaker, w13: img.chelsea, w14: img.watchLeather, w15: img.clothesPile, w16: img.blackSuitBag,
  };
  const images = Object.entries(pics).map(([item_id, url], i) => ({ id: `img${i}`, item_id, url, position: 0, created_at: t }));
  images.push({ id: 'img-extra', item_id: 'w1', url: img.flatlay, position: 1, created_at: t });

  return {
    profiles: [{ id: 'demo-user', display_name: 'Alex', city: 'London', latitude: 51.5072, longitude: -0.1276, currency: 'GBP', onboarded: true, recommendation_weights: DEFAULT_WEIGHTS, created_at: t }],
    style_preferences: [{
      id: 'sp1', aesthetics: ['Minimal', 'Smart casual', 'Classic'], favourite_colours: ['Navy', 'Brown', 'Camel', 'White', 'Grey'],
      disliked_colours: ['Neon', 'Orange'], preferred_fits: ['Regular', 'Straight', 'Relaxed'], favourite_retailers: ['cos', 'arket', 'mrporter', 'end'],
      sizes: { tops: 'M', trousers: '32R', shoes: 'UK 9', shirt: '15.5' }, height_cm: 183, lifestyle: 'Student founder — campus, client meetings, nights out',
      typical_occasions: ['Work', 'Smart casual', 'Date', 'Weekend'], monthly_budget: 250, price_min: 20, price_max: 450,
      inspiration: 'Quiet, well-cut basics. Good shoes. Nothing loud.', inspiration_images: [], learned_signals: {}, created_at: t,
    }],
    user_favourite_brands: ['COS', 'ARKET', 'Drake’s', 'A.P.C.', 'Common Projects'].map((brand, i) => ({ id: `fb${i}`, brand, created_at: t })),
    wardrobe_items: items,
    wardrobe_item_images: images,
    outfit_combinations: [
      { id: 'o1', name: 'Tuesday client meeting', item_ids: ['w2', 'w9', 'w11', 'w13', 'w14'], occasion: 'Work', notes: null, source: 'manual', created_at: t },
      { id: 'o2', name: 'Saturday uniform', item_ids: ['w4', 'w8', 'w1', 'w12'], occasion: 'Weekend', notes: null, source: 'manual', created_at: t },
      { id: 'o3', name: 'Dinner, low light', item_ids: ['w7', 'w9', 'w13', 'w14'], occasion: 'Date', notes: 'Roll-neck deserves more outings.', source: 'stylist', created_at: t },
    ],
    occasions: [
      { id: 'e1', name: 'Tom & Ella’s wedding', kind: 'Wedding', date: iso(21), location: 'Babington House, Somerset', dress_code: 'Formal — lounge suits', notes: 'Ceremony 2pm, outdoors if dry.', outfit_id: null, shopping_needs: 'Need a proper suit.', created_at: t },
      { id: 'e2', name: 'Birthday dinner', kind: 'Birthday', date: iso(9), location: 'Soho, London', dress_code: 'Smart casual', notes: null, outfit_id: 'o3', shopping_needs: null, created_at: t },
      { id: 'e3', name: 'Studio Christmas party', kind: 'Work event', date: iso(18), location: 'Shoreditch', dress_code: 'Festive smart', notes: null, outfit_id: null, shopping_needs: null, created_at: t },
      { id: 'e4', name: 'Lisbon long weekend', kind: 'Holiday', date: iso(42), location: 'Lisbon', dress_code: null, notes: '3 nights, carry-on only.', outfit_id: null, shopping_needs: null, created_at: t },
    ],
    outfit_calendar: [
      { id: 'c1', date: iso(1), outfit_id: 'o1', item_ids: [], occasion_id: null, packing_list: null, notes: null, worn: false, created_at: t },
      { id: 'c2', date: iso(9), outfit_id: 'o3', item_ids: [], occasion_id: 'e2', packing_list: null, notes: null, worn: false, created_at: t },
      { id: 'c3', date: iso(-2), outfit_id: 'o2', item_ids: [], occasion_id: null, packing_list: null, notes: null, worn: true, created_at: t },
      { id: 'c4', date: iso(42), outfit_id: null, item_ids: ['w4', 'w5', 'w8', 'w12', 'w16'], occasion_id: 'e4', packing_list: 'Swim shorts\nSunglasses\nLinen shirt (to buy?)', notes: null, worn: false, created_at: t },
    ],
    budgets: [{ id: 'b1', monthly_limit: 250, annual_limit: 2600, savings_goal_name: 'Wedding suit', savings_goal_amount: 450, savings_goal_saved: 180, created_at: t }],
    transactions: [
      { id: 'tx1', description: 'Brushed wool crew', amount: 79, category: 'Knitwear', retailer: 'ARKET', date: iso(-6), wardrobe_item_id: 'w6', planned: false, created_at: t },
      { id: 'tx2', description: 'Trainer cleaning kit', amount: 18, category: 'Accessories', retailer: 'END.', date: iso(-12), wardrobe_item_id: null, planned: false, created_at: t },
      { id: 'tx3', description: 'Socks, 5-pack', amount: 22, category: 'Accessories', retailer: 'UNIQLO', date: iso(-18), wardrobe_item_id: null, planned: false, created_at: t },
      { id: 'tx4', description: 'Heavyweight tees', amount: 30, category: 'T-shirts', retailer: 'Weekday', date: iso(-40), wardrobe_item_id: 'w5', planned: false, created_at: t },
      { id: 'tx5', description: 'Pleated wool trousers', amount: 145, category: 'Trousers', retailer: 'Reiss', date: iso(-70), wardrobe_item_id: 'w9', planned: false, created_at: t },
      { id: 'tx6', description: 'Wedding suit', amount: 450, category: 'Suits & formalwear', retailer: null, date: iso(14), wardrobe_item_id: null, planned: true, created_at: t },
    ],
    wishlist_items: [
      { id: 'wl1', product_id: 'sample-4', name: 'Single-breasted wool suit', brand: 'Reiss', retailer: 'Reiss', current_price: 395, target_price: 350, image_url: img.suitJackets, product_url: 'https://www.reiss.com/men', priority: 'high', category: 'Suits & formalwear', size_preference: '40R', alert_price_drop: true, alert_back_in_stock: true, is_sample: true, created_at: t },
      { id: 'wl2', product_id: 'sample-7', name: 'Small steel dress watch', brand: 'MR PORTER Edit', retailer: 'MR PORTER', current_price: 310, target_price: 260, image_url: img.watchCloth, product_url: 'https://www.mrporter.com/en-gb/mens', priority: 'low', category: 'Accessories', size_preference: null, alert_price_drop: true, alert_back_in_stock: false, is_sample: true, created_at: t },
      { id: 'wl3', product_id: 'sample-9', name: 'Leather Chelsea boots', brand: 'ASOS Edit', retailer: 'ASOS', current_price: 95, target_price: null, image_url: img.chelsea, product_url: 'https://www.asos.com/men/', priority: 'medium', category: 'Shoes & boots', size_preference: 'UK 9', alert_price_drop: false, alert_back_in_stock: true, is_sample: true, created_at: t },
    ],
    recommendation_feedback: [],
    notifications: [],
    grooming_items: [
      { id: 'g1', name: 'Gentle foaming cleanser', brand: 'CeraVe', kind: 'skincare', routine_step: 'morning', owned: true, price: 12, notes: null, image_url: img.lotion, created_at: t },
      { id: 'g2', name: 'Vitamin C serum', brand: 'The Inkey List', kind: 'skincare', routine_step: 'morning', owned: true, price: 10, notes: null, image_url: img.serumAmber, created_at: t },
      { id: 'g3', name: 'SPF 50 moisturiser', brand: 'La Roche-Posay', kind: 'skincare', routine_step: 'morning', owned: true, price: 22, notes: null, image_url: img.cream, created_at: t },
      { id: 'g4', name: 'Retinol night cream', brand: 'Paula’s Choice', kind: 'skincare', routine_step: 'evening', owned: true, price: 45, notes: 'Three nights a week.', image_url: img.marble, created_at: t },
      { id: 'g5', name: 'Bleu-style woody fragrance', brand: 'Owned', kind: 'fragrance', routine_step: null, owned: true, price: null, notes: 'Evenings.', image_url: img.perfumeBlackCap, created_at: t },
      { id: 'g6', name: 'Fresh citrus cologne', brand: 'Owned', kind: 'fragrance', routine_step: null, owned: true, price: null, notes: 'Daytime / summer.', image_url: img.perfumeClear, created_at: t },
      { id: 'g7', name: 'Amber & vetiver eau de parfum', brand: 'Wishlist', kind: 'fragrance', routine_step: null, owned: false, price: 135, notes: 'Try at Selfridges first.', image_url: img.perfumeBlackGold, created_at: t },
      { id: 'g8', name: 'Matte styling clay', brand: 'Hanz de Fuko', kind: 'haircare', routine_step: 'morning', owned: true, price: 24, notes: null, image_url: img.blackBottle, created_at: t },
      { id: 'g9', name: 'Clay mask', brand: 'Kiehl’s', kind: 'skincare', routine_step: 'weekly', owned: true, price: 30, notes: 'Sundays.', image_url: img.serumShelf, created_at: t },
    ],
    subscriptions: [],
  };
}
