import { NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { getAdminSupabase, getServerSupabase } from '@/lib/supabase/server';
import { saveSubscription } from '@/lib/stripe-sync';

export const runtime = 'nodejs';

// Switches Plus on the moment someone lands back from checkout, without waiting for the webhook.
// With no session_id it restores a paid membership by looking the member up in Stripe by email.
export async function POST(req: Request) {
  const stripe = getStripe();
  const admin = getAdminSupabase();
  const sb = await getServerSupabase();
  const { data } = (await sb?.auth.getUser()) ?? { data: { user: null } };
  const user = data.user;
  if (!stripe || !admin) return NextResponse.json({ error: 'Payments aren’t switched on.' }, { status: 503 });
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });
  const { session_id } = (await req.json().catch(() => ({}))) as { session_id?: string };

  if (session_id) {
    const cs = await stripe.checkout.sessions.retrieve(session_id).catch(() => null);
    if (!cs || cs.client_reference_id !== user.id) return NextResponse.json({ error: 'That checkout isn’t yours.' }, { status: 403 });
    if (!cs.subscription) return NextResponse.json({ error: 'Payment still processing. Refresh in a minute.' }, { status: 409 });
    await saveSubscription(admin, await stripe.subscriptions.retrieve(String(cs.subscription)), user.id);
    return NextResponse.json({ ok: true });
  }

  if (!user.email) return NextResponse.json({ error: 'No email on this account.' }, { status: 400 });
  const customers = await stripe.customers.list({ email: user.email, limit: 5 });
  for (const c of customers.data) {
    const subs = await stripe.subscriptions.list({ customer: c.id, status: 'all', limit: 5 });
    const live = subs.data.find((s) => s.status === 'active' || s.status === 'trialing' || s.status === 'past_due');
    if (live) { await saveSubscription(admin, live, user.id); return NextResponse.json({ ok: true }); }
  }
  return NextResponse.json({ error: 'No paid membership found for this email.' }, { status: 404 });
}
