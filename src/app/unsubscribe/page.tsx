'use client';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Wordmark } from '@/components/shell';

function Unsubscribe() {
  const q = useSearchParams();
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  async function go() {
    setState('sending');
    const r = await fetch('/api/waitlist/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ e: q.get('e'), t: q.get('t') }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok) setState('done'); else { setMsg(j.error || 'Something went wrong.'); setState('error'); }
  }
  return (
    <div className="glass mt-10 p-7 text-center sm:p-10">
      {state === 'done' ? (<>
        <h1 className="text-[28px] font-bold tracking-[-0.035em]">You’re unsubscribed.</h1>
        <p className="mt-2 text-[15px] text-ink/60">We’ve removed your email from the DVYZE list. No hard feelings.</p>
      </>) : (<>
        <h1 className="text-[28px] font-bold tracking-[-0.035em]">Leave the DVYZE list?</h1>
        <p className="mt-2 text-[15px] text-ink/60">We’ll delete your email and won’t contact you again.</p>
        <button onClick={go} disabled={state === 'sending'} className="mt-6 inline-flex h-11 items-center rounded-[12px] bg-ink px-6 text-[14.5px] font-semibold text-white hover:bg-ink/85 disabled:opacity-60">{state === 'sending' ? 'Removing…' : 'Unsubscribe'}</button>
        {state === 'error' && <p role="alert" className="mt-3 text-[13.5px] text-[#8A3B34]">{msg}</p>}
      </>)}
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <main className="relative min-h-dvh">
      <div className="hero-bg app-bg" aria-hidden="true"><i className="s1" /><i className="s2" /></div>
      <div className="mx-auto max-w-[520px] px-5 py-12">
        <Link href="/" aria-label="DVYZE home"><Wordmark sub className="text-[26px]" /></Link>
        <Suspense fallback={null}><Unsubscribe /></Suspense>
      </div>
    </main>
  );
}
