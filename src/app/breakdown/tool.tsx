'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, BadgeCheck, ImagePlus, Loader2, Link2 } from 'lucide-react';
import { BreakdownView, type Media } from '@/components/breakdown-view';
import { PlusOffer, useShowPlus } from '@/components/plus-offer';
import { BreakdownFooter, BreakdownHeader } from '@/components/breakdown-chrome';
import { MoreDvyze } from '@/components/more-dvyze';
import { AskTheClub } from '@/components/club-prompt';
import type { BreakdownItem } from '@/lib/breakdown/types';

const STEPS = ['Reading the fit', 'Spotting each piece', 'Finding where it’s sold', 'Looking for cheaper versions'];

/** Shrinks a photo to a JPEG under ~1600px so it uploads fast (also converts iPhone HEIC in Safari). */
export async function toJpeg(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
    const s = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.86);
  } finally { URL.revokeObjectURL(url); }
}

export interface FinderResult { media: Media; items: BreakdownItem[]; id?: string; author?: string | null }

/**
 * The paste-or-upload box. Public pages send TikTok links to their public page;
 * with `inline` (inside the app) every result comes back to `onResult` instead.
 */
export function BreakdownWidget({ compact, onResult, inline, initial }: { compact?: boolean; onResult?: (r: FinderResult | null) => void; inline?: boolean; initial?: { url?: string; image?: string } | null }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [limit, setLimit] = useState<false | 'trial' | 'plus' | 'wait'>(false);
  const [result, setResult] = useState<FinderResult | null>(null);
  const started = useRef(false);
  const showPlus = useShowPlus();

  useEffect(() => {
    if (!initial || started.current) return;
    started.current = true;
    if (initial.url) { setUrl(initial.url); void runLink(initial.url); }
    else if (initial.image) void runImage(initial.image);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  useEffect(() => {
    if (!busy) return;
    setStep(0);
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 4200);
    return () => clearInterval(t);
  }, [busy]);

  async function run(body: object): Promise<{ id?: string; items?: BreakdownItem[] } | null> {
    setError(''); setLimit(false); setBusy(true);
    try {
      const r = await fetch('/api/breakdown', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setError(j.error || 'Something went wrong. Try again.'); setLimit(j.limit ? (j.need ?? 'trial') : false); return null; }
      return j;
    } catch { setError('Couldn’t reach DVYZE. Check your connection.'); return null; }
    finally { setBusy(false); }
  }

  const deliver = (r: FinderResult) => { if (onResult) onResult(r); else setResult(r); };

  async function runLink(link: string) {
    setResult(null); onResult?.(null);
    const j = await run({ url: link.trim() });
    if (!j?.id) return;
    if (!inline) { router.push(`/b/${j.id}`); return; }
    const b = await fetch(`/api/breakdown/${j.id}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if (b?.video_id) deliver({ media: { kind: 'tiktok', videoId: b.video_id }, items: b.items, id: b.id, author: b.author });
    else setError('Couldn’t load that breakdown. Try again.');
  }

  async function runImage(src: string) {
    setResult(null); onResult?.(null);
    const j = await run({ image: src });
    if (j?.items) deliver({ media: { kind: 'image', src }, items: j.items });
  }

  async function onLink(e: FormEvent) {
    e.preventDefault();
    if (url.trim()) await runLink(url);
  }

  async function onFile(f: File | undefined) {
    if (!f) return;
    let src = '';
    try { src = await toJpeg(f); } catch { setError('We couldn’t open that picture. Try a screenshot.'); return; }
    await runImage(src);
  }

  return (
    <div>
      <div className={compact ? '' : 'mx-auto max-w-[640px]'}>
        <form onSubmit={onLink} className="flex flex-col gap-2 rounded-[20px] border border-white/90 bg-white/75 p-2 shadow-[0_30px_60px_-40px_rgba(20,22,30,0.5)] backdrop-blur-xl sm:flex-row">
          <label htmlFor="bd-url" className="sr-only">TikTok link</label>
          <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
            <Link2 className="h-4 w-4 shrink-0 text-ink/40" strokeWidth={1.8} />
            <input id="bd-url" type="url" inputMode="url" placeholder="Paste a TikTok link" value={url} onChange={(e) => setUrl(e.target.value)} disabled={busy} className="h-12 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-ink/40" />
          </div>
          <button type="submit" disabled={busy || !url.trim()} className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] bg-ink px-6 text-[15px] font-semibold text-white transition hover:bg-ink/85 disabled:opacity-50">
            Break it down <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </button>
        </form>
        <div className={`mt-3 flex items-center gap-3 text-[13.5px] text-ink/55 ${compact ? 'justify-start pl-1' : 'justify-center'}`}>
          <span>or</span>
          <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className="inline-flex h-10 items-center gap-2 rounded-[12px] bg-white/70 px-4 font-semibold text-ink shadow-[0_0_0_0.5px_rgba(20,20,30,0.08)] hover:bg-white disabled:opacity-50">
            <ImagePlus className="h-4 w-4" strokeWidth={1.8} /> Upload a screenshot
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
        {busy && (
          <div className="mt-6 flex items-center justify-center gap-3 text-[14px] font-medium text-ink/70" role="status">
            <Loader2 className="h-4 w-4 animate-spin" />{STEPS[step]}…
          </div>
        )}
        {error && (
          <div role="alert" className="mt-5 rounded-[16px] bg-white/80 p-4 text-center text-[14px] text-ink/75">
            {error}
            {limit && limit !== 'wait' && (showPlus ? <PlusOffer variant="inline" need={limit} className="mt-4" /> : <Link href="/" className="mt-3 flex justify-center font-semibold text-ink underline underline-offset-4">Join the waitlist</Link>)}
          </div>
        )}
      </div>

      {result && (
        <div className="mt-12">
          <p className="mb-6 text-center text-[13px] text-ink/50">Private to you. Your picture isn’t saved.</p>
          <BreakdownView items={result.items} media={result.media} />
        </div>
      )}
    </div>
  );
}

interface Recent { id: string; author: string | null; title: string | null; verified: boolean; pieces: string[] }

export function BreakdownTool() {
  const showPlus = useShowPlus();
  const [recent, setRecent] = useState<Recent[]>([]);
  const [result, setResult] = useState<FinderResult | null>(null);
  useEffect(() => { fetch('/api/breakdown').then((r) => r.json()).then((j) => setRecent(j.items ?? [])).catch(() => {}); }, []);
  useEffect(() => { if (result) document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [result]);

  return (
    <main className="relative min-h-dvh overflow-hidden">
      <div className="hero-bg app-bg" aria-hidden="true"><i className="s1" /><i className="s2" /><i className="s3" /><i className="s4" /><i className="s5" /></div>
      <BreakdownHeader />
      <section className="relative z-10 mx-auto grid max-w-[1240px] gap-10 px-5 pt-12 sm:px-10 sm:pt-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-14">
        <div className="lg:pt-6">
          <span className="hero-enter hero-fade inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/60 px-3.5 py-1.5 text-[12.5px] font-semibold backdrop-blur">{showPlus ? 'Try one free' : 'Free to try'}</span>
          <h1 className="hero-enter hero-up mt-5 text-[clamp(2.6rem,5.4vw,4.2rem)] font-bold leading-[0.98] tracking-[-0.05em]" style={{ animationDelay: '100ms' }}>Where’s that from?</h1>
          <p className="hero-enter hero-up mt-4 max-w-[500px] text-[16.5px] leading-relaxed text-ink/65" style={{ animationDelay: '200ms' }}>Paste a TikTok or upload a screenshot of any fit. DVYZE finds every piece, where it’s sold and cheaper versions.</p>
          <div className="hero-enter hero-scale mt-8" style={{ animationDelay: '300ms' }}><BreakdownWidget compact onResult={setResult} /></div>

          {recent.length > 0 && (
            <div className="mt-12">
              <p className="mb-3 text-[14px] font-semibold">Recently broken down</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {recent.slice(0, 4).map((r) => (
                  <Link key={r.id} href={`/b/${r.id}`} className="glass hover-lift block p-4">
                    <p className="flex items-center gap-1.5 text-[13px] font-semibold">{r.author ?? 'A fit'}{r.verified && <BadgeCheck className="h-4 w-4" strokeWidth={1.8} aria-label="Verified" />}</p>
                    <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-ink/60">{r.pieces.join(', ')}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="hero-enter hero-fade" style={{ animationDelay: '420ms' }}><MoreDvyze source="breakdown" /></div>
      </section>

      {result && (
        <section id="result" className="relative z-10 mx-auto mt-16 max-w-[1240px] scroll-mt-6 px-5 sm:px-10">
          <p className="mb-6 text-center text-[13px] text-ink/50">Private to you. Your picture isn’t saved.</p>
          <BreakdownView items={result.items} media={result.media} upsell />
          {showPlus && <div className="mx-auto mt-12 max-w-[560px]"><PlusOffer /></div>}
          <AskTheClub />
        </section>
      )}
      <BreakdownFooter />
    </main>
  );
}
