import { NextResponse } from 'next/server';
import { getStripe, PRICE_IDS } from '@/lib/stripe';
import { getServerSupabase, getAdminSupabase } from '@/lib/supabase/server';
import type { PlanKey } from '@/lib/config';
import { originOf } from '@/lib/stripe-sync';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const stripe = getStripe();
  const body = (await req.json().catch(() => ({}))) as { plan?: PlanKey };
  const plan: PlanKey | undefined = body.plan && body.plan in PRICE_IDS ? body.plan : undefined;
  const price = plan ? PRICE_IDS[plan] : undefined;
  // Payments not switched on yet: a friendly note (new accounts already have 7 days of Plus free).
  if (!stripe || !price) return NextResponse.json({ error: 'Payments open very soon. Your 7 days of DVYZE Plus are free in the meantime, so everything’s unlocked.' }, { status: 503 });
  const sb = await getServerSupabase();
  const { data } = (await sb?.auth.getUser()) ?? { data: { user: null } };
  const user = data.user;
  if (!user) return NextResponse.json({ error: 'Sign in to subscribe.' }, { status: 401 });

  const admin = getAdminSupabase();
  const { data: sub } = (await admin?.from('subscriptions').select('stripe_customer_id,status,plan,stripe_subscription_id').eq('user_id', user.id).maybeSingle()) ?? { data: null };

  if (sub?.stripe_subscription_id && (sub.status === 'active' || sub.status === 'past_due')) return NextResponse.json({ error: 'You already have DVYZE Plus. Manage it from your membership page.' }, { status: 409 });

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [{ price, quantity: 1 }],
    customer: sub?.stripe_customer_id ?? undefined,
    customer_email: sub?.stripe_customer_id ? undefined : user.email,
    client_reference_id: user.id,
    subscription_data: { metadata: { user_id: user.id, plan: plan! } },
    allow_promotion_codes: true,
    success_url: `${originOf(req)}/membership?status=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${originOf(req)}/membership?status=cancelled`,
  });
  return NextResponse.json({ url: session.url });
}
