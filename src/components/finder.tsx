'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, ImagePlus, Link2 } from 'lucide-react';
import { toJpeg } from '@/app/breakdown/tool';

export const PENDING_KEY = 'dvyze_pending_breakdown';

/** Home widget: paste or upload, then hand over to the full finder page inside the app. */
export function FinderLauncher() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState('');
  const go = (payload: { url?: string; image?: string }) => {
    try { sessionStorage.setItem(PENDING_KEY, JSON.stringify(payload)); } catch { /* storage full: the page will ask again */ }
    router.push('/from');
  };
  return (
    <div>
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); if (url.trim()) go({ url: url.trim() }); }} className="flex flex-col gap-2 rounded-[18px] border border-white/90 bg-white/80 p-1.5 sm:flex-row">
        <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
          <Link2 className="h-4 w-4 shrink-0 text-ink/40" strokeWidth={1.8} />
          <input type="url" inputMode="url" aria-label="TikTok link" placeholder="Paste a TikTok link" value={url} onChange={(e) => setUrl(e.target.value)} className="h-11 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink/40" />
        </div>
        <button type="submit" disabled={!url.trim()} className="inline-flex h-11 items-center justify-center gap-2 rounded-[13px] bg-ink px-5 text-[14px] font-semibold text-white hover:bg-ink/85 disabled:opacity-50">Break it down <ArrowRight className="h-4 w-4" strokeWidth={2} /></button>
      </form>
      <div className="mt-2.5 flex items-center gap-3 pl-1 text-[13px] text-ink/55">
        <span>or</span>
        <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex h-9 items-center gap-2 rounded-[11px] bg-white/70 px-3.5 font-semibold text-ink shadow-[0_0_0_0.5px_rgba(20,20,30,0.08)] hover:bg-white"><ImagePlus className="h-4 w-4" strokeWidth={1.8} />Upload a screenshot</button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) go({ image: await toJpeg(f) }); }} />
      </div>
    </div>
  );
}

/** Picks up a search started on Home, once. */
export function usePendingSearch() {
  const [pending, setPending] = useState<{ url?: string; image?: string } | null>(null);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(PENDING_KEY);
      if (raw) { sessionStorage.removeItem(PENDING_KEY); setPending(JSON.parse(raw)); }
    } catch { /* ignore */ }
  }, []);
  return pending;
}
