'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  ArrowRight, ArrowUp, Bell, BellRing, CalendarDays, Check, CircleDashed, Compass, Layers, MessageCircle,
  PoundSterling, Search, Shirt, Sparkles, Sunrise, TrendingUp, Wallet, X,
} from 'lucide-react';
import { img, prod } from '@/lib/images';
import { SmartImage, cx } from './ui';
import { Reveal } from './motion';

/* ════════════════════════════════════════════════════════════════
   Landing features, ranked by what makes DVYZE genuinely useful.
   Each feature gets a working-looking slice of the real product.
   All figures are labelled demo data from the DVYZE demo wardrobe.
   ════════════════════════════════════════════════════════════════ */

function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('rounded-[24px] border border-white/80 bg-white/55 p-5 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_40px_90px_-50px_rgba(30,32,40,0.5),0_0_0_0.5px_rgba(20,20,30,0.06)] backdrop-blur-2xl sm:p-6', className)}>{children}</div>;
}
function Tile({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('rounded-[16px] border border-white/80 bg-white/75 p-4', className)}>{children}</div>;
}
function Tag({ children, tone = 'light' }: { children: ReactNode; tone?: 'light' | 'dark' | 'good' | 'warn' }) {
  return <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-semibold', tone === 'light' && 'bg-white text-ink shadow-[0_0_0_0.5px_rgba(20,20,30,0.08)]', tone === 'dark' && 'bg-ink text-white', tone === 'good' && 'bg-[#E4EBDD] text-[#3D5530]', tone === 'warn' && 'bg-[#F2E8D6] text-[#7A5A21]')}>{children}</span>;
}

/* ─── 1. Wardrobe gap finder ──────────────────────────────────── */
function GapFinderPanel() {
  const owned = [prod.denimJacket, prod.buckleCoat, prod.trousersDetail, prod.indigoFlares, prod.loafers, prod.sunglasses, img.whiteShirt, img.whiteSneaker];
  return (
    <Panel>
      <div className="flex items-center justify-between"><p className="flex items-center gap-2 text-[14px] font-semibold"><Shirt className="h-4 w-4" strokeWidth={1.6} />Your wardrobe</p><span className="text-[12px] text-ink/50">16 pieces · £2,944 invested</span></div>
      <div className="mt-4 grid grid-cols-4 gap-2">{owned.map((s, i) => <SmartImage key={i} src={s} alt="" className="aspect-square !rounded-[12px]" />)}</div>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1.4fr_1fr]">
        <Tile>
          <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-ink/50">Gaps worth filling</p>
          <ul className="mt-3 space-y-2.5 text-[13.5px]">
            <li className="flex items-center justify-between gap-2"><span className="flex items-center gap-2"><CircleDashed className="h-4 w-4 text-[#7A5A21]" strokeWidth={1.8} />Navy or charcoal suit</span><Tag tone="warn">Needed in 21 days</Tag></li>
            <li className="flex items-center justify-between gap-2"><span className="flex items-center gap-2"><CircleDashed className="h-4 w-4 text-ink/40" strokeWidth={1.8} />Summer shorts</span><Tag>Before Lisbon</Tag></li>
            <li className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 text-ink/50"><Check className="h-4 w-4" strokeWidth={2} />White trainers</span><span className="text-[12px] text-ink/40">Covered</span></li>
          </ul>
        </Tile>
        <Tile className="flex flex-col">
          <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-ink/50">You don’t need</p>
          <p className="mt-2 text-[14px] font-semibold leading-snug">Another navy jumper</p>
          <p className="mt-1 text-[12.5px] text-ink/55">You own 3 already.</p>
          <p className="mt-auto pt-3 text-[12px] text-ink/50">Best value: <span className="font-semibold text-ink">trainers, £1.88 / wear</span></p>
        </Tile>
      </div>
    </Panel>
  );
}

