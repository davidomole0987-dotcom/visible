'use client';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Sparkles, Shirt, Flame, Compass, Wallet, CalendarDays } from 'lucide-react';
import { SmartImage, cx } from '@/components/ui';
import { Wordmark } from '@/components/shell';
import { Parallax, Reveal } from '@/components/motion';
import { LandingHero, DISCORD_URL } from '@/components/landing-hero';
import { LandingFeatures } from '@/components/landing-features';
import { PlusOffer } from '@/components/plus-offer';
import { LandingPillars } from '@/components/landing-pillars';





// Curated fits for the moving strip (public/brand/strip).
const STRIP = ['camo-street', 'knit-suede', 'snow-coat', 'stripe-polo', 'leather-bomber', 'fur-collar', 'suede-gloves', 'trench-gloves'].map((n) => `/brand/strip/${n}.jpg`);

export default function Welcome() {
  return (
    <div className="overflow-x-clip">
      <LandingHero />

      {/* Editorial strip */}
      <section className="mt-24 overflow-hidden" aria-label="Editorial imagery">
        <div className="flex w-max animate-marquee gap-4 [animation-duration:120s]">
          {[...STRIP, ...STRIP].map((src, i) => <SmartImage key={i} src={src} alt="" className={cx('w-[220px] shrink-0 overflow-hidden rounded-[18px] shadow-[0_30px_60px_-35px_rgba(20,22,30,0.6)] sm:w-[280px] [&_img]:object-[50%_22%]', i % 3 === 1 ? 'aspect-[3/4] mt-10' : 'aspect-[4/5]')} />)}
        </div>
      </section>

      {/* What DVYZE does: Find, Plan, Style */}
      <LandingPillars />

      {/* Features */}
      <LandingFeatures />

      {/* Membership */}
      <section id="membership" className="mx-auto mt-40 max-w-6xl scroll-mt-28 px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="label">DVYZE Plus</p>
          <h2 className="font-bold tracking-[-0.035em] mt-5 text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.04]">Everything, for £4.99 a month.</h2>
          <p className="mt-5 text-[16px] text-ink/60">Get Plus now, or try a breakdown free and start 7 days of everything. No card needed.</p>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-2">
          <Reveal from="left" className="glass flex flex-col p-8">
            <p className="label">Try it</p>
            <p className="mt-4 text-[48px] font-bold leading-none tracking-[-0.04em]">Free</p>
            <ul className="mt-8 space-y-3 text-[14px] text-ink/75">{['One free “Where’s that from?” breakdown', '7 days of everything when you sign up, no card', 'Keep your wardrobe forever', 'View any shared breakdown'].map((f) => <li key={f} className="flex gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-ink/40" strokeWidth={1.5} />{f}</li>)}</ul>
            <Link href="/wheres-that-from" className="mt-auto inline-flex h-11 w-fit items-center rounded-full bg-white/70 px-6 pt-0 text-[13.5px] shadow-[inset_0_0_0_1px_rgba(28,28,26,0.12)] hover:bg-white [margin-top:2.5rem]">Try it free</Link>
          </Reveal>
          <Reveal from="right" delay={120}><PlusOffer /></Reveal>
        </div>
      </section>

      {/* Closing */}
      <section className="mx-auto mt-40 max-w-6xl px-5 text-center sm:px-8">
        <Reveal>
          <h2 className="font-bold tracking-[-0.035em] text-[clamp(2.6rem,6vw,5rem)] leading-[1]">Find a fit. Plan a fit. Style a fit.</h2>
          <p className="mx-auto mt-5 max-w-lg text-[16px] text-ink/60">Your personal fashion dashboard. Start with a free breakdown.</p>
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
