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
      {status === 'success' && <p className="mb-8 border-l-2 border-[#435636] py-1 pl-4 text-[13.5px] text-[#435636]">Payment received. Your membership activates as soon as Stripe confirms it — usually a few seconds.</p>}
      {status === 'cancelled' && <p className="mb-8 border-l-2 border-ink/30 py-1 pl-4 text-[13.5px] text-ink/70">Checkout cancelled. Nothing was charged.</p>}

      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
        <div className="flex flex-col justify-center">
          <p className="label">Membership</p>
          <h1 className="h-serif mt-5 text-display">DVYZE Intelligence</h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink/60">One membership. The stylist without limits, the purchase adviser, price alerts and your full wardrobe report.</p>
          {isMember ? (
            <div className="mt-10 border-t border-mist pt-6">
              <p className="label text-[#435636]">Active</p>
              <p className="mt-3 text-[14px] text-ink/70">{mode === 'demo' ? 'Demo membership (no payment).' : `${sub?.plan === 'annual' ? 'Annual' : 'Monthly'} plan${sub?.current_period_end ? ` · ${sub.cancel_at_period_end ? 'ends' : 'renews'} ${fmtDate(sub.current_period_end)}` : ''}.`}</p>
              <Button variant="secondary" className="mt-4" onClick={portal} loading={busy}>{mode === 'demo' ? 'Turn off demo membership' : 'Manage billing or cancel'}</Button>
            </div>
          ) : (
            <>
              <div className="mt-10 grid grid-cols-2 border-t border-mist">
                {(['monthly', 'annual'] as const).map((p) => (
                  <button key={p} onClick={() => setPlan(p)} className={cx('border-b-2 py-5 pr-4 text-left transition-colors', plan === p ? 'border-ink' : 'border-transparent text-ink/45 hover:text-ink')}>
                    <p className="text-[13px] font-medium">{PLANS[p].label}</p>
                    <p className="mt-2 font-serif text-[40px] leading-none tabular-nums">£{PLANS[p].price}</p>
                    <p className="mt-2 text-[12px] text-ink/45">per {PLANS[p].interval}{p === 'annual' ? ' · save 17%' : ''}</p>
                  </button>
                ))}
              </div>
              <Button size="lg" className="mt-6 w-full" onClick={checkout} loading={busy}>{mode === 'demo' ? 'Try membership (demo, no charge)' : `Continue to secure checkout`}</Button>
              <p className="mt-3 text-[12px] text-ink/45">Payments by Stripe. Cancel any time from billing — you keep access until the end of the period.</p>
            </>
          )}
        </div>
        <SmartImage src={img.bwSuit} alt="" className="aspect-[4/5]" />
      </div>

      <div className="mt-20 grid gap-14 md:grid-cols-2">
        <section className="glass p-6">
          <h2 className="h-serif text-[26px]">Free, always</h2>
          <ul className="mt-5 divide-y divide-mist border-t border-mist">{FREE.map((f) => <li key={f} className="flex gap-3 py-3 text-[14px]"><Check className="mt-0.5 h-4 w-4 shrink-0 text-ink/40" strokeWidth={1.5} />{f}</li>)}</ul>
        </section>
        <section className="glass p-6">
          <h2 className="h-serif text-[26px]">With Intelligence</h2>
          <ul className="mt-5 divide-y divide-mist border-t border-mist">{Object.values(PREMIUM_FEATURES).map((f) => <li key={f} className="flex gap-3 py-3 text-[14px]"><Crown className="mt-0.5 h-4 w-4 shrink-0 text-ink/40" strokeWidth={1.5} />{f}</li>)}</ul>
        </section>
      </div>
    </div>
  );
}
