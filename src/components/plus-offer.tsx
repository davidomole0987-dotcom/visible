'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Crown } from 'lucide-react';
import { useData } from '@/lib/data/store';
import { PLANS, FOUNDING_LIMIT, isLaunched } from '@/lib/config';
import { cx } from '@/components/ui';

interface Founding { left: number; open: boolean }

/** "312 of 500 founding spots left", once enough have gone that the number creates urgency. */
export function foundingLine(f: Founding | null) {
  if (f && !f.open) return null;
  if (!f || FOUNDING_LIMIT - f.left < 25) return `Founding price: first ${FOUNDING_LIMIT} members only`;
  return `${f.left} of ${FOUNDING_LIMIT} founding spots left`;
}

/** Live founding counter ("312 of 500 left"). Falls back quietly if the API isn't reachable. */
export function useFounding() {
  const [f, setF] = useState<Founding | null>(null);
  useEffect(() => { fetch('/api/founding').then((r) => r.json()).then((j) => setF({ left: j.left, open: j.open })).catch(() => {}); }, []);
  return f;
}

const MEMBERSHIP = '/membership?plan=founding&go=1';
/** Where "Get DVYZE Plus" goes: straight to checkout when signed in, via a quick sign-up otherwise. */
export function usePlusLinks() {
  const { mode, authRequired, isMember, data } = useData();
  const signedIn = mode === 'supabase' && !authRequired;
  const sub = data.subscriptions[0];
  const hadTrial = !!sub;
  return {
    signedIn, isMember,
    plus: signedIn ? MEMBERSHIP : `/login?mode=signup&next=${encodeURIComponent(MEMBERSHIP)}`,
    trial: signedIn ? null : hadTrial ? null : '/login?mode=signup&next=/start',
  };
}

/** Show the Plus offer after launch, or to anyone already signed in (Club soft launch). */
export function useShowPlus() {
  const { mode, authRequired } = useData();
  const [launched, setLaunched] = useState(false);
  useEffect(() => setLaunched(isLaunched()), []);
  return launched || (mode === 'supabase' && !authRequired);
}

const PERKS = ['Unlimited “Where’s that from?” breakdowns', 'Fashion AI that knows your wardrobe', 'Plan a fit for every event and trip', 'Instant price-drop alerts'];

/** Buy first, try second. `dark` is the big card; `inline` is just the two calls to action. */
export function PlusOffer({ variant = 'dark', need, className }: { variant?: 'dark' | 'inline'; need?: 'trial' | 'plus' | 'wait'; className?: string }) {
  const founding = useFounding();
  const { plus, trial, isMember } = usePlusLinks();
  if (isMember) return null;
  const open = founding?.open ?? true;
  const price = open ? PLANS.founding.price : PLANS.monthly.price;
  const counter = foundingLine(founding);
  const showTrial = !!trial && need !== 'plus';

  if (variant === 'inline') return (
    <div className={cx('space-y-2.5', className)}>
      <Link href={plus} className="flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-ink px-5 text-[15px] font-semibold text-white transition hover:bg-ink/85">
        <Crown className="h-4 w-4 shrink-0" strokeWidth={1.8} /> Get DVYZE Plus · £{price}/mo{open ? ' for life' : ''}
      </Link>
      {counter && <p className="text-center text-[12.5px] font-semibold text-ink/60">{counter}</p>}
      {showTrial && <Link href={trial!} className="flex justify-center text-[13.5px] font-semibold text-ink/70 underline underline-offset-4 hover:text-ink">or start 7 days free, no card</Link>}
    </div>
  );

  return (
    <div className={cx('relative overflow-hidden rounded-[26px] bg-ink p-6 text-white shadow-[0_40px_80px_-40px_rgba(20,22,30,0.7)] sm:p-8', className)}>
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(206,204,222,0.35),transparent_70%)] blur-2xl" />
      <p className="relative text-[12.5px] font-semibold uppercase tracking-[0.2em] text-white/55">DVYZE Plus</p>
      <h3 className="relative mt-2 text-[26px] font-bold leading-[1.08] tracking-[-0.035em] sm:text-[30px]">Find a fit. Plan a fit. Style a fit.</h3>
      <ul className="relative mt-5 space-y-2.5">{PERKS.map((p) => <li key={p} className="flex gap-2.5 text-[14px] text-white/80"><Check className="mt-0.5 h-4 w-4 shrink-0 text-white/50" strokeWidth={2} />{p}</li>)}</ul>
      <div className="relative mt-6 flex flex-wrap items-end gap-x-3 gap-y-1">
        <p className="text-[36px] font-bold leading-none tracking-[-0.04em]">£{price}</p>
        <p className="pb-1 text-[14px] text-white/60">a month{open ? ', locked in for life' : ''}</p>
      </div>
      {counter && <p className="relative mt-2 inline-flex rounded-full bg-white/10 px-3 py-1 text-[12.5px] font-semibold text-white/85">{counter}</p>}
      <Link href={plus} className="relative mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-white px-5 text-[15px] font-semibold text-ink transition hover:bg-white/90">
        Get DVYZE Plus <ArrowRight className="h-4 w-4" strokeWidth={2} />
      </Link>
      {showTrial && <Link href={trial!} className="relative mt-3 flex justify-center text-[13.5px] font-semibold text-white/75 underline underline-offset-4 hover:text-white">or start 7 days free, no card needed</Link>}
      <p className="relative mt-4 text-center text-[11.5px] text-white/45">Cancel any time in one tap.</p>
    </div>
  );
}
