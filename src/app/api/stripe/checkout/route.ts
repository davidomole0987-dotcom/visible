import { NextResponse } from 'next/server';
import { getStripe, PRICE_IDS } from '@/lib/stripe';
import { getServerSupabase, getAdminSupabase } from '@/lib/supabase/server';
import { SITE_URL, type PlanKey } from '@/lib/config';
import { foundingLeft } from '@/lib/membership';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const stripe = getStripe();
  const body = (await req.json().catch(() => ({}))) as { plan?: PlanKey };
  const plan: PlanKey | undefined = body.plan && body.plan in PRICE_IDS ? body.plan : undefined;
  const price = plan ? PRICE_IDS[plan] : undefined;
  if (!stripe || !price) return NextResponse.json({ error: 'Payments aren’t configured yet (STRIPE_SECRET_KEY / STRIPE_PRICE_*).' }, { status: 501 });
  const sb = await getServerSupabase();
  const { data } = (await sb?.auth.getUser()) ?? { data: { user: null } };
  const user = data.user;
  if (!user) return NextResponse.json({ error: 'Sign in to subscribe.' }, { status: 401 });

  if (plan === 'founding' && (await foundingLeft()) <= 0) return NextResponse.json({ error: 'All 500 founding spots have gone. Plus is still available monthly or yearly.', soldOut: true }, { status: 409 });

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
    success_url: `${SITE_URL}/membership?status=success`,
    cancel_url: `${SITE_URL}/membership?status=cancelled`,
  });
  return NextResponse.json({ url: session.url });
}
