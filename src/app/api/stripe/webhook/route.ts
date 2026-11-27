import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { getStripe } from '@/lib/stripe';
import { getAdminSupabase } from '@/lib/supabase/server';

export const runtime = 'nodejs';

// Source of truth for membership. Configure in Stripe → Developers → Webhooks:
// checkout.session.completed, customer.subscription.created/updated/deleted
export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const admin = getAdminSupabase();
  if (!stripe || !secret || !admin) return NextResponse.json({ error: 'not_configured' }, { status: 501 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), req.headers.get('stripe-signature') ?? '', secret);
  } catch {
    return NextResponse.json({ error: 'bad_signature' }, { status: 400 });
  }

  const save = async (s: Stripe.Subscription) => {
    const user_id = s.metadata.user_id;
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
  };

  switch (event.type) {
    case 'checkout.session.completed': {
      const cs = event.data.object as Stripe.Checkout.Session;
      if (cs.subscription) await save(await stripe.subscriptions.retrieve(String(cs.subscription)));
      break;
    }
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted':
      await save(event.data.object as Stripe.Subscription);
      break;
  }
  return NextResponse.json({ received: true });
}
