// Row types mirror supabase/migrations/0001_init.sql (snake_case on purpose,
// so the same objects flow through the local and Supabase adapters).

export const CATEGORIES = [
  'T-shirts', 'Shirts', 'Knitwear', 'Hoodies & sweatshirts', 'Trousers', 'Jeans', 'Shorts',
  'Jackets', 'Coats', 'Suits & formalwear', 'Trainers', 'Shoes & boots', 'Accessories', 'Bags',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'] as const;
export const OCCASION_TAGS = ['Everyday', 'Work', 'Smart casual', 'Formal', 'Date', 'Weekend', 'Travel', 'Sport'] as const;
export const FITS = ['Slim', 'Regular', 'Relaxed', 'Oversized', 'Tailored', 'Straight', 'Wide'] as const;

export interface Base { id: string; user_id?: string; created_at?: string; updated_at?: string }

export interface Profile extends Base {
  display_name: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  currency: string;
  onboarded: boolean;
  recommendation_weights: Weights;
}

export interface Weights { style: number; wardrobe: number; budget: number; trend: number; versatility: number }
export const DEFAULT_WEIGHTS: Weights = { style: 25, wardrobe: 25, budget: 20, trend: 15, versatility: 15 };

export interface StylePreferences extends Base {
  aesthetics: string[];
  favourite_colours: string[];
  disliked_colours: string[];
  preferred_fits: string[];
  favourite_retailers: string[];
  sizes: Record<string, string>;
  height_cm: number | null;
  lifestyle: string | null;
  typical_occasions: string[];
  monthly_budget: number | null;
  price_min: number | null;
  price_max: number | null;
  inspiration: string | null;
  inspiration_images: string[];
  learned_signals: Record<string, number>;
}

export interface FavouriteBrand extends Base { brand: string }

export interface WardrobeItem extends Base {
  name: string;
  brand: string | null;
  category: Category;
  colour: string | null;
  size: string | null;
  fit: string | null;
  purchase_price: number | null;
  purchase_date: string | null;
  seasons: string[];
  occasions: string[];
  notes: string | null;
  purchase_url: string | null;
  wear_count: number;
  last_worn: string | null;
  is_sample?: boolean;
}

export interface WardrobeItemImage extends Base { item_id: string; url: string; storage_path?: string | null; position: number }

export interface Outfit extends Base {
  name: string;
  item_ids: string[];
  occasion: string | null;
  notes: string | null;
  source: 'manual' | 'stylist';
}

export interface Occasion extends Base {
  name: string;
  kind: string;
  date: string;
  location: string | null;
  dress_code: string | null;
  notes: string | null;
  outfit_id: string | null;
  shopping_needs: string | null;
}

export interface CalendarEntry extends Base {
  date: string;
  outfit_id: string | null;
  item_ids: string[];
  occasion_id: string | null;
  packing_list: string | null;
  notes: string | null;
  worn: boolean;
}

export interface Budget extends Base {
  monthly_limit: number;
  annual_limit: number | null;
  savings_goal_name: string | null;
  savings_goal_amount: number | null;
  savings_goal_saved: number;
}

export interface Transaction extends Base {
  description: string;
  amount: number;
  category: string;
  retailer: string | null;
  date: string;
  wardrobe_item_id: string | null;
  planned: boolean;
}

export interface WishlistItem extends Base {
  product_id: string | null;
  name: string;
  brand: string | null;
  retailer: string | null;
  current_price: number | null;
  target_price: number | null;
  image_url: string | null;
  product_url: string | null;
  priority: 'high' | 'medium' | 'low';
  category: string | null;
  size_preference: string | null;
  alert_price_drop: boolean;
  alert_back_in_stock: boolean;
  is_sample?: boolean;
}

export interface Feedback extends Base { product_id: string; action: 'like' | 'save' | 'reject' | 'hide' }

export interface Notification extends Base { kind: string; title: string; body: string | null; link: string | null; read: boolean }

export interface GroomingItem extends Base {
  name: string;
  brand: string | null;
  kind: 'skincare' | 'fragrance' | 'haircare' | 'grooming';
  routine_step: 'morning' | 'evening' | 'weekly' | null;
  owned: boolean;
  price: number | null;
  notes: string | null;
  image_url: string | null;
}

export interface Subscription extends Base {
  plan: 'founding' | 'monthly' | 'annual' | 'trial' | null;
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'inactive';
  current_period_end: string | null;
  cancel_at_period_end: boolean;
}

// Catalogue (shared)
export type Availability = 'in_stock' | 'low_stock' | 'out_of_stock' | 'unknown';
export interface Product {
  id: string;
  retailer_id: string;
  name: string;
  brand: string;
  category: Category;
  colour: string;
  price: number;
  sale_price: number | null;
  image_url: string;
  product_url: string;
  sizes_verified: string[] | null;
  availability: Availability;
  sponsored: boolean;
  trend_tags: string[];
  versatility: number; // 0–1 editorial estimate of how many outfits it slots into
  aesthetic: string[];
  fit: string | null;
  is_sample: boolean;
  discovered_at: string;
  currency?: string; // ISO code, default GBP
  source?: 'sample' | 'affiliate' | 'brand_feed';
}

export interface Retailer {
  id: string;
  kind: 'retailer' | 'brand';
  logo_url?: string | null;      // official asset only (e.g. from an affiliate programme)
  shopify_domain?: string;       // brand's own storefront, for the public product feed
  name: string;
  url: string;
  price_tier: string;
  blurb: string;
  integration: 'none' | 'affiliate_awin' | 'affiliate_rakuten' | 'api' | 'feed';
  integration_status: 'not_connected' | 'awaiting_credentials' | 'live';
}

export interface TrendStory {
  id: string;
  headline: string;
  summary: string;
  why_it_matters: string;
  image: string;
  image_credit: string;
  source_name: string;
  source_url: string;
  published_at: string | null;
  trend: string;
  trend_stage: 'emerging' | 'established' | 'viral' | 'seasonal' | 'declining';
  signal_type: 'verified' | 'qualitative';
  kind: 'Drop' | 'Industry' | 'Runway' | 'Collaboration' | 'Spotted' | 'Trend' | 'Guide';
  /** Which part of fashion it comes from. */
  lane?: 'Streetwear' | 'Smart casual' | 'High fashion';
  /** True when the story came from a live feed rather than DVYZE's researched edit. */
  live?: boolean;
  related_categories: Category[];
}

export interface Tables {
  profiles: Profile;
  style_preferences: StylePreferences;
  user_favourite_brands: FavouriteBrand;
  wardrobe_items: WardrobeItem;
  wardrobe_item_images: WardrobeItemImage;
  outfit_combinations: Outfit;
  occasions: Occasion;
  outfit_calendar: CalendarEntry;
  budgets: Budget;
  transactions: Transaction;
  wishlist_items: WishlistItem;
  recommendation_feedback: Feedback;
  notifications: Notification;
  grooming_items: GroomingItem;
  subscriptions: Subscription;
}
export type TableName = keyof Tables;