/* ─── 2. Event-ready planner ───────────────────────────────────── */
function EventPanel() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return (
    <Panel>
      <div className="flex items-center justify-between"><p className="flex items-center gap-2 text-[14px] font-semibold"><CalendarDays className="h-4 w-4" strokeWidth={1.6} />This week</p><span className="text-[12px] text-ink/50">3 events</span></div>
      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
        {days.map((d, i) => (
          <div key={d} className={cx('rounded-[12px] py-2.5', i === 5 ? 'bg-ink text-white' : 'bg-white/70')}>
            <p className={cx('text-[10.5px] uppercase tracking-[0.08em]', i === 5 ? 'text-white/60' : 'text-ink/45')}>{d}</p>
            <p className="mt-0.5 text-[15px] font-bold">{14 + i}</p>
            <span className={cx('mx-auto mt-1 block h-1.5 w-1.5 rounded-full', [1, 4, 5].includes(i) ? (i === 5 ? 'bg-white' : 'bg-ink') : 'bg-transparent')} />
          </div>
        ))}
      </div>
      <Tile className="mt-4">
        <div className="flex items-start justify-between gap-3">
          <div><p className="text-[15px] font-bold">Tom & Ella’s wedding</p><p className="text-[12.5px] text-ink/55">Saturday · Somerset · Lounge suits</p></div>
          <Tag tone="dark">5 days</Tag>
        </div>
        <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.1em] text-ink/50">From your wardrobe</p>
        <div className="mt-2 grid grid-cols-4 gap-2">{[prod.trousersLook, prod.buckleCoat, prod.loafers, prod.sunglasses].map((s, i) => <SmartImage key={i} src={s} alt="" className="aspect-[4/5] !rounded-[10px]" />)}</div>
        <div className="mt-3 flex items-center justify-between gap-3 rounded-[12px] bg-[#F2E8D6]/70 px-3.5 py-2.5">
          <p className="text-[13px] text-[#5E4519]"><span className="font-semibold">Missing:</span> a tailored suit. Three picks within budget.</p>
          <span className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-semibold text-[#5E4519]">See picks <ArrowRight className="h-3.5 w-3.5" /></span>
        </div>
      </Tile>
    </Panel>
  );
}

/* ─── 3. Fashion AI ─────────────────────────────────────────────── */
function StylistPanel() {
  return (
    <Panel>
      <p className="flex items-center gap-2 text-[14px] font-semibold"><Sparkles className="h-4 w-4" strokeWidth={1.6} />Fashion AI</p>
      <div className="mt-4 flex justify-end"><p className="max-w-[80%] rounded-[16px] rounded-br-[4px] bg-ink px-4 py-2.5 text-[13.5px] text-white">First date Friday, rooftop bar. What do I wear?</p></div>
      <div className="mt-3 max-w-[92%] rounded-[16px] rounded-bl-[4px] bg-white/80 px-4 py-3 text-[13.5px] leading-relaxed text-ink/80">
        It’ll be 11° up there. Your buckle-collar coat over the black tailored trousers, burgundy loafers and the metal shades till the sun’s down. Sharp without trying, and you’ve only worn that coat twice.
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2">{[prod.buckleCoat, prod.trousersDetail, prod.loafers, prod.sunglasses].map((s, i) => <SmartImage key={i} src={s} alt="" className="aspect-[4/5] !rounded-[10px]" />)}</div>
      <div className="mt-3 flex flex-wrap gap-2"><Tag>All from your wardrobe</Tag><Tag>Weather-aware</Tag><Tag><Check className="h-3 w-3" strokeWidth={2.4} />Saved to Friday</Tag></div>
      <div className="mt-4 flex items-center gap-2 rounded-full border border-white/80 bg-white/80 py-2 pl-4 pr-2"><span className="flex-1 text-[13px] text-ink/45">What goes with the flared denim?</span><span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-white"><ArrowUp className="h-4 w-4" strokeWidth={2} /></span></div>
    </Panel>
  );
}

