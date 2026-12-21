// Public (browser-safe) configuration. Secrets live only in server code.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const PLANS = {
  founding: { label: 'Founding member', price: 3.99, interval: 'month' },
  monthly: { label: 'Monthly', price: 5.99, interval: 'month' },
  annual: { label: 'Annual', price: 49, interval: 'year' },
} as const;
export type PlanKey = keyof typeof PLANS;

// Launch: the waitlist cover comes down and sign-ups open at this moment (noon UK time, 1 Jan 2027).
export const LAUNCH_AT = Date.parse(process.env.NEXT_PUBLIC_LAUNCH_AT ?? '2027-01-01T12:00:00Z');
export const isLaunched = () => Date.now() >= LAUNCH_AT;

// The first 500 members lock in the founding price for life.
export const FOUNDING_LIMIT = 500;
// Every new account gets DVYZE Plus free for 7 days, no card needed.
export const TRIAL_DAYS = 7;
// Without Plus: one breakdown a week (people without an account get one to try).
export const FREE_BREAKDOWNS = 1;
export const FREE_BREAKDOWN_WINDOW_DAYS = 7;

// Free users keep their wardrobe, saved list and feed.
// Plus unlocks styling, planning, alerts and unlimited breakdowns, which cost us money to run.
export const FREE_STYLIST_MESSAGES_PER_DAY = 0;
export const PREMIUM_FEATURES = {
  unlimitedStylist: 'Fashion AI without limits, remembers your plans',
  unlimitedBreakdowns: 'Unlimited “Where’s that from?” breakdowns',
  planning: 'Plan a fit for every event and trip',
  purchaseAdviser: 'AI Purchase Adviser (Buy / Wait / Skip)',
  priceAlerts: 'Price-drop and restock alerts',
  wardrobeReport: 'Full wardrobe intelligence report',
  weightTuning: 'Custom recommendation weights',
} as const;
export type PremiumFeature = keyof typeof PREMIUM_FEATURES;
