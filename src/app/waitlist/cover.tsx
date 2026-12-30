'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { getSupabase } from '@/lib/supabase/client';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { DashboardWindow, DISCORD_URL } from '@/components/landing-hero';
import { Wordmark } from '@/components/shell';
import { cx } from '@/components/ui';

const LANES = ['Streetwear', 'Smart casual', 'High fashion', 'Bit of everything'] as const;
const POINTS = ['Shows what your wardrobe is missing', 'Builds outfits from what you own', 'Tracks what’s actually trending', 'Tells you what’s worth buying'];

export function WaitlistCover() {
  // A sign-in link that arrives here with the session in the URL hash: sign in and go to setup.
  useEffect(() => {
    if (!/access_token=|refresh_token=/.test(window.location.hash)) return;
    const sb = getSupabase();
    if (!sb) return;
    const h = new URLSearchParams(window.location.hash.slice(1));
    const access_token = h.get('access_token'), refresh_token = h.get('refresh_token');
    if (access_token && refresh_token) void sb.auth.setSession({ access_token, refresh_token }).then(({ error }) => { if (!error) window.location.replace('/start'); });
  }, []);
  const [email, setEmail] = useState('');
  const [lane, setLane] = useState<string | null>(null);
  const [company, setCompany] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setState('sending');
    try {
      const params = new URLSearchParams(window.location.search);
      const source = params.get('utm_source') || params.get('ref') || (document.referrer ? new URL(document.referrer).hostname : '');
      const r = await fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, lane, company, source }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Something went wrong. Try again.');
      setState('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
      setState('idle');
    }
  }

  return (
    <main className="relative min-h-dvh overflow-hidden">
      <div className="hero-bg" aria-hidden="true"><i className="s1" /><i className="s2" /><i className="s3" /><i className="s4" /><i className="s5" /></div>

      <header className="relative z-10 mx-auto flex max-w-[1240px] items-center justify-between px-5 pt-6 sm:px-10 sm:pt-8">
        <Wordmark sub className="text-[26px] sm:text-[30px]" />
        <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="rounded-[12px] border border-white/90 bg-white/60 px-4 py-2.5 text-[14px] font-medium backdrop-blur hover:bg-white/90">The Vision Club</a>
      </header>

      <section className="relative z-10 mx-auto max-w-[1000px] px-5 pt-14 text-center sm:pt-20">
        <span className="hero-enter hero-fade inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/60 px-3.5 py-1.5 text-[12.5px] font-semibold backdrop-blur"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink" />Coming soon</span>
        <h1 className="hero-enter hero-up mt-6 text-[clamp(2.2rem,4.3vw,3.15rem)] font-bold leading-[1.05] tracking-[-0.045em]" style={{ animationDelay: '120ms' }}>
          <span className="block lg:whitespace-nowrap">Your personal fashion dashboard.</span>
          <span className="block text-[#4D4E54] lg:whitespace-nowrap">Style, trends and shopping, figured out.</span>
        </h1>
        <p className="hero-enter hero-up mx-auto mt-5 max-w-[560px] text-[16.5px] leading-relaxed text-ink/65" style={{ animationDelay: '220ms' }}>
          Give us your wardrobe and we handle the rest: what’s missing, what to wear, what’s trending and what’s actually worth buying.
        </p>

        <div className="hero-enter hero-scale mx-auto mt-9 max-w-[560px]" style={{ animationDelay: '340ms' }}>
          {state === 'done' ? (
            <div className="rounded-[22px] border border-white/90 bg-white/75 p-6 text-left shadow-[0_30px_60px_-40px_rgba(20,22,30,0.5)] backdrop-blur-xl">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-white"><Check className="h-5 w-5" strokeWidth={2.4} /></span>
              <p className="mt-4 text-[22px] font-bold tracking-[-0.03em]">You’re on the list.</p>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink/65">We’ll email you when your spot opens. Want in sooner? The Vision Club skips the queue: the access code drops in our Discord.</p>
              <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex h-11 items-center gap-2 rounded-[12px] bg-ink px-5 text-[14px] font-semibold text-white hover:bg-ink/85">Join The Vision Club <ArrowRight className="h-4 w-4" strokeWidth={2} /></a>
            </div>
          ) : (
            <form onSubmit={submit} className="text-left">
              <div className="flex flex-col gap-2 rounded-[20px] border border-white/90 bg-white/75 p-2 shadow-[0_30px_60px_-40px_rgba(20,22,30,0.5)] backdrop-blur-xl sm:flex-row">
                <label htmlFor="wl-email" className="sr-only">Email</label>
                <input id="wl-email" type="email" required autoComplete="email" inputMode="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 min-w-0 flex-1 rounded-[14px] bg-transparent px-4 text-[16px] outline-none placeholder:text-ink/40" />
                <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={company} onChange={(e) => setCompany(e.target.value)} name="company" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
                <button type="submit" disabled={state === 'sending'} className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] bg-ink px-6 text-[15px] font-semibold text-white transition hover:bg-ink/85 disabled:opacity-60">
                  {state === 'sending' ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Join the waitlist <ArrowRight className="h-4 w-4" strokeWidth={2} /></>}
                </button>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="text-[13px] text-ink/55">Your style, mostly:</span>
                {LANES.map((l) => (
                  <button key={l} type="button" onClick={() => setLane(lane === l ? null : l)} aria-pressed={lane === l} className={cx('h-8 rounded-full px-3.5 text-[13px] transition', lane === l ? 'bg-ink font-semibold text-white' : 'bg-white/60 text-ink/70 hover:bg-white/90')}>{l}</button>
                ))}
              </div>
              {error && <p role="alert" className="mt-3 text-center text-[13.5px] font-medium text-[#8A3B34]">{error}</p>}
              <p className="mt-4 text-center text-[12px] text-ink/45">We’ll only email you about DVYZE. Unsubscribe any time. <a href="/privacy" className="underline underline-offset-2 hover:text-ink">Privacy</a></p>
              <p className="mt-5 text-center text-[13.5px] text-ink/65">In The Vision Club? <b className="font-semibold text-ink">Members skip the waitlist.</b>{' '}<a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline underline-offset-4">Get the code in the Discord</a> · <a href="/club" className="font-semibold text-ink underline underline-offset-4">Have a code?</a></p>
            </form>
          )}
        </div>

        <ul className="hero-enter hero-fade mx-auto mt-10 flex max-w-[680px] flex-wrap justify-center gap-x-5 gap-y-2 text-[13.5px] font-medium text-ink/70" style={{ animationDelay: '480ms' }}>
          {POINTS.map((p) => <li key={p} className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5" strokeWidth={2.4} />{p}</li>)}
        </ul>
      </section>

      {/* A peek at the product, faded and not clickable */}
      <div aria-hidden="true" className="pointer-events-none relative z-0 mx-auto mt-14 max-w-[1000px] select-none px-4 [mask-image:linear-gradient(180deg,#000_0%,#000_35%,transparent_85%)] sm:mt-16 sm:px-10">
        <div className="hero-enter hero-dash" style={{ animationDelay: '600ms' }}>
          <div className="lg:[transform:perspective(2200px)_rotateX(14deg)]" style={{ transformOrigin: '50% 0%' }}>
            <div className="max-h-[520px] overflow-hidden"><DashboardWindow /></div>
          </div>
        </div>
      </div>

      <footer className="relative z-10 -mt-24 pb-8 text-center text-[12px] text-ink/50">
        DVYZE by The Vision Club · <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="hover:text-ink">Discord</a> · <a href="/privacy" className="hover:text-ink">Privacy</a>
      </footer>
    </main>
  );
}