/* ─── 4. Trend radar ───────────────────────────────────────────── */
function TrendPanel() {
  return (
    <Panel>
      <div className="flex items-center justify-between"><p className="flex items-center gap-2 text-[14px] font-semibold"><TrendingUp className="h-4 w-4" strokeWidth={1.6} />Trend radar</p><span className="text-[12px] text-ink/50">Updated hourly</span></div>
      <Tile className="mt-4 grid grid-cols-[110px_1fr] gap-4">
        <SmartImage src={prod.indigoFlares} alt="" className="aspect-[4/5] !rounded-[12px]" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2"><Tag tone="dark"><ArrowUp className="h-3 w-3" strokeWidth={2.4} />Rising</Tag><span className="text-[11.5px] text-ink/45">New drop</span></div>
          <p className="mt-2 text-[16px] font-bold leading-snug">Flared denim is back</p>
          <p className="mt-1 text-[12.5px] leading-snug text-ink/55">Raw hems, a kick at the ankle, worn with loafers.</p>
          <div className="mt-3 flex items-center gap-1.5">{['#2E4560', '#E6DCCB', '#8B8D91'].map((c) => <span key={c} className="h-5 w-5 rounded-full border-2 border-white shadow-[0_0_0_0.5px_rgba(20,20,30,0.2)]" style={{ background: c }} />)}<span className="ml-1 text-[11.5px] text-ink/50">Indigo · ecru · grey</span></div>
        </div>
      </Tile>
      <ul className="mt-3 divide-y divide-ink/[0.07] rounded-[16px] border border-white/80 bg-white/75 px-4 text-[13px]">
        {[['Burgundy loafers', 'Established', 'Works with 9 of your pieces'], ['Half-zip knits', 'Rising', 'You don’t own one yet'], ['Shirtless suiting', 'Cooling', 'Skip it']].map(([t, s, n]) => (
          <li key={t} className="flex items-center justify-between gap-3 py-2.5"><span><span className="font-semibold">{t}</span><span className="block text-[11.5px] text-ink/45">{n}</span></span><span className="text-[12px] font-semibold text-ink/70">{s}</span></li>
        ))}
      </ul>
    </Panel>
  );
}

/* ─── 5. Restock alerts ─────────────────────────────────────────── */
function AlertsPanel() {
  return (
    <Panel>
      <p className="flex items-center gap-2 text-[14px] font-semibold"><Bell className="h-4 w-4" strokeWidth={1.6} />Watching</p>
      <div className="mt-4 flex items-center gap-2 rounded-[14px] border border-white/80 bg-white/80 px-3.5 py-2.5 text-[12.5px] text-ink/50"><Search className="h-4 w-4" strokeWidth={1.6} /><span className="truncate">zara.com/uk/en/…/denim-clip-jacket</span></div>
      <Tile className="mt-3 flex gap-4">
        <SmartImage src={prod.denimJacket} alt="" className="aspect-[4/5] w-24 shrink-0 !rounded-[12px]" />
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-bold leading-snug">Denim clip-fastening jacket</p>
          <p className="mt-0.5 text-[12.5px] text-ink/55">Sold out in M</p>
          <div className="mt-3 flex flex-wrap gap-1.5">{['S', 'M', 'L', 'XL'].map((s) => <span key={s} className={cx('flex h-7 w-9 items-center justify-center rounded-[8px] text-[12px] font-semibold', s === 'M' ? 'bg-ink text-white' : 'bg-white text-ink/35 line-through')}>{s}</span>)}</div>
          <p className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-semibold"><BellRing className="h-3.5 w-3.5" strokeWidth={1.8} />Notify me in M</p>
        </div>
      </Tile>
      <div className="mt-3 flex items-center gap-3 rounded-[16px] bg-ink px-4 py-3 text-white shadow-[0_20px_40px_-20px_rgba(20,20,30,0.6)]">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15"><BellRing className="h-4 w-4" strokeWidth={1.8} /></span>
        <div className="min-w-0"><p className="text-[13px] font-semibold">Back in stock in your size</p><p className="truncate text-[11.5px] text-white/60">Denim clip-fastening jacket · M · just now</p></div>
      </div>
    </Panel>
  );
}

