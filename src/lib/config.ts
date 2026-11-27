// Public (browser-safe) configuration. Secrets live only in server code.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const PLANS = {
  monthly: { label: 'Monthly', price: 5.99, interval: 'month' },
  annual: { label: 'Annual', price: 59.99, interval: 'year' },
} as const;

// Free users get the full wardrobe, budget, calendar, saved list and feed.
// Membership unlocks the AI-heavy and monitoring features, which cost us money to run.
export const FREE_STYLIST_MESSAGES_PER_DAY = 5;
export const PREMIUM_FEATURES = {
  unlimitedStylist: 'Unlimited Get Styled conversations',
  purchaseAdviser: 'AI Purchase Adviser (Buy / Wait / Skip)',
  priceAlerts: 'Price-drop and restock alerts',
  wardrobeReport: 'Full wardrobe intelligence report',
  weightTuning: 'Custom recommendation weights',
} as const;
export type PremiumFeature = keyof typeof PREMIUM_FEATURES;
