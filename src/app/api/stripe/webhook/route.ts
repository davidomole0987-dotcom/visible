import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { getStripe } from '@/lib/stripe';
import { getAdminSupabase } from '@/lib/supabase/server';
import { saveSubscription } from '@/lib/stripe-sync';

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

  const save = (s: Stripe.Subscription) => saveSubscription(admin, s);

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