/* ─── 6. Budget ─────────────────────────────────────────────────── */
function BudgetPanel() {
  return (
    <Panel>
      <div className="flex items-center justify-between"><p className="flex items-center gap-2 text-[14px] font-semibold"><Wallet className="h-4 w-4" strokeWidth={1.6} />November</p><span className="text-[12px] text-ink/50">£250 budget</span></div>
      <div className="mt-4 flex items-end justify-between gap-4">
        <div><p className="text-[44px] font-bold leading-none tracking-[-0.04em]">£131</p><p className="mt-1.5 text-[13px] text-ink/55">left this month</p></div>
        <div className="text-right text-[12.5px] text-ink/55"><p><span className="font-semibold text-ink">£119</span> spent</p><p><span className="font-semibold text-ink">£180</span> saved for the suit</p></div>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-ink/[0.07]"><div className="h-full w-[48%] rounded-full bg-ink" /></div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-[12px]">
        {[['Knitwear', '£79'], ['Accessories', '£40'], ['Planned', '£450']].map(([k, v]) => <div key={k} className="rounded-[12px] bg-white/75 px-3 py-2.5"><p className="text-ink/50">{k}</p><p className="mt-0.5 text-[14px] font-bold">{v}</p></div>)}
      </div>
      <Tile className="mt-3">
        <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-ink/50">Should I buy it?</p>
        <div className="mt-2 flex items-center justify-between gap-3"><p className="text-[14px] font-semibold">White leather trainers · £180</p><Tag tone="warn">WAIT</Tag></div>
        <p className="mt-1.5 text-[12.5px] leading-snug text-ink/55">You already own a pair, and it would leave £0 for the suit you need in 3 weeks.</p>
      </Tile>
    </Panel>
  );
}

/* ─── Ranked list ───────────────────────────────────────────────── */
const RANKED = [
  {
    icon: Layers, kicker: 'Wardrobe intelligence', title: 'It knows what you own, and what you’re missing.',
    body: 'Add your clothes once by photo, product link or a few taps. DVYZE maps your whole wardrobe and tells you exactly where the gaps are, what you’ve got too much of and which pieces actually earn their keep.',
    points: ['Finds the gaps: the suit you need, the shorts you don’t have before your holiday', 'Stops repeat buys: “you already own three navy jumpers”', 'Cost per wear on everything, so you know what’s worth it', 'Spots the pieces you never wear and builds looks around them'],
    panel: <GapFinderPanel />,
  },
  {
    icon: CalendarDays, kicker: 'Event-ready', title: 'Got something coming up? You’re already sorted.',
    body: 'Drop your week into the calendar: weddings, dates, birthdays, a trip. DVYZE goes through your wardrobe, builds the outfit and flags anything you’re missing in time to sort it, with picks that fit your budget.',
    points: ['Outfits planned for every event, from clothes you own', 'Early warnings: “wedding in 3 weeks, no suit saved”', 'Packing lists for trips', 'Log what you wore and never repeat a look by accident'],
    panel: <EventPanel />,
  },
  {
    icon: Sparkles, kicker: 'Fashion AI', title: 'A stylist in your pocket that actually knows your clothes.',
    body: 'Ask anything: what to wear today, how to style those trousers, what goes with your new jacket. Every answer is built from your wardrobe, the weather where you are and your taste, with the reasons it works.',
    points: ['Only uses what you own, unless you ask for shopping ideas', 'Knows the weather, the occasion and your budget', 'Save any look straight to your calendar', 'Gets sharper the more you use it'],
    panel: <StylistPanel />,
  },
  {
    icon: TrendingUp, kicker: 'Trend intelligence', title: 'Know what’s moving, and what to add.',
    body: 'The drops, the silhouettes, the colourways everyone’s suddenly on, plus the fashion news worth knowing. Every trend is checked against your wardrobe, then DVYZE picks the pieces that would actually add to it.',
    points: ['New drops and colourways from the brands you follow', 'Rising, established or cooling, so you don’t buy into a fad', 'Trend pieces picked to fill your gaps, ranked for you, never for commission', 'Fashion news in plain English, source linked on every story'],
    panel: <TrendPanel />,
  },
  {
    icon: BellRing, kicker: 'Restock & price alerts', title: 'Sold out? Not for long.',
    body: 'Found the perfect jacket but your size is gone? Paste the link. DVYZE watches it and tells you the moment it’s back in your size, or when the price drops to what you want to pay.',
    points: ['Back-in-stock alerts for your size', 'Price-drop alerts with your target price', 'Everything you’re watching, in one shortlist'],
    panel: <AlertsPanel />,
  },
  {
    icon: PoundSterling, kicker: 'Budget', title: 'Look good without the overdraft.',
    body: 'Set what you want to spend each month and DVYZE keeps you honest: what’s gone, what’s left and where your next pound should go. Thinking about something? Ask, and it tells you buy, wait or skip, and why.',
    points: ['Monthly spend, what’s left and where it went', 'Savings goals for the big pieces', 'Buy / Wait / Skip, based on your wardrobe and budget'],
    panel: <BudgetPanel />,
  },
];

