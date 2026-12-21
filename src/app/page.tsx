'use client';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Sparkles, Shirt, Flame, Compass, Wallet, CalendarDays } from 'lucide-react';
import { img } from '@/lib/images';
import { SmartImage, cx } from '@/components/ui';
import { Wordmark } from '@/components/shell';
import { Parallax, Reveal } from '@/components/motion';
import { LandingHero, DISCORD_URL } from '@/components/landing-hero';
import { LandingFeatures } from '@/components/landing-features';
import { PlusOffer } from '@/components/plus-offer';



const PILLARS = [
  { icon: Compass, title: 'Find a fit', body: 'Drop a screenshot or a TikTok and get every piece, where it’s sold and cheaper versions. Viral fits and trends show you what’s popping right now.', href: '/wheres-that-from' },
  { icon: CalendarDays, title: 'Plan a fit', body: 'Got a date, a birthday or a trip? DVYZE plans the outfit around the weather and what you own, then checks in before the day.', href: '#features' },
  { icon: Shirt, title: 'Style a fit', body: 'Your wardrobe lives on DVYZE. Ask “how do I style this?” and Fashion AI answers like a mate, building looks from what you own.', href: '#features' },
];

const STRIP = [img.blackCoatPavement, img.tieStreet, img.greenGarden, img.storefrontWalk, img.coatShoulder, img.hallway, img.crosswalk, img.bwSuit];

export default function Welcome() {
  return (
    <div className="overflow-x-clip">
      <LandingHero />

      {/* Editorial strip */}
      <section className="mt-24 overflow-hidden" aria-label="Editorial imagery">
        <div className="flex w-max animate-marquee gap-4 [animation-duration:120s]">
          {[...STRIP, ...STRIP].map((src, i) => <SmartImage key={i} src={src} alt="" className={cx('w-[220px] shrink-0 sm:w-[280px]', i % 3 === 1 ? 'aspect-[3/4] mt-10' : 'aspect-[4/5]')} />)}
        </div>
      </section>

      {/* What DVYZE does: the one sentence and the four pillars */}
      <section id="what" className="mx-auto mt-32 max-w-6xl scroll-mt-28 px-5 sm:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-[13px] font-semibold uppercase tracking-[0.22em] text-ink/60">What DVYZE does</p>
          <h2 className="mt-5 text-[clamp(2.2rem,4.6vw,3.8rem)] font-bold leading-[1.02] tracking-[-0.04em]">One dashboard.<br /><span className="text-[#4D4E54]">Every fit, sorted.</span></h2>
          <p className="mt-5 text-[17px] leading-relaxed text-ink/60">Find a piece, add it to your wardrobe, style it with what you own and plan when you’ll wear it. All in one place.</p>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {PILLARS.map((p, i) => (
            <Reveal key={p.title} delay={i * 80} className="glass hover-lift flex flex-col p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-white/90 shadow-[0_0_0_0.5px_rgba(20,20,30,0.06)]"><p.icon className="h-[18px] w-[18px]" strokeWidth={1.6} /></span>
              <h3 className="mt-6 text-[21px] font-bold leading-tight tracking-[-0.03em]">{p.title}</h3>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-ink/60">{p.body}</p>
              <a href={p.href} className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[13px] font-semibold text-ink/70 hover:text-ink">See how <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} /></a>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-center text-[12px] text-ink/45">Some shop links earn DVYZE a small commission. It never changes what we show you.</p>
      </section>

      {/* Features */}
      <LandingFeatures />

      {/* Membership */}
      <section id="membership" className="mx-auto mt-40 max-w-6xl scroll-mt-28 px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="label">DVYZE Plus</p>
          <h2 className="font-bold tracking-[-0.035em] mt-5 text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.04]">The first 500 lock in £3.99 for life.</h2>
          <p className="mt-5 text-[16px] text-ink/60">Get Plus now, or try a breakdown free and start 7 days of everything, no card needed.</p>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-2">
          <Reveal className="glass flex flex-col p-8">
            <p className="label">Try it</p>
            <p className="mt-4 text-[48px] font-bold leading-none tracking-[-0.04em]">Free</p>
            <ul className="mt-8 space-y-3 text-[14px] text-ink/75">{['One free “Where’s that from?” breakdown', '7 days of everything when you sign up, no card', 'Keep your wardrobe forever', 'View any shared breakdown'].map((f) => <li key={f} className="flex gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-ink/40" strokeWidth={1.5} />{f}</li>)}</ul>
            <Link href="/wheres-that-from" className="mt-auto inline-flex h-11 w-fit items-center rounded-full bg-white/70 px-6 pt-0 text-[13.5px] shadow-[inset_0_0_0_1px_rgba(28,28,26,0.12)] hover:bg-white [margin-top:2.5rem]">Try it free</Link>
          </Reveal>
          <Reveal delay={100}><PlusOffer /></Reveal>
        </div>
      </section>

      {/* Closing */}
      <section className="mx-auto mt-40 max-w-6xl px-5 text-center sm:px-8">
        <Reveal>
          <h2 className="font-bold tracking-[-0.035em] text-[clamp(2.6rem,6vw,5rem)] leading-[1]">Find a fit. Plan a fit. Style a fit.</h2>
          <p className="mx-auto mt-5 max-w-lg text-[16px] text-ink/60">Your fashion dashboard, at the founding price while it lasts.</p>
          <div className="mx-auto mt-10 max-w-[440px]"><PlusOffer variant="inline" /></div>
        </Reveal>
      </section>

      <footer className="mx-auto mt-36 flex max-w-6xl flex-col items-start justify-between gap-8 border-t border-ink/[0.08] px-5 py-12 sm:flex-row sm:items-end sm:px-8">
        <Wordmark sub className="text-[30px]" />
        <div className="flex gap-6 text-[13px] text-ink/50">
          <a href="#features" className="hover:text-ink">Features</a>
          <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="hover:text-ink">The Vision Club</a>
          <Link href="/login" className="hover:text-ink">Sign in</Link>
          <Link href="/terms" className="hover:text-ink">Terms</Link>
          <Link href="/privacy" className="hover:text-ink">Privacy</Link>
        </div>
        <p className="text-[12px] text-ink/40">© {new Date().getFullYear()} The Vision Club</p>
      </footer>
    </div>
  );
}
