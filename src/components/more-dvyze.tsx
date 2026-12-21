'use client';
import { PlusOffer, useShowPlus } from '@/components/plus-offer';
import { Flame, LifeBuoy, ScanFace, Shirt, Wallet } from 'lucide-react';
import { WaitlistForm } from '@/components/waitlist-form';
import { SkipQueue } from '@/components/club-prompt';

const FEATURES = [
  { icon: Shirt, title: 'Your wardrobe, handled', body: 'See what you already own that works with any fit, and what’s actually missing.' },
  { icon: LifeBuoy, title: 'Outfit crisis? Sorted.', body: 'Lost order, last-minute trip, nothing to wear. Talk it through and get a plan that remembers you.' },
  { icon: Flame, title: 'Know what’s moving', body: 'Live heat on pieces like henleys and peacoats, from TikTok to the runway.' },
  { icon: Wallet, title: 'Shop smarter', body: 'Price drops, restocks in your size, and a straight Buy, Wait or Skip.' },
  { icon: ScanFace, title: 'Try it on you', body: 'See a fit on you before you spend a penny.' },
];

/** The other half of the breakdown pages: what else DVYZE does, and the way in. */
export function MoreDvyze({ source }: { source?: string }) {
  const showPlus = useShowPlus();
  return (
    <aside id="join" className="scroll-mt-24 rounded-[26px] border border-white/90 bg-white/55 p-6 shadow-[0_40px_80px_-50px_rgba(20,22,30,0.55)] backdrop-blur-xl sm:p-8">
      <p className="text-[12.5px] font-semibold uppercase tracking-[0.2em] text-ink/50">{showPlus ? 'Your fashion dashboard' : 'Coming soon'}</p>
      <h2 className="mt-2 text-[28px] font-bold leading-[1.05] tracking-[-0.04em] sm:text-[32px]">Breakdowns are just the start.</h2>
      <p className="mt-2 text-[14.5px] leading-relaxed text-ink/60">DVYZE is your personal fashion dashboard. Give it your wardrobe and it handles the rest.</p>
      <ul className="mt-6 space-y-4">
        {FEATURES.map((f) => (
          <li key={f.title} className="flex gap-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-white/90 shadow-[0_0_0_0.5px_rgba(20,20,30,0.06)]"><f.icon className="h-[17px] w-[17px]" strokeWidth={1.6} /></span>
            <span><span className="block text-[15px] font-bold tracking-[-0.015em]">{f.title}</span><span className="mt-0.5 block text-[13.5px] leading-snug text-ink/60">{f.body}</span></span>
          </li>
        ))}
      </ul>
      <div className="mt-7 border-t border-ink/[0.07] pt-6">
        {showPlus ? <PlusOffer variant="inline" /> : <>
          <p className="mb-3 text-[15px] font-bold tracking-[-0.015em]">Get in before everyone else.</p>
          <WaitlistForm source={source} />
        </>}
      </div>
      {!showPlus && <div className="mt-5"><SkipQueue /></div>}
    </aside>
  );
}
