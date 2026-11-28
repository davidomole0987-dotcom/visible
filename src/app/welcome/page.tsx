'use client';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, CloudSun, Sparkles, Heart, Bell, Shirt, Flame, Compass, Wallet, CalendarDays, Bookmark } from 'lucide-react';
import { img } from '@/lib/images';
import { PLANS, PREMIUM_FEATURES } from '@/lib/config';
import { SmartImage, cx } from '@/components/ui';
import { Wordmark } from '@/components/shell';
import { Parallax, Reveal, Tilt } from '@/components/motion';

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
      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6">
        <nav className="glass mx-auto flex h-14 max-w-6xl items-center justify-between !rounded-full pl-6 pr-2" aria-label="Main">
          <Link href="/welcome" aria-label="DVYZE"><Wordmark className="text-[20px]" /></Link>
          <div className="hidden items-center gap-8 text-[13px] text-ink/60 md:flex">
            <a href="#features" className="hover:text-ink">Features</a>
            <a href="#different" className="hover:text-ink">Why DVYZE</a>
            <a href="#membership" className="hover:text-ink">Membership</a>
          </div>
          <div className="flex items-center gap-1">
            <Link href="/login" className="hidden h-10 items-center px-4 text-[13px] text-ink/70 hover:text-ink sm:inline-flex">Sign in</Link>
            <Link href="/" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-5 text-[13px] text-paper transition hover:bg-ink/85">Open DVYZE <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} /></Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative mx-auto max-w-6xl px-5 pt-36 text-center sm:px-8 sm:pt-44">
        <p className="label reveal">AI fashion intelligence · By The Vision Club</p>
        <h1 className="reveal reveal-1 mt-8 font-serif text-[clamp(4.2rem,15vw,12.5rem)] font-normal uppercase leading-[0.82] tracking-[0.1em] text-ink">Dvyze</h1>
        <p className="reveal reveal-2 mx-auto mt-10 max-w-2xl font-serif text-[clamp(1.6rem,3vw,2.4rem)] leading-[1.15] tracking-[-0.01em]">Your wardrobe, understood. <em className="text-ink/55">Your style, figured out.</em></p>
        <p className="reveal reveal-3 mx-auto mt-6 max-w-xl text-[16px] leading-relaxed text-ink/60">DVYZE knows what you own, learns your taste, follows what’s happening in fashion and helps you decide what to wear — and what’s genuinely worth buying.</p>
        <div className="reveal reveal-4 mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-7 text-[14px] text-paper transition hover:bg-ink/85">Explore the live demo <ArrowRight className="h-4 w-4" strokeWidth={1.6} /></Link>
          <a href="#membership" className="inline-flex h-12 items-center rounded-full bg-white/60 px-7 text-[14px] shadow-[inset_0_0_0_1px_rgba(28,28,26,0.12)] backdrop-blur transition hover:bg-white/85">See membership</a>
        </div>
      </section>

      {/* Product preview */}
      <section className="relative mx-auto mt-20 max-w-6xl px-4 sm:mt-24 sm:px-8" aria-label="Product preview">
        <Reveal>
          <Tilt max={4}>
            <DashboardPreview />
          </Tilt>
        </Reveal>
        <FloatChip className="left-0 top-[18%] hidden lg:flex" icon={Heart} text="92% match · fills a wardrobe gap" />
        <FloatChip className="-right-2 top-[46%] hidden lg:flex" icon={Bell} text="Price drop · Chelsea boots" />
        <FloatChip className="bottom-[6%] left-[8%] hidden lg:flex" icon={CloudSun} text="9° · coat weather" />
        <p className="mt-5 text-center text-[11.5px] text-ink/40">Interface preview with demo data.</p>
      </section>

      {/* Editorial strip */}
      <section className="mt-28 overflow-hidden" aria-label="Editorial imagery">
        <div className="flex w-max animate-marquee gap-4 [animation-duration:120s]">
          {[...STRIP, ...STRIP].map((src, i) => <SmartImage key={i} src={src} alt="" className={cx('w-[220px] shrink-0 sm:w-[280px]', i % 3 === 1 ? 'aspect-[3/4] mt-10' : 'aspect-[4/5]')} />)}
        </div>
      </section>

      {/* Why different */}
      <section id="different" className="mx-auto mt-32 max-w-6xl scroll-mt-28 px-5 sm:px-8">
        <Reveal className="max-w-2xl">
          <p className="label">Why DVYZE is different</p>
          <h2 className="h-serif mt-5 text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.04]">Not another shop. A system that works for you.</h2>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {[
            ['It knows what you own', 'Recommendations start from your wardrobe, not a trend report. No more buying the third navy jumper.'],
            ['It follows the culture', 'Runways, releases and red carpets — summarised, sourced and translated into what matters for you.'],
            ['It answers to you', 'Ranking is never bought. Sponsored items are labelled, sample data is marked, and nothing is invented.'],
          ].map(([t, b], i) => (
            <Reveal key={t} delay={i * 90} className="glass hover-lift p-7">
              <span className="font-serif text-[15px] text-ink/35">0{i + 1}</span>
              <h3 className="h-serif mt-8 text-[26px] leading-tight">{t}</h3>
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
              <h3 className="h-serif mt-5 text-[clamp(2rem,3.6vw,3rem)] leading-[1.05]">{f.title}</h3>
              <p className="mt-5 max-w-md text-[16px] leading-relaxed text-ink/60">{f.body}</p>
              <Link href="/" className="mt-8 inline-flex items-center gap-1.5 text-[14px] link-underline">Try it in the demo <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} /></Link>
            </Reveal>
          </div>
        ))}
      </section>

      {/* Membership */}
      <section id="membership" className="mx-auto mt-40 max-w-6xl scroll-mt-28 px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="label">Membership</p>
          <h2 className="h-serif mt-5 text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.04]">One membership. No tiers to decode.</h2>
          <p className="mt-5 text-[16px] text-ink/60">The essentials are free for good. Intelligence unlocks the parts that think for you.</p>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-2">
          <Reveal className="glass p-8">
            <p className="label">Free</p>
            <p className="mt-4 font-serif text-[48px] leading-none">£0</p>
            <ul className="mt-8 space-y-3 text-[14px] text-ink/75">{['Digital wardrobe, unlimited pieces', 'Outfit builder and calendar', 'Budget tracker and saved list', 'What’s Hot feed and Discover', '5 Get Styled messages a day'].map((f) => <li key={f} className="flex gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-ink/35" strokeWidth={1.5} />{f}</li>)}</ul>
            <Link href="/" className="mt-10 inline-flex h-11 items-center rounded-full bg-white/70 px-6 text-[13.5px] shadow-[inset_0_0_0_1px_rgba(28,28,26,0.12)] hover:bg-white">Start free</Link>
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
          <h2 className="h-serif text-[clamp(2.6rem,6vw,5rem)] leading-[1]">Dress with intention.</h2>
          <Link href="/" className="mt-10 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-8 text-[14px] text-paper hover:bg-ink/85">Open DVYZE <ArrowRight className="h-4 w-4" strokeWidth={1.6} /></Link>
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

