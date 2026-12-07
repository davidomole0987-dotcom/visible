'use client';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, KeyRound, Loader2 } from 'lucide-react';
import { Wordmark } from '@/components/shell';
import { DISCORD_URL } from '@/components/landing-hero';

export default function ClubPage() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError('');
    const r = await fetch('/api/club', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (r?.ok) router.push('/login?mode=signup'); else setError(j.error || 'Something went wrong.');
  }

  return (
    <main className="relative min-h-dvh">
      <div className="hero-bg app-bg" aria-hidden="true"><i className="s1" /><i className="s2" /><i className="s3" /></div>
      <div className="mx-auto max-w-[560px] px-5 py-10 sm:py-14">
        <Link href="/" aria-label="DVYZE home"><Wordmark sub className="text-[26px]" /></Link>
        <section className="glass mt-12 p-7 sm:p-10">
          <span className="flex h-11 w-11 items-center justify-center rounded-[13px] bg-ink text-white"><KeyRound className="h-5 w-5" strokeWidth={1.8} /></span>
          <h1 className="mt-6 text-[32px] font-bold leading-[1.05] tracking-[-0.04em]">The Vision Club gets in first.</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-ink/60">Members skip the waitlist. The access code drops in our Discord. Enter it here and set up your account.</p>
          <form onSubmit={submit} className="mt-7">
            <div className="flex flex-col gap-2 rounded-[18px] border border-white/90 bg-white/85 p-1.5 sm:flex-row">
              <label htmlFor="club-code" className="sr-only">Access code</label>
              <input id="club-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Access code" autoCapitalize="characters" autoComplete="off" className="h-12 min-w-0 flex-1 bg-transparent px-4 text-[16px] font-semibold uppercase tracking-[0.12em] outline-none placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-ink/40" />
              <button type="submit" disabled={busy || !code.trim()} className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] bg-ink px-6 text-[15px] font-semibold text-white hover:bg-ink/85 disabled:opacity-50">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Unlock <ArrowRight className="h-4 w-4" strokeWidth={2} /></>}</button>
            </div>
            {error && <p role="alert" className="mt-3 text-[13.5px] font-medium text-[#8A3B34]">{error}</p>}
          </form>
          <div className="mt-8 rounded-[16px] bg-white/60 p-4 text-[14px] leading-relaxed">
            <p className="font-semibold">Not in The Vision Club yet?</p>
            <p className="mt-1 text-ink/60">It’s free. Fit checks from real people, drops posted first, and first access to everything DVYZE launches.</p>
            <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex h-10 items-center gap-2 rounded-[12px] bg-ink px-4 text-[14px] font-semibold text-white hover:bg-ink/85">Join the Discord <ArrowRight className="h-4 w-4" strokeWidth={2} /></a>
          </div>
          <p className="mt-6 text-[13px] text-ink/50">Already have an account? <Link href="/login" className="font-semibold text-ink underline underline-offset-4">Sign in</Link></p>
        </section>
      </div>
    </main>
  );
}