const MORE = [
  { icon: Compass, title: 'Discover new brands', body: 'From COS and ARKET to the labels you haven’t found yet, all scored against your taste.' },
  { icon: Sunrise, title: 'Daily briefing', body: 'Weather, today’s look and the three stories worth knowing, every morning.' },
  { icon: MessageCircle, title: 'Learns your taste', body: 'Like, save or skip and every recommendation gets sharper.' },
  { icon: X, title: 'No noise', body: 'Sponsored items are always labelled, and nothing is made up.' },
];

export function LandingFeatures() {
  return (
    <section id="features" className="mx-auto mt-36 max-w-6xl scroll-mt-28 px-5 sm:px-8">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-[13px] font-semibold uppercase tracking-[0.22em] text-ink/60">Inside DVYZE</p>
        <h2 className="mt-5 text-[clamp(2.2rem,4.6vw,3.8rem)] font-bold leading-[1.02] tracking-[-0.04em]">Everything your wardrobe’s been missing.</h2>
        <p className="mt-5 text-[17px] leading-relaxed text-ink/60">Six things that make getting dressed, and shopping, so much easier.</p>
      </Reveal>

      <div className="mt-24 space-y-36">
        {RANKED.map((f, i) => (
          <div key={f.kicker} id={`feature-${i + 1}`} className="grid scroll-mt-32 items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <Reveal from={i % 2 ? 'right' : 'left'} className={cx(i % 2 && 'lg:order-2')}>
              <div className="flex items-center gap-3">
                <span className="text-[13px] font-bold tabular-nums text-ink/30">0{i + 1}</span>
                <span className="h-px w-8 bg-ink/20" />
                <p className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.16em] text-ink/65"><f.icon className="h-4 w-4" strokeWidth={1.6} />{f.kicker}</p>
              </div>
              <h3 className="mt-6 text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.04] tracking-[-0.035em]">{f.title}</h3>
              <p className="mt-5 text-[17px] leading-relaxed text-ink/65">{f.body}</p>
              <ul className="mt-7 space-y-3">
                {f.points.map((p) => (
                  <li key={p} className="flex gap-3 text-[15px] leading-snug text-ink/80"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink text-white"><Check className="h-3 w-3" strokeWidth={2.6} /></span>{p}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal from={i % 2 ? 'left' : 'right'} delay={140} className={cx('relative', i % 2 && 'lg:order-1')}>
              <div className="pointer-events-none absolute -inset-10 -z-10 rounded-[60px] bg-[radial-gradient(closest-side,rgba(255,255,255,0.9),rgba(255,255,255,0))]" />
              <div className="hero-float" style={{ animationDelay: `${i * 700}ms` }}>{f.panel}</div>
            </Reveal>
          </div>
        ))}
      </div>

      <div className="mt-36 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {MORE.map((m, i) => (
          <Reveal key={m.title} from="scale" delay={i * 90} className="glass hover-lift p-6">
            <m.icon className="h-5 w-5" strokeWidth={1.5} />
            <h4 className="mt-6 text-[17px] font-bold tracking-[-0.02em]">{m.title}</h4>
            <p className="mt-2 text-[14px] leading-relaxed text-ink/60">{m.body}</p>
          </Reveal>
        ))}
      </div>
      <p className="mt-6 text-center text-[11.5px] text-ink/40">Shown with demo data. Stock and price alerts run on connected retailer feeds.</p>
      <div className="mt-12 text-center">
        <Link href="/dashboard" className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-7 text-[14px] text-white hover:bg-ink/85">Try it free <ArrowRight className="h-4 w-4" strokeWidth={1.8} /></Link>
      </div>
    </section>
  );
}
