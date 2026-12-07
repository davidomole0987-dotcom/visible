'use client';
import { useEffect, useState } from 'react';
import { BadgeCheck, Trash2 } from 'lucide-react';
import { BreakdownWidget, type FinderResult } from '@/app/breakdown/tool';
import { BreakdownView } from '@/components/breakdown-view';
import { usePendingSearch } from '@/components/finder';
import { PageHeader, SmartImage, fmtDate } from '@/components/ui';

interface Saved { key: string; at: string; result: FinderResult; thumb: string | null }
const HISTORY = 'dvyze_breakdown_history';

async function thumbOf(r: FinderResult): Promise<string | null> {
  if (r.media.kind !== 'image') return null;
  const src = r.media.src;
  return new Promise((ok) => {
    const img = new Image();
    img.onload = () => { const s = 360 / Math.max(img.width, img.height); const c = document.createElement('canvas'); c.width = img.width * s; c.height = img.height * s; c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.7)); };
    img.onerror = () => ok(null);
    img.src = src;
  });
}

export default function FinderPage() {
  const pending = usePendingSearch();
  const [result, setResult] = useState<FinderResult | null>(null);
  const [history, setHistory] = useState<Saved[]>([]);

  useEffect(() => { try { setHistory(JSON.parse(localStorage.getItem(HISTORY) ?? '[]')); } catch { /* ignore */ } }, []);
  const persist = (list: Saved[]) => { setHistory(list); try { localStorage.setItem(HISTORY, JSON.stringify(list)); } catch { /* storage full */ } };

  async function onResult(r: FinderResult | null) {
    setResult(r);
    if (!r) return;
    const thumb = await thumbOf(r);
    // Keep the history light: the small thumbnail replaces the full picture.
    const stored: FinderResult = r.media.kind === 'image' ? { ...r, media: { kind: 'image', src: thumb ?? '' } } : r;
    const key = r.id ?? `img-${Date.now()}`;
    persist([{ key, at: new Date().toISOString(), result: stored, thumb }, ...history.filter((h) => h.key !== key)].slice(0, 12));
    setTimeout(() => document.getElementById('finder-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  }

  return (
    <div>
      <PageHeader kicker="Where’s that from?" title={<>Find any fit. <em>Every piece.</em></>} intro="Paste a TikTok or upload a screenshot. DVYZE finds each piece, where it’s sold, cheaper versions and what you already own that works." />
      <section className="glass p-5 sm:p-7"><BreakdownWidget compact inline onResult={onResult} initial={pending} /></section>

      {result && (
        <section id="finder-result" className="mt-8 scroll-mt-6">
          <BreakdownView items={result.items} media={result.media} inApp />
          {result.id && <p className="mt-6 text-center text-[13px] text-ink/50">Public page: <a href={`/b/${result.id}`} className="font-semibold text-ink underline underline-offset-4">dvyze.com/b/{result.id}</a></p>}
        </section>
      )}

      {history.length > 0 && (
        <section className="mt-12">
          <div className="mb-4 flex items-center justify-between"><h2 className="text-[20px] font-bold tracking-[-0.03em]">Your breakdowns</h2><button onClick={() => persist([])} className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink/50 hover:text-ink"><Trash2 className="h-3.5 w-3.5" />Clear</button></div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {history.map((h) => (
              <button key={h.key} onClick={() => { setResult(h.result); setTimeout(() => document.getElementById('finder-result')?.scrollIntoView({ behavior: 'smooth' }), 50); }} className="glass hover-lift flex gap-3 p-3 text-left">
                {h.thumb ? <SmartImage src={h.thumb} alt="" className="h-20 w-16 shrink-0 !rounded-[10px]" /> : <span className="flex h-20 w-16 shrink-0 items-center justify-center rounded-[10px] bg-ink text-[11px] font-bold text-white">TikTok</span>}
                <span className="min-w-0">
                  <span className="flex items-center gap-1 text-[13px] font-semibold">{h.result.author ?? (h.result.media.kind === 'tiktok' ? 'TikTok fit' : 'Your screenshot')}{h.result.id && <BadgeCheck className="h-3.5 w-3.5 opacity-0" />}</span>
                  <span className="mt-0.5 line-clamp-2 block text-[12px] leading-snug text-ink/55">{h.result.items.map((i) => i.name).join(', ')}</span>
                  <span className="mt-1 block text-[11px] text-ink/40">{fmtDate(h.at)}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
