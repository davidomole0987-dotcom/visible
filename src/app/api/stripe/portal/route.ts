import { NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { getServerSupabase } from '@/lib/supabase/server';
import { originOf } from '@/lib/stripe-sync';

export const runtime = 'nodejs';
// Stripe Billing Portal handles card updates, invoices and cancellation.
export async function POST(req: Request) {
  const stripe = getStripe();
  if (!stripe) return NextResponse.json({ error: 'Payments aren’t configured yet.' }, { status: 501 });
  const sb = await getServerSupabase();
  const { data } = (await sb?.auth.getUser()) ?? { data: { user: null } };
  if (!data.user || !sb) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });
  const { data: sub } = await sb.from('subscriptions').select('stripe_customer_id').eq('user_id', data.user.id).maybeSingle();
  if (!sub?.stripe_customer_id) return NextResponse.json({ error: 'No billing account yet.' }, { status: 404 });
  const session = await stripe.billingPortal.sessions.create({ customer: sub.stripe_customer_id, return_url: `${originOf(req)}/membership` });
  return NextResponse.json({ url: session.url });
}
