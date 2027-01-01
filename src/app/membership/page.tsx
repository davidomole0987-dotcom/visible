'use client';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, Crown } from 'lucide-react';
import { useData } from '@/lib/data/store';
import { PLANS, PREMIUM_FEATURES, type PlanKey } from '@/lib/config';
import { img } from '@/lib/images';
import { Badge, Button, SmartImage, cx, fmtDate } from '@/components/ui';

const FREE = ['Your wardrobe, unlimited pieces', '1 “Where’s that from?” breakdown a week', 'Viewing any shared breakdown', 'Saved list and budget tracker', 'What’s Hot feed and Discover'];

export default function Page() { return <Suspense><Membership /></Suspense>; }

function Membership() {
  const params = useSearchParams();
  const { isMember, mode, data, setDemoMembership, toast, reload } = useData();
  const asked = params.get('plan') as PlanKey | null;
  const [plan, setPlan] = useState<PlanKey>(asked && asked in PLANS ? asked : 'monthly');
  const [busy, setBusy] = useState(false);
  const sub = data.subscriptions[0];
  const status = params.get('status');
  // Back from checkout: switch Plus on straight away (don't wait for Stripe's webhook).
  const confirmed = useRef(false);
  const [restoring, setRestoring] = useState(false);
  useEffect(() => {
    const sid = params.get('session_id');
    if (confirmed.current || status !== 'success' || !sid || mode !== 'supabase') return;
    confirmed.current = true;
    fetch('/api/stripe/confirm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_id: sid }) })
      .then(() => reload()).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, mode]);
  const restore = async () => {
    setRestoring(true);
    const r = await fetch('/api/stripe/confirm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { await reload(); toast('Welcome back to DVYZE Plus'); } else toast(j.error ?? 'Couldn’t find a membership', 'error');
    setRestoring(false);
  };
  const paid = !!sub && sub.plan !== 'trial' && (sub.status === 'active' || sub.status === 'past_due');
  const trialLeft = sub?.plan === 'trial' && sub.current_period_end ? Math.ceil((Date.parse(sub.current_period_end) - Date.now()) / 864e5) : null;

  const checkout = async (which: PlanKey = plan) => {
    if (mode === 'demo') { setDemoMembership(true); toast('Demo membership switched on. No payment taken'); return; }
    setBusy(true);
    const r = await fetch('/api/stripe/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plan: which }) });
    const j = await r.json().catch(() => ({}));
    if (j.url) window.location.href = j.url;
    else { toast(j.error ?? 'Checkout unavailable', 'error'); setBusy(false); }
  };
  // Arriving from a "Get DVYZE Plus" button goes straight to checkout.
  const went = useRef(false);
  useEffect(() => {
    if (went.current || params.get('go') !== '1' || mode !== 'supabase' || paid || status) return;
    went.current = true;
    void checkout(asked && asked in PLANS ? asked : 'monthly');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, paid, status]);
  const portal = async () => {
    if (mode === 'demo') { setDemoMembership(false); toast('Demo membership switched off'); return; }
    setBusy(true);
    const r = await fetch('/api/stripe/portal', { method: 'POST' });
    const j = await r.json().catch(() => ({}));
    if (j.url) window.location.href = j.url; else { toast(j.error ?? 'Billing portal unavailable', 'error'); setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-5xl">
      {status === 'success' && <p className="mb-8 border-l-2 border-[#435636] py-1 pl-4 text-[13.5px] text-[#435636]">{paid ? 'You’re in. Welcome to DVYZE Plus.' : 'Payment received. Switching on your membership…'}</p>}
      {status === 'cancelled' && <p className="mb-8 border-l-2 border-ink/30 py-1 pl-4 text-[13.5px] text-ink/70">Checkout cancelled. Nothing was charged.</p>}

      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
        <div className="flex flex-col justify-center">
          <p className="label">Membership</p>
          <h1 className="mt-5 text-display font-bold tracking-[-0.04em]">DVYZE Plus</h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink/60">Find a fit, plan a fit, style a fit. Unlimited breakdowns, Fashion AI that knows your wardrobe, planning for every event and instant price alerts.</p>
          {trialLeft !== null && trialLeft > 0 && !paid && <p className="mt-6 rounded-[14px] bg-white/80 px-4 py-3 text-[14px] font-semibold">Your free trial ends in {trialLeft} day{trialLeft === 1 ? '' : 's'}. Get Plus to keep everything.</p>}
          {trialLeft !== null && trialLeft <= 0 && !paid && <p className="mt-6 rounded-[14px] bg-white/80 px-4 py-3 text-[14px] font-semibold">Your free week is over. Your wardrobe is safe: get Plus to switch everything back on.</p>}
          {paid || (isMember && mode === 'demo') ? (
            <div className="mt-10 border-t border-mist pt-6">
              <p className="label text-[#435636]">Active</p>
              <p className="mt-3 text-[14px] text-ink/70">{mode === 'demo' ? 'Demo membership (no payment).' : `${sub?.plan === 'annual' ? 'Annual' : sub?.plan === 'founding' ? 'Founding member' : 'Monthly'} plan${sub?.current_period_end ? ` · ${sub.cancel_at_period_end ? 'ends' : 'renews'} ${fmtDate(sub.current_period_end)}` : ''}.`}</p>
              <Button variant="secondary" className="mt-4" onClick={portal} loading={busy}>{mode === 'demo' ? 'Turn off demo membership' : 'Manage billing or cancel'}</Button>
            </div>
          ) : (
            <>
              <div className="mt-10 grid grid-cols-2 border-t border-mist">
                {(['monthly', 'annual'] as const).map((p) => (
                  <button key={p} onClick={() => setPlan(p)} className={cx('border-b-2 py-5 pr-3 text-left transition-colors', plan === p ? 'border-ink' : 'border-transparent text-ink/45 hover:text-ink')}>
                    <p className="text-[13px] font-medium">{PLANS[p].label}</p>
                    <p className="mt-2 text-[34px] font-bold leading-none tracking-[-0.04em] tabular-nums">£{PLANS[p].price}</p>
                    <p className="mt-2 text-[12px] text-ink/45">per {PLANS[p].interval}{p === 'annual' ? ` · save ${Math.round((1 - PLANS.annual.price / (PLANS.monthly.price * 12)) * 100)}%` : ''}</p>
                  </button>
                ))}
              </div>
              <p className="mt-4 text-[13px] text-ink/55">Got a promo code? Add it at checkout.</p>
              <Button size="lg" className="mt-6 w-full" onClick={() => checkout()} loading={busy}>{mode === 'demo' ? 'Try membership (demo, no charge)' : 'Get DVYZE Plus'}</Button>
              <p className="mt-3 text-[12px] text-ink/45">Payments by Stripe. Cancel any time in one tap from this page and you keep Plus until the end of the period.</p>
              {mode === 'supabase' && <button onClick={restore} disabled={restoring} className="mt-2 text-[12.5px] font-semibold text-ink/60 underline underline-offset-4 hover:text-ink">{restoring ? 'Checking…' : 'Already paid? Restore my membership'}</button>}
            </>
          )}
        </div>
        <SmartImage src={img.bwSuit} alt="" className="aspect-[4/5]" />
      </div>

      <div className="mt-20 grid gap-14 md:grid-cols-2">
        <section className="glass p-6">
          <h2 className="text-[24px] font-bold tracking-[-0.03em]">Without Plus</h2>
          <ul className="mt-5 divide-y divide-mist border-t border-mist">{FREE.map((f) => <li key={f} className="flex gap-3 py-3 text-[14px]"><Check className="mt-0.5 h-4 w-4 shrink-0 text-ink/40" strokeWidth={1.5} />{f}</li>)}</ul>
        </section>
        <section className="glass p-6">
          <h2 className="text-[24px] font-bold tracking-[-0.03em]">With DVYZE Plus</h2>
          <ul className="mt-5 divide-y divide-mist border-t border-mist">{Object.values(PREMIUM_FEATURES).map((f) => <li key={f} className="flex gap-3 py-3 text-[14px]"><Crown className="mt-0.5 h-4 w-4 shrink-0 text-ink/40" strokeWidth={1.5} />{f}</li>)}</ul>
        </section>
      </div>
    </div>
  );
}
