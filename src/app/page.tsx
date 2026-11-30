'use client';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Sparkles, Shirt, Flame, Compass, Wallet, CalendarDays } from 'lucide-react';
import { img } from '@/lib/images';
import { PLANS, PREMIUM_FEATURES } from '@/lib/config';
import { SmartImage, cx } from '@/components/ui';
import { Wordmark } from '@/components/shell';
import { Parallax, Reveal } from '@/components/motion';
import { LandingHero, DISCORD_URL } from '@/components/landing-hero';
import { LandingFeatures } from '@/components/landing-features';



const PILLARS = [
  { icon: Shirt, title: 'Your wardrobe, handled', body: 'Add what you own. DVYZE shows what’s missing, builds outfits from your pieces and plans what to wear for every event in your calendar.', href: '#feature-1' },
  { icon: Flame, title: 'Trend intelligence', body: 'The drops, colourways and shifts worth knowing, plus fashion news in plain English. Every story sourced, every trend checked against your wardrobe.', href: '#feature-4' },
  { icon: Compass, title: 'Recommendations that fit', body: 'Trend pieces picked to fill your gaps, match your style and stay in budget. Ranked for you, never for commission.', href: '#feature-4' },
  { icon: Wallet, title: 'Shop smarter', body: 'Restock alerts in your size, price drops, a monthly budget and a straight Buy, Wait or Skip on anything you’re eyeing.', href: '#feature-5' },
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
          <h2 className="mt-5 text-[clamp(2.2rem,4.6vw,3.8rem)] font-bold leading-[1.02] tracking-[-0.04em]">Give us your wardrobe.<br /><span className="text-[#4D4E54]">We handle the rest.</span></h2>
          <p className="mt-5 text-[17px] leading-relaxed text-ink/60">DVYZE is your personal fashion dashboard. It knows what you own, keeps you on top of trends and tells you what’s worth buying next.</p>
        </Reveal>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p, i) => (
            <Reveal key={p.title} delay={i * 80} className="glass hover-lift flex flex-col p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-white/90 shadow-[0_0_0_0.5px_rgba(20,20,30,0.06)]"><p.icon className="h-[18px] w-[18px]" strokeWidth={1.6} /></span>
              <h3 className="mt-6 text-[21px] font-bold leading-tight tracking-[-0.03em]">{p.title}</h3>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-ink/60">{p.body}</p>
              <a href={p.href} className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[13px] font-semibold text-ink/70 hover:text-ink">How it works <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} /></a>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-center text-[12px] text-ink/45">Nothing sponsored ranks higher. Sample data is always labelled. Nothing is made up.</p>
      </section>

      {/* Features */}
      <LandingFeatures />

      {/* Membership */}
      <section id="membership" className="mx-auto mt-40 max-w-6xl scroll-mt-28 px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="label">Membership</p>
          <h2 className="font-bold tracking-[-0.035em] mt-5 text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.04]">One membership. No tiers to decode.</h2>
          <p className="mt-5 text-[16px] text-ink/60">The essentials are free for good. Intelligence unlocks the parts that think for you.</p>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-2">
          <Reveal className="glass p-8">
            <p className="label">Free</p>
            <p className="mt-4 font-serif text-[48px] leading-none">£0</p>
            <ul className="mt-8 space-y-3 text-[14px] text-ink/75">{['Digital wardrobe, unlimited pieces', 'Outfit builder and calendar', 'Budget tracker and saved list', 'What’s Hot feed and Discover', '5 Get Styled messages a day'].map((f) => <li key={f} className="flex gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-ink/35" strokeWidth={1.5} />{f}</li>)}</ul>
            <Link href="/dashboard" className="mt-10 inline-flex h-11 items-center rounded-full bg-white/70 px-6 text-[13.5px] shadow-[inset_0_0_0_1px_rgba(28,28,26,0.12)] hover:bg-white">Start free</Link>
          </Reveal>
          <Reveal delay={100} className="relative overflow-hidden rounded-[10px] bg-ink p-8 text-paper">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(206,204,222,0.35),transparent_70%)] blur-2xl" />
            <p className="label !text-paper/50">DVYZE Intelligence</p>
            <p className="mt-4 font-serif text-[48px] leading-none">£{PLANS.monthly.price}<span className="ml-2 font-sans text-[14px] text-paper/50">/ month</span></p>
            <p className="mt-2 text-[13px] text-paper/50">or £{PLANS.annual.price} a year</p>
            <ul className="mt-8 space-y-3 text-[14px] text-paper/80">{Object.values(PREMIUM_FEATURES).map((f) => <li key={f} className="flex gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-paper/40" strokeWidth={1.5} />{f}</li>)}</ul>
            <Link href="/membership" className="mt-10 inline-flex h-11 items-center gap-1.5 rounded-full bg-paper px-6 text-[13.5px] text-ink hover:bg-white">Become a member <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} /></Link>
          </Reveal>
        </div>
      </section>

      {/* Closing */}
      <section className="mx-auto mt-40 max-w-6xl px-5 text-center sm:px-8">
        <Reveal>
          <h2 className="font-bold tracking-[-0.035em] text-[clamp(2.6rem,6vw,5rem)] leading-[1]">Your style, figured out.</h2>
          <p className="mx-auto mt-5 max-w-lg text-[16px] text-ink/60">Add a few pieces and see what DVYZE does with them. Free to start.</p>
          <Link href="/dashboard" className="mt-10 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-8 text-[14px] text-paper hover:bg-ink/85">Open DVYZE <ArrowRight className="h-4 w-4" strokeWidth={1.6} /></Link>
        </Reveal>
      </section>

      <footer className="mx-auto mt-36 flex max-w-6xl flex-col items-start justify-between gap-8 border-t border-ink/[0.08] px-5 py-12 sm:flex-row sm:items-end sm:px-8">
        <Wordmark sub className="text-[30px]" />
        <div className="flex gap-6 text-[13px] text-ink/50">
          <a href="#features" className="hover:text-ink">Features</a>
          <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="hover:text-ink">The Vision Club</a>
          <Link href="/login" className="hover:text-ink">Sign in</Link>
          <Link href="/dashboard" className="hover:text-ink">Join us</Link>
        </div>
        <p className="text-[12px] text-ink/40">© {new Date().getFullYear()} The Vision Club</p>
      </footer>
    </div>
  );
}
