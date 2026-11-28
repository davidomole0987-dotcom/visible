'use client';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Sparkles, Shirt, Flame, Compass, Wallet, CalendarDays } from 'lucide-react';
import { img } from '@/lib/images';
import { PLANS, PREMIUM_FEATURES } from '@/lib/config';
import { SmartImage, cx } from '@/components/ui';
import { Wordmark } from '@/components/shell';
import { Parallax, Reveal } from '@/components/motion';
import { LandingHero } from '@/components/landing-hero';

const FEATURES = [
  { icon: Shirt, kicker: 'My Wardrobe', title: 'Everything you own, finally organised.', body: 'Photograph a piece, paste a link or type it in. DVYZE tracks wear, cost per wear, colour balance and the gaps worth filling — so your next purchase is a considered one.', image: img.rackWarm, detail: ['16 pieces', '£6.36 avg cost per wear', '1 gap: a formal suit'] },
  { icon: Sparkles, kicker: 'Get Styled', title: 'A stylist that only uses what’s in your wardrobe.', body: 'Ask what to wear to a wedding, a date or a Tuesday. Outfits are built from your own pieces, the weather where you are and your taste — with clear reasons why they work.', image: img.tanJacketWall, detail: ['Suede trucker jacket', 'Oxford shirt', 'Straight selvedge denim'] },
  { icon: Flame, kicker: 'What’s Hot', title: 'Fashion news, filtered for you.', body: 'Runway shifts, collaborations and red-carpet moments, summarised and linked to the source — each with a note on what it actually means for your wardrobe.', image: img.suitsHats, detail: ['Chocolate & brown · established', 'Jewel tones · emerging', 'Shirtless suiting · declining'] },
  { icon: Compass, kicker: 'Discover', title: 'Ranked for you. Never for commission.', body: 'Every product is scored on your style, what you already own, your budget, current trends and versatility. Sponsored placements are labelled and never move the order.', image: img.leatherJacket, detail: ['Style 25%', 'Wardrobe fit 25%', 'Budget 20%'] },
  { icon: Wallet, kicker: 'My Budget', title: 'Spend with intention.', body: 'A monthly allowance, savings goals and a Purchase Adviser that answers Buy, Wait or Skip — based on your budget and what’s already hanging up.', image: img.blueSuit, detail: ['£131 left this month', 'Savings goal: wedding suit', 'Verdict: WAIT'] },
  { icon: CalendarDays, kicker: 'Outfit Calendar', title: 'Plan the week. Pack the trip.', body: 'Schedule looks, prepare for occasions and build packing lists. DVYZE notices what’s coming up and flags anything you don’t have yet.', image: img.denimPlatform, detail: ['Wedding in 3 weeks', 'Birthday dinner — sorted', 'Lisbon — packing list'] },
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

      {/* Why different */}
      <section id="different" className="mx-auto mt-32 max-w-6xl scroll-mt-28 px-5 sm:px-8">
        <Reveal className="max-w-2xl">
          <p className="label">Why DVYZE is different</p>
          <h2 className="font-bold tracking-[-0.035em] mt-5 text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.04]">Not another shop. A system that works for you.</h2>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {[
            ['It knows what you own', 'Recommendations start from your wardrobe, not a trend report. No more buying the third navy jumper.'],
            ['It follows the culture', 'Runways, releases and red carpets — summarised, sourced and translated into what matters for you.'],
            ['It answers to you', 'Ranking is never bought. Sponsored items are labelled, sample data is marked, and nothing is invented.'],
          ].map(([t, b], i) => (
            <Reveal key={t} delay={i * 90} className="glass hover-lift p-7">
              <span className="font-serif text-[15px] text-ink/35">0{i + 1}</span>
              <h3 className="font-bold tracking-[-0.035em] mt-8 text-[26px] leading-tight">{t}</h3>
              <p className="mt-3 text-[14.5px] leading-relaxed text-ink/60">{b}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto mt-36 max-w-6xl scroll-mt-28 space-y-32 px-5 sm:px-8">
        {FEATURES.map((f, i) => (
          <div key={f.kicker} className={cx('grid items-center gap-10 lg:grid-cols-2 lg:gap-20', i % 2 && 'lg:[&>*:first-child]:order-2')}>
            <Reveal className="relative">
              <Parallax strength={30}><SmartImage src={f.image} alt="" className="aspect-[4/5] w-full rounded-[16px]" imgClassName="scale-[1.06]" /></Parallax>
              <div className="glass absolute -bottom-6 right-4 w-[min(280px,80%)] p-5 sm:-right-6">
                <p className="label flex items-center gap-2"><f.icon className="h-3.5 w-3.5" strokeWidth={1.5} /> {f.kicker}</p>
                <ul className="mt-3 space-y-1.5 text-[13px] text-ink/75">{f.detail.map((d) => <li key={d} className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-ink/40" />{d}</li>)}</ul>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <p className="label">{f.kicker}</p>
              <h3 className="font-bold tracking-[-0.035em] mt-5 text-[clamp(2rem,3.6vw,3rem)] leading-[1.05]">{f.title}</h3>
              <p className="mt-5 max-w-md text-[16px] leading-relaxed text-ink/60">{f.body}</p>
              <Link href="/dashboard" className="mt-8 inline-flex items-center gap-1.5 text-[14px] link-underline">Try it in the demo <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} /></Link>
            </Reveal>
          </div>
        ))}
      </section>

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
          <h2 className="font-bold tracking-[-0.035em] text-[clamp(2.6rem,6vw,5rem)] leading-[1]">Dress with intention.</h2>
          <Link href="/dashboard" className="mt-10 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-8 text-[14px] text-paper hover:bg-ink/85">Open DVYZE <ArrowRight className="h-4 w-4" strokeWidth={1.6} /></Link>
        </Reveal>
      </section>

      <footer className="mx-auto mt-36 flex max-w-6xl flex-col items-start justify-between gap-8 border-t border-ink/[0.08] px-5 py-12 sm:flex-row sm:items-end sm:px-8">
        <Wordmark sub className="text-[30px]" />
        <div className="flex gap-6 text-[13px] text-ink/50">
          <a href="#features" className="hover:text-ink">Features</a>
          <a href="#membership" className="hover:text-ink">Membership</a>
          <Link href="/login" className="hover:text-ink">Sign in</Link>
        </div>
        <p className="text-[12px] text-ink/40">© {new Date().getFullYear()} The Vision Club</p>
      </footer>
    </div>
  );
}
