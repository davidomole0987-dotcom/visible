import { NextResponse } from 'next/server';
import { integrationStatus } from '@/lib/integrations/retailers';
import { newsProvider } from '@/lib/integrations/news';
import { isSupabaseConfigured } from '@/lib/config';
import { RETAILERS } from '@/lib/catalogue/retailers';
import { brandFeedsDisabled } from '@/lib/integrations/retailers/shopify';
import { getSignalsCached } from '@/lib/signals/cached';

export const dynamic = 'force-dynamic';
// Reports which integrations are genuinely live. Never returns secret values.
export async function GET() {
  const signals = await getSignalsCached().catch(() => null);
  return NextResponse.json({
    newsFeeds: signals?.status.feeds.map((f) => ({ name: f.name, lane: f.lane, ok: f.ok, items: f.items, error: f.error })) ?? 'unavailable',
    tiktok: signals?.status.tiktok ?? 'unavailable',
    styleFigures: signals?.status.figures ?? 'unavailable',
    apify: Boolean(process.env.APIFY_TOKEN),
    cronSecret: Boolean(process.env.CRON_SECRET),
    supabase: isSupabaseConfigured,
    supabaseServiceRole: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    claude: Boolean(process.env.ANTHROPIC_API_KEY),
    stripe: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_MONTHLY && process.env.STRIPE_PRICE_ANNUAL),
    stripeWebhook: Boolean(process.env.STRIPE_WEBHOOK_SECRET),
    news: newsProvider(),
    weather: 'open-meteo',
    retailers: { ...integrationStatus(), ...Object.fromEntries(RETAILERS.filter((r) => r.shopify_domain).map((r) => [r.id, brandFeedsDisabled(r.id) ? 'not_connected' : 'awaiting_credentials'])) },
  });
}
