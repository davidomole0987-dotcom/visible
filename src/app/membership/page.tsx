'use client';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, Crown } from 'lucide-react';
import { useData } from '@/lib/data/store';
import { PLANS, PREMIUM_FEATURES } from '@/lib/config';
import { img } from '@/lib/images';
import { Badge, Button, SmartImage, cx, fmtDate } from '@/components/ui';

const FREE = ['Digital wardrobe — unlimited pieces', 'Outfit builder & calendar', 'Budget tracker & purchase history', 'Saved list', 'What’s Hot? feed', 'Discover with match scores', `5 Get Styled messages a day`];

export default function Page() { return <Suspense><Membership /></Suspense>; }

function Membership() {
  const params = useSearchParams();
  const { isMember, mode, data, setDemoMembership, toast } = useData();
  const [plan, setPlan] = useState<'monthly' | 'annual'>('annual');
  const [busy, setBusy] = useState(false);
  const sub = data.subscriptions[0];
  const status = params.get('status');

  const checkout = async () => {
    if (mode === 'demo') { setDemoMembership(true); toast('Demo membership switched on — no payment taken'); return; }
    setBusy(true);
    const r = await fetch('/api/stripe/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plan }) });
    const j = await r.json().catch(() => ({}));
    if (j.url) window.location.href = j.url; else { toast(j.error ?? 'Checkout unavailable', 'error'); setBusy(false); }
  };
  const portal = async () => {
    if (mode === 'demo') { setDemoMembership(false); toast('Demo membership switched off'); return; }
    setBusy(true);
    const r = await fetch('/api/stripe/portal', { method: 'POST' });
    const j = await r.json().catch(() => ({}));
    if (j.url) window.location.href = j.url; else { toast(j.error ?? 'Billing portal unavailable', 'error'); setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-5xl">
      {status === 'success' && <p className="mb-6 rounded-xl bg-[#DCE3CF] px-4 py-3 text-sm text-[#3F5A2B]">Payment received. Your membership activates as soon as Stripe confirms it — usually a few seconds.</p>}
      {status === 'cancelled' && <p className="mb-6 rounded-xl bg-stone px-4 py-3 text-sm">Checkout cancelled. Nothing was charged.</p>}

      <div className="grid overflow-hidden rounded-xl2 bg-ink text-paper lg:grid-cols-[1.1fr_1fr]">
        <div className="p-8 sm:p-12">
          <p className="flex items-center gap-2 text-[11px] font-semibold wide uppercase tracking-[0.16em] text-paper/55"><Crown className="h-3.5 w-3.5" /> Membership</p>
          <h1 className="h-serif mt-4 text-display">FORM Intelligence.</h1>
          <p className="mt-4 max-w-md text-[15px] text-paper/70">One membership. The stylist without limits, the purchase adviser, price alerts and your full wardrobe report.</p>
          {isMember ? (
            <div className="mt-8 rounded-2xl bg-paper/10 p-5">
              <Badge className="!bg-olive-soft !text-ink">Active</Badge>
              <p className="mt-3 text-sm text-paper/75">{mode === 'demo' ? 'Demo membership (no payment).' : `${sub?.plan === 'annual' ? 'Annual' : 'Monthly'} plan${sub?.current_period_end ? ` · ${sub.cancel_at_period_end ? 'ends' : 'renews'} ${fmtDate(sub.current_period_end)}` : ''}.`}</p>
              <Button variant="secondary" className="mt-4" onClick={portal} loading={busy}>{mode === 'demo' ? 'Turn off demo membership' : 'Manage billing or cancel'}</Button>
            </div>
          ) : (
            <>
              <div className="mt-8 grid grid-cols-2 gap-3">
                {(['monthly', 'annual'] as const).map((p) => (
                  <button key={p} onClick={() => setPlan(p)} className={cx('rounded-2xl border-2 p-4 text-left transition', plan === p ? 'border-paper bg-paper/10' : 'border-paper/20 hover:border-paper/40')}>
                    <p className="text-[13px] font-semibold">{PLANS[p].label}</p>
                    <p className="h-serif mt-1 text-4xl tabular-nums">£{PLANS[p].price}</p>
                    <p className="text-[12px] text-paper/55">per {PLANS[p].interval}{p === 'annual' ? ' · save 17%' : ''}</p>
                  </button>
                ))}
              </div>
              <Button variant="secondary" size="lg" className="mt-5 w-full" onClick={checkout} loading={busy}>{mode === 'demo' ? 'Try membership (demo, no charge)' : `Continue to secure checkout`}</Button>
              <p className="mt-3 text-[12px] text-paper/45">Payments by Stripe. Cancel any time from billing — you keep access until the end of the period.</p>
            </>
          )}
        </div>
        <SmartImage src={img.bwSuit} alt="" className="min-h-[300px]" />
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <section className="card p-6">
          <h2 className="h-serif text-3xl">Free, always</h2>
          <ul className="mt-4 space-y-2.5">{FREE.map((f) => <li key={f} className="flex gap-2.5 text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0 text-olive-deep" />{f}</li>)}</ul>
        </section>
        <section className="card-solid p-6">
          <h2 className="h-serif text-3xl">With Intelligence</h2>
          <ul className="mt-4 space-y-2.5">{Object.values(PREMIUM_FEATURES).map((f) => <li key={f} className="flex gap-2.5 text-sm"><Crown className="mt-0.5 h-4 w-4 shrink-0" />{f}</li>)}</ul>
        </section>
      </div>
    </div>
  );
}
