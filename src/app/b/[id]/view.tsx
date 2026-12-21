'use client';
import { useState } from 'react';
import { BadgeCheck, EyeOff, Save } from 'lucide-react';
import { BreakdownView } from '@/components/breakdown-view';
import { BreakdownFooter, BreakdownHeader } from '@/components/breakdown-chrome';
import { BreakdownWidget } from '@/app/breakdown/tool';
import { MoreDvyze } from '@/components/more-dvyze';
import { AskTheClub } from '@/components/club-prompt';
import { PlusOffer, useShowPlus } from '@/components/plus-offer';
import type { Breakdown } from '@/lib/breakdown/types';

export function BreakdownPage({ initial, admin }: { initial: Breakdown; admin: boolean }) {
  const [b, setB] = useState(initial);
  const showPlus = useShowPlus();
  const [saving, setSaving] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  async function save(patch: Partial<Breakdown>) {
    setSaving('saving');
    const next = { ...b, ...patch };
    const r = await fetch(`/api/breakdown/${b.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: next.items, verified: next.verified, hidden: next.hidden }) }).catch(() => null);
    if (r?.ok) { setB(next); setSaving('saved'); } else setSaving('error');
  }

  return (
    <main className="relative min-h-dvh overflow-hidden">
      <div className="hero-bg app-bg" aria-hidden="true"><i className="s1" /><i className="s2" /><i className="s3" /><i className="s4" /><i className="s5" /></div>
      <BreakdownHeader />

      <section className="relative z-10 mx-auto max-w-[1180px] px-5 pt-10 sm:px-10 sm:pt-14">
        <div className="mb-10 text-center lg:mb-14">
          <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-ink/50">Where’s that from?</p>
          <h1 className="mt-3 text-[clamp(2rem,4.4vw,3.2rem)] font-bold leading-[1.04] tracking-[-0.045em]">
            {b.author ? <>{b.author}’s fit,<span className="block text-[#4D4E54]">broken down.</span></> : <>This fit, broken down.</>}
          </h1>
          <p className="mt-4 inline-flex items-center gap-2 text-[14px] text-ink/60">
            {b.verified ? <><BadgeCheck className="h-4 w-4 text-ink" strokeWidth={1.9} /><span><b className="font-semibold text-ink">Verified</b> by the creator: exact pieces are marked.</span></> : <span>{b.items.length} pieces found. Matches are the closest we could find.</span>}
          </p>
        </div>

        {admin && (
          <div className="mx-auto mb-10 flex max-w-[760px] flex-wrap items-center justify-center gap-2 rounded-[18px] border border-dashed border-ink/25 bg-white/60 p-3 text-[13px]">
            <span className="mr-1 font-semibold">Founder controls</span>
            <button onClick={() => save({ verified: !b.verified })} className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-ink px-3 font-semibold text-white"><BadgeCheck className="h-4 w-4" />{b.verified ? 'Unmark verified' : 'Mark as verified'}</button>
            <button onClick={() => save({})} className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-white px-3 font-semibold"><Save className="h-4 w-4" />Save links</button>
            <button onClick={() => { if (confirm(b.hidden ? 'Show this page again?' : 'Hide this page? It will stop being public.')) save({ hidden: !b.hidden }); }} className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-white px-3 font-semibold text-[#8A3B34]"><EyeOff className="h-4 w-4" />{b.hidden ? 'Unhide' : 'Hide (takedown)'}</button>
            <span className="text-ink/50">{saving === 'saving' ? 'Saving…' : saving === 'saved' ? 'Saved' : saving === 'error' ? 'Didn’t save' : 'Edit exact links on each piece, then save'}</span>
          </div>
        )}

        {b.platform === 'tiktok' && b.video_id ? (
          <BreakdownView items={b.items} media={{ kind: 'tiktok', videoId: b.video_id }} admin={admin} onChange={(items) => setB({ ...b, items })} upsell />
        ) : null}

        {showPlus && <div className="mx-auto mt-12 max-w-[560px]"><PlusOffer /></div>}
        <AskTheClub />

        {b.author_url && <p className="mt-8 text-center text-[13px] text-ink/50">Post by <a href={b.author_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline underline-offset-4">{b.author}</a> on TikTok. Not affiliated with DVYZE.</p>}

        <div className="mt-24 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-14">
          <div className="lg:pt-6">
            <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.02] tracking-[-0.045em]">Seen a fit you love?</h2>
            <p className="mt-3 max-w-[460px] text-[15.5px] text-ink/60">Paste any TikTok or upload a screenshot. We’ll find where it’s from. 3 free a day.</p>
            <div className="mt-7"><BreakdownWidget compact /></div>
          </div>
          <MoreDvyze source={`fit-${b.id}`} />
        </div>
      </section>
      <BreakdownFooter removal={b.id} />
    </main>
  );
}
