'use client';
import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { DISCORD_URL } from '@/components/landing-hero';

/** Compact waitlist sign-up, used on public pages outside the cover. */
export function WaitlistForm({ source }: { source?: string }) {
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(''); setState('sending');
    try {
      const params = new URLSearchParams(window.location.search);
      const src = params.get('ref') || params.get('utm_source') || source || 'breakdown';
      const r = await fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, company, source: src }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Something went wrong. Try again.');
      setState('done');
    } catch (err) { setError((err as Error).message); setState('idle'); }
  }

  if (state === 'done') return (
    <div className="rounded-[18px] bg-white/85 p-5">
      <p className="flex items-center gap-2 text-[17px] font-bold tracking-[-0.02em]"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-white"><Check className="h-4 w-4" strokeWidth={2.4} /></span>You’re on the list.</p>
      <p className="mt-1.5 text-[13.5px] text-ink/60">Check your inbox. The Vision Club gets in first: <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline underline-offset-4">join the Discord</a>.</p>
    </div>
  );

  return (
    <form onSubmit={submit}>
      <div className="flex flex-col gap-2 rounded-[18px] border border-white/90 bg-white/85 p-1.5 sm:flex-row">
        <label htmlFor="wf-email" className="sr-only">Email</label>
        <input id="wf-email" type="email" required autoComplete="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 min-w-0 flex-1 bg-transparent px-3.5 text-[15px] outline-none placeholder:text-ink/40" />
        <input tabIndex={-1} aria-hidden="true" autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} className="absolute -left-[9999px] h-0 w-0 opacity-0" />
        <button type="submit" disabled={state === 'sending'} className="inline-flex h-11 items-center justify-center gap-2 rounded-[13px] bg-ink px-5 text-[14px] font-semibold text-white hover:bg-ink/85 disabled:opacity-60">
          {state === 'sending' ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Get early access <ArrowRight className="h-4 w-4" strokeWidth={2} /></>}
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-[13px] font-medium text-[#8A3B34]">{error}</p>}
      <p className="mt-2 text-[11.5px] text-ink/45">We’ll only email you about DVYZE. <a href="/privacy" className="underline underline-offset-2">Privacy</a></p>
    </form>
  );
}