function FloatChip({ className, icon: Icon, text }: { className?: string; icon: typeof Heart; text: string }) {
  return (
    <div className={cx('glass absolute z-10 items-center gap-2 !rounded-full px-4 py-2.5 text-[12.5px] text-ink/75 [animation:drift1_18s_ease-in-out_infinite_alternate]', className)}>
      <Icon className="h-3.5 w-3.5 text-ink/50" strokeWidth={1.5} /> {text}
    </div>
  );
}

/** A static, faithful miniature of the logged-in dashboard. */
function DashboardPreview() {
  const nav = ['Home', 'My Wardrobe', 'Get Styled', 'What’s Hot', 'Discover', 'My Budget', 'Saved', 'Calendar'];
  return (
    <div className="glass overflow-hidden !rounded-[18px] p-2 shadow-[0_60px_120px_-60px_rgba(40,40,70,0.45)]">
      <div className="flex items-center gap-1.5 px-3 pb-2 pt-1"><span className="h-2.5 w-2.5 rounded-full bg-ink/10" /><span className="h-2.5 w-2.5 rounded-full bg-ink/10" /><span className="h-2.5 w-2.5 rounded-full bg-ink/10" /><span className="ml-3 rounded-full bg-white/60 px-3 py-0.5 text-[10.5px] text-ink/40">dvyze.app</span></div>
      <div className="grid overflow-hidden rounded-[12px] bg-[#F7F6F4]/80 md:grid-cols-[180px_1fr]">
        <aside className="hidden border-r border-ink/[0.06] p-5 md:block">
          <Wordmark sub className="text-[19px]" />
          <ul className="mt-8 space-y-1 text-[12px]">{nav.map((n, i) => <li key={n} className={cx('rounded-[6px] px-2.5 py-1.5', i === 0 ? 'bg-white text-ink shadow-[0_0_0_0.5px_rgba(28,28,26,0.08)]' : 'text-ink/45')}>{n}</li>)}</ul>
        </aside>
        <div className="p-5 sm:p-7">
          <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
            <SmartImage src={img.blackCoatPavement} alt="" className="aspect-[4/3] lg:aspect-auto lg:h-full" />
            <div className="text-left">
              <p className="label !text-[9.5px]">The Daily Edit · Saturday</p>
              <p className="h-serif mt-3 text-[30px] leading-[1.05] sm:text-[38px]">Good morning,<br /><em>Alex.</em></p>
              <p className="mt-3 text-[12.5px] leading-relaxed text-ink/60">9° and overcast in London. A coat day — your camel overcoat over the brushed wool crew.</p>
              <div className="mt-4 grid grid-cols-4 gap-2">{[img.brownCoat, img.knit, img.jeansHanger, img.chelsea].map((s, i) => <SmartImage key={i} src={s} alt="" className="aspect-[3/4] rounded-[6px]" />)}</div>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[['Weather', '9°', 'Coat weather'], ['Budget', '£131', 'left of £250'], ['Next occasion', '21', 'days · wedding'], ['Wardrobe', '16', 'pieces · 1 gap']].map(([l, v, s]) => (
              <div key={l} className="rounded-[10px] border border-white/80 bg-white/60 p-4 text-left">
                <p className="label !text-[9.5px]">{l}</p>
                <p className="mt-2 font-serif text-[28px] leading-none tabular-nums">{v}</p>
                <p className="mt-1.5 text-[11px] text-ink/45">{s}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-[1.3fr_1fr]">
            <div className="rounded-[10px] border border-white/80 bg-white/60 p-4 text-left">
              <p className="label !text-[9.5px]">Get Styled</p>
              <p className="mt-2.5 inline-block rounded-[8px] bg-ink/[0.05] px-3 py-1.5 text-[12px]">What should I wear to the wedding?</p>
              <p className="mt-2.5 text-[12px] leading-relaxed text-ink/65">Your Oxford shirt, charcoal pleated trousers and Chelsea boots — but a lounge suit would be stronger. You don’t own one yet.</p>
            </div>
            <div className="flex gap-3 rounded-[10px] border border-white/80 bg-white/60 p-3 text-left">
              <SmartImage src={img.suitJackets} alt="" className="aspect-[3/4] w-20 shrink-0 rounded-[6px]" />
              <div className="min-w-0">
                <p className="label !text-[9.5px]">Picked for you · 88%</p>
                <p className="mt-1.5 text-[12.5px] leading-snug">Single-breasted wool suit</p>
                <p className="mt-1 text-[11px] text-ink/45">Fills a wardrobe gap</p>
                <p className="mt-2 flex items-center gap-1 text-[11px] text-ink/60"><Bookmark className="h-3 w-3" strokeWidth={1.5} /> Saved</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
