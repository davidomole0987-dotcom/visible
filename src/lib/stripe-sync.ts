import 'server-only';
import type Stripe from 'stripe';
import type { SupabaseClient } from '@supabase/supabase-js';

/** Writes a Stripe subscription onto the member's row. Used by the webhook and by the instant confirm after checkout. */
export async function saveSubscription(admin: SupabaseClient, s: Stripe.Subscription, userId?: string) {
  const user_id = userId ?? s.metadata.user_id;
  if (!user_id) return;
  const item = s.items.data[0];
  await admin.from('subscriptions').upsert({
    user_id,
    stripe_customer_id: typeof s.customer === 'string' ? s.customer : s.customer.id,
    stripe_subscription_id: s.id,
    plan: s.metadata.plan ?? (item?.price.recurring?.interval === 'year' ? 'annual' : 'monthly'),
    status: s.status === 'active' || s.status === 'trialing' || s.status === 'past_due' || s.status === 'canceled' ? s.status : 'inactive',
    current_period_end: item?.current_period_end ? new Date(item.current_period_end * 1000).toISOString() : null,
    cancel_at_period_end: s.cancel_at_period_end,
  }, { onConflict: 'user_id' });
}

/** The site's own address, taken from the request (so a wrong NEXT_PUBLIC_SITE_URL can't send people elsewhere). */
export function originOf(req: Request) {
  const h = req.headers;
  const host = h.get('x-forwarded-host') ?? h.get('host');
  if (host) return `${h.get('x-forwarded-proto') ?? 'https'}://${host}`;
  return new URL(req.url).origin;
}
