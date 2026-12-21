'use client';
import Link from 'next/link';
import { foundingLine, useFounding, usePlusLinks } from '@/components/plus-offer';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import {
  ArrowRight, ArrowUp, ChevronDown, Cloud, CloudSun, Sparkles, TrendingUp, LayoutDashboard, Tag, Newspaper,
  Layers, Shirt, Plus, CalendarDays, Sun, CloudRain, Bell,
} from 'lucide-react';
import { img, prod } from '@/lib/images';
import { TREND_STORIES } from '@/lib/catalogue/trend-stories';
import { fetchWeather, type Weather } from '@/lib/integrations/weather';
import { SmartImage, cx } from './ui';
import { Wordmark } from './shell';

/* ════════════════════════════════════════════════════════════════
   Public homepage hero, recreated from the approved reference.
   Every card shows real DVYZE data: the researched trend feed,
   the catalogue, the demo wardrobe and live London weather.
   Trend momentum is qualitative (editorial stage), never invented %.
   ════════════════════════════════════════════════════════════════ */

const keyTrend = TREND_STORIES.find((s) => s.trend === 'Chocolate & brown')!;
const news = TREND_STORIES[0];
const STAGE_LABEL: Record<string, string> = { emerging: 'Emerging', established: 'Rising', viral: 'Viral', seasonal: 'Seasonal', declining: 'Cooling' };
const momentum = [
  { name: 'Knitwear', stage: 'established' },
  { name: 'Soft tailoring', stage: 'established' },
  { name: 'Outerwear', stage: 'seasonal' },
];
const whatsNext = TREND_STORIES.filter((s) => s.trend_stage === 'emerging').slice(0, 3);

function Glass({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx('rounded-[22px] border border-white/70 bg-white/45 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_30px_70px_-30px_rgba(30,32,40,0.45),0_0_0_0.5px_rgba(20,20,30,0.06)] backdrop-blur-2xl', className)}>
      {children}
    </div>
  );
}

/** Entrance (outer) → gentle float (middle) → static pose (inner). */
function Floating({ className, enter, delay, floatDelay = 0, pose, children }: { className?: string; enter: 'up' | 'left' | 'right' | 'scale'; delay: number; floatDelay?: number; pose?: string; children: ReactNode }) {
  return (
    <div className={cx('hero-enter', `hero-${enter}`, className)} style={{ animationDelay: `${delay}ms` }}>
      <div className="hero-float" style={{ animationDelay: `${floatDelay}ms` }}>
        <div style={{ transform: pose }}>{children}</div>
      </div>
    </div>
  );
}

function Pill({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-semibold', dark ? 'bg-ink text-white' : 'bg-white/90 text-ink shadow-[0_0_0_0.5px_rgba(20,20,30,0.08)]')}>{children}</span>;
}

export function LandingNav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="hero-enter hero-fade relative z-30 mx-auto flex h-24 max-w-[1320px] items-center justify-between px-6 sm:px-10" style={{ animationDelay: '0ms' }}>
      <Link href="/" aria-label="DVYZE by The Vision Club"><Wordmark sub className="text-[31px] sm:text-[34px]" /></Link>
      <nav className="hidden items-center gap-10 text-[16px] font-medium text-ink/85 lg:flex" aria-label="Main">
        <div className="relative" onMouseLeave={() => setOpen(false)}>
          <button onClick={() => setOpen((o) => !o)} onMouseEnter={() => setOpen(true)} className="inline-flex items-center gap-1 hover:text-ink" aria-expanded={open}>Inside DVYZE <ChevronDown className="h-4 w-4" strokeWidth={1.8} /></button>
          {open && (
            <div className="absolute left-1/2 top-full z-40 w-[340px] -translate-x-1/2 pt-3">
              <div className="grid gap-1 rounded-[18px] border border-white/80 bg-white/80 p-2 shadow-[0_30px_60px_-30px_rgba(30,32,40,0.45)] backdrop-blur-2xl">
                {INSIDE.map(([Icon, t, d, h]) => (
                  <a key={t} href={h} onClick={() => setOpen(false)} className="flex gap-3 rounded-[12px] p-3 hover:bg-white"><Icon className="mt-0.5 h-4 w-4 text-ink/60" strokeWidth={1.6} /><span><span className="block text-[14px] font-semibold">{t}</span><span className="block text-[12.5px] font-normal text-ink/55">{d}</span></span></a>
                ))}
              </div>
            </div>
          )}
        </div>
        <a href="#features" className="hover:text-ink">Features</a>
        <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="hover:text-ink">The Vision Club</a>
      </nav>
      <div className="flex items-center gap-3">
        <Link href="/login" className="hidden h-11 items-center rounded-[12px] border border-white/90 bg-white/60 px-5 text-[15px] font-medium shadow-[0_0_0_0.5px_rgba(20,20,30,0.08)] backdrop-blur hover:bg-white sm:inline-flex">Sign in</Link>
        <NavPlus />
      </div>
    </header>
  );
}

function HeroCTAs() {
  const founding = useFounding();
  const { plus } = usePlusLinks();
  return (
    <div>
      <Link href={plus} className="flex h-[58px] w-full items-center justify-center gap-2 rounded-[18px] bg-ink px-6 text-[16px] font-semibold text-white shadow-[0_24px_50px_-24px_rgba(20,22,30,0.8)] transition hover:bg-ink/85">Get DVYZE Plus · £3.99/mo <ArrowRight className="h-4 w-4" strokeWidth={2} /></Link>
      <Link href="/wheres-that-from" className="mt-3 flex h-[52px] w-full items-center justify-center rounded-[18px] border border-white/90 bg-white/70 px-6 text-[15px] font-semibold text-ink backdrop-blur hover:bg-white">Try it free</Link>
      <p className="mt-3 text-[13px] font-semibold text-ink/65">{founding?.open === false ? 'Founding spots have gone. Plus is £5.99 a month.' : foundingLine(founding)?.replace('Founding price: first 500 members only', 'First 500 members lock in £3.99 for life')}</p>
    </div>
  );
}

export function PromptBar() {
  const router = useRouter();
  const [q, setQ] = useState('');
  return (
    <form onSubmit={(e) => { e.preventDefault(); router.push(q.trim() ? `/styled?q=${encodeURIComponent(q.trim())}` : '/styled'); }}
      className="mx-auto flex h-[72px] w-full max-w-[660px] items-center gap-3 rounded-[24px] border border-white/90 bg-white/70 pl-6 pr-2.5 shadow-[0_1px_0_rgba(255,255,255,1)_inset,0_24px_60px_-30px_rgba(30,32,40,0.5),0_0_0_0.5px_rgba(20,20,30,0.06)] backdrop-blur-2xl">
      <Sparkles className="h-5 w-5 shrink-0 text-ink/70" strokeWidth={1.6} />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask DVYZE anything about fashion..." aria-label="Ask DVYZE anything about fashion" className="h-full min-w-0 flex-1 bg-transparent text-[17px] text-ink outline-none placeholder:text-ink/50" />
      <button type="submit" aria-label="Ask" className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[15px] bg-ink text-white transition hover:bg-ink/85"><ArrowRight className="h-5 w-5" strokeWidth={2} /></button>
    </form>
  );
}

function useLondonWeather() {
  const [w, setW] = useState<Weather | null>(null);
  useEffect(() => { fetchWeather(51.5072, -0.1276, 'London').then(setW).catch(() => {}); }, []);
  return w;
}
const layeredLine = (w: Weather | null) => {
  if (!w) return 'A layered look is recommended today.';
  const t = w.feels;
  return t < 6 ? 'A warm coat and a knit underneath today.' : t < 14 ? 'A layered look is recommended today.' : t < 19 ? 'Light layers you can take off today.' : 'Keep it light and breathable today.';
};

function NavPlus() {
  const { plus } = usePlusLinks();
  return <Link href={plus} className="inline-flex h-11 items-center gap-2 rounded-[12px] bg-ink px-5 text-[15px] font-medium text-white hover:bg-ink/85">Get DVYZE Plus <ArrowRight className="h-4 w-4" strokeWidth={2} /></Link>;
}

export const DISCORD_URL = 'https://discord.gg/Nhv77BUKth';
const INSIDE = [
  [Layers, 'Wardrobe intelligence', 'Know what you own and what you’re missing', '#feature-1'],
  [CalendarDays, 'Event-ready', 'Every occasion planned from your wardrobe', '#feature-2'],
  [Sparkles, 'Fashion AI', 'A stylist that knows your clothes', '#feature-3'],
  [TrendingUp, 'Trend radar', 'What’s moving, and if it’s for you', '#feature-4'],
  [Bell, 'Restock alerts', 'Your size, the second it’s back', '#feature-5'],
  [Tag, 'Budget', 'Look good without the overdraft', '#feature-6'],
] as const;

/** Official brand logos go in /public/brand/logos and are listed here. Until then the name is set in type. */
const BRAND_LOGOS: Record<string, string | undefined> = {
  // COS: '/brand/logos/cos.svg',
  // ARKET: '/brand/logos/arket.svg',
};

/* ─── Cards ─────────────────────────────────────────────────── */

const TRENDING = [
  { src: prod.indigoFlares, logo: '/brand/logos/cos.png', brand: 'COS', h: 'h-[13px]' },
  { src: prod.ecruFlares, logo: '/brand/logos/aime-leon-dore.png', brand: 'Aimé Leon Dore', h: 'h-[12px]' },
  { src: prod.greyFlares, logo: '/brand/logos/uniqlo.png', brand: 'UNIQLO', h: 'h-[22px]' },
];
function TrendingCard() {
  return (
    <Glass className="w-[330px] p-5">
      <p className="flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.04em] text-ink/70"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90"><TrendingUp className="h-4 w-4" strokeWidth={1.8} /></span>Trending</p>
      <div className="mt-3 flex items-start justify-between gap-3">
        <p className="text-[19px] font-bold leading-[1.2] tracking-[-0.02em]">Flared denim is gaining momentum.</p>
        <Pill><ArrowUp className="h-3 w-3" strokeWidth={2.4} />Rising</Pill>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {TRENDING.map((t) => (
          <div key={t.brand}>
            <SmartImage src={t.src} alt={`Flared jeans, ${t.brand}`} className="aspect-[4/5] !rounded-[12px] bg-white/80" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={t.logo} alt={t.brand} className={cx('mt-2.5 w-auto object-contain object-left', t.h)} />
          </div>
        ))}
      </div>
    </Glass>
  );
}

function WeatherCard() {
  const w = useLondonWeather();
  const Icon = !w ? Cloud : w.code <= 1 ? Sun : w.code <= 3 ? CloudSun : w.code >= 51 ? CloudRain : Cloud;
  return (
    <Glass className="w-[300px] p-5">
      <p className="flex items-center gap-2.5 text-[19px] font-bold tracking-[-0.02em]"><Icon className="h-6 w-6" strokeWidth={1.6} />London{w ? ` · ${Math.round(w.temp)}°C` : ''}</p>
      <p className="mt-2 text-[14px] leading-snug text-ink/60">{layeredLine(w)}</p>
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {[prod.denimJacket, prod.buckleCoat, prod.indigoFlares].map((src, i) => <SmartImage key={i} src={src} alt="" className="aspect-[4/5] !rounded-[12px] bg-white/80" />)}
      </div>
    </Glass>
  );
}

function WardrobeCard() {
  return (
    <Glass className="w-[230px] p-5">
      <p className="flex items-center gap-2 text-[14px] font-semibold"><Shirt className="h-4 w-4" strokeWidth={1.6} />Your Wardrobe</p>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <SmartImage src={prod.denimJacket} alt="" className="aspect-square !rounded-[12px]" />
        <SmartImage src={prod.trousersDetail} alt="" className="aspect-square !rounded-[12px]" />
        <Link href="/wardrobe?add=1" aria-label="Add to wardrobe" className="flex aspect-square items-center justify-center rounded-[12px] bg-white/70 text-ink/60 hover:bg-white"><Plus className="h-5 w-5" strokeWidth={1.4} /></Link>
      </div>
    </Glass>
  );
}

function WhatsNextCard() {
  return (
    <Glass className="w-[270px] p-5">
      <p className="flex items-center gap-2 text-[14px] font-semibold"><Sparkles className="h-4 w-4" strokeWidth={1.6} />What’s Next</p>
      <ul className="mt-3 space-y-2.5">
        {whatsNext.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-3 text-[13px]"><span className="text-ink/70">{s.trend}</span><span className="inline-flex items-center gap-1 font-semibold"><ArrowUp className="h-3 w-3" strokeWidth={2.4} />{STAGE_LABEL[s.trend_stage]}</span></li>
        ))}
      </ul>
    </Glass>
  );
}

function Sparkline() {
  return (
    <svg viewBox="0 0 300 90" className="h-[86px] w-full" aria-hidden="true">
      <defs>
        <linearGradient id="spark-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#1C1C1A" stopOpacity="0.12" /><stop offset="100%" stopColor="#1C1C1A" stopOpacity="0" /></linearGradient>
      </defs>
      <path d="M4 78 C 40 76, 60 70, 90 62 S 140 46, 170 50 S 220 30, 245 26 S 280 10, 296 6 L 296 90 L 4 90 Z" fill="url(#spark-fill)" />
      <path className="hero-draw" d="M4 78 C 40 76, 60 70, 90 62 S 140 46, 170 50 S 220 30, 245 26 S 280 10, 296 6" fill="none" stroke="#6E6F75" strokeWidth="2" strokeLinecap="round" />
      {[[90, 62], [170, 50], [245, 26], [296, 6]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.2" fill="#1C1C1A" />)}
    </svg>
  );
}

export function DashboardWindow() {
  const date = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const side = [[LayoutDashboard, 'Dashboard'], [TrendingUp, 'Trends'], [Tag, 'Recommendations'], [Newspaper, 'News'], [Layers, 'Brands'], [Shirt, 'Wardrobe']] as const;
  return (
    <div className="rounded-[30px] border border-white/70 bg-white/35 p-3 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_80px_120px_-50px_rgba(20,22,30,0.55),0_0_0_0.5px_rgba(20,20,30,0.08)] backdrop-blur-2xl">
      <div className="flex gap-2 px-4 pb-3 pt-2"><span className="h-3 w-3 rounded-full bg-[#FF5F57]" /><span className="h-3 w-3 rounded-full bg-[#FEBC2E]" /><span className="h-3 w-3 rounded-full bg-[#28C840]" /></div>
      <div className="grid gap-4 md:grid-cols-[180px_1fr]">
        <aside className="hidden px-3 md:block">
          <Wordmark className="ml-2 text-[24px]" />
          <ul className="mt-8 space-y-1.5">
            {side.map(([I, label], i) => (
              <li key={label} className={cx('flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-[14px]', i === 0 ? 'bg-white/90 font-semibold shadow-[0_0_0_0.5px_rgba(20,20,30,0.06)]' : 'text-ink/75')}><I className="h-[18px] w-[18px]" strokeWidth={1.5} />{label}</li>
            ))}
          </ul>
        </aside>
        <div className="min-w-0 px-2 pb-3 md:px-1 md:pr-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[24px] font-bold tracking-[-0.025em] sm:text-[27px]">Good morning, Alex.</p>
              <p className="mt-0.5 text-[15px] text-ink/60">Here’s your fashion intelligence for today.</p>
            </div>
            <span className="hidden items-center gap-2 rounded-[12px] bg-white/80 px-3.5 py-2 text-[14px] font-medium sm:inline-flex"><CalendarDays className="h-4 w-4" strokeWidth={1.6} />{date}</span>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_1fr]">
            <div className="relative overflow-hidden rounded-[20px] border border-white/80 bg-white/70 p-5">
              <p className="text-[14px] font-semibold">This Week’s Key Trend</p>
              <div className="relative z-10 mt-2 flex items-center gap-2.5"><p className="text-[28px] font-bold tracking-[-0.03em]">Brown</p><Pill><ArrowUp className="h-3 w-3" strokeWidth={2.4} />{STAGE_LABEL[keyTrend.trend_stage]}</Pill></div>
              <p className="relative z-10 mt-1 max-w-[210px] text-[14px] leading-snug text-ink/60">Burgundy loafers, chocolate suede, espresso leather.</p>
              <Link href="/hot" className="relative z-10 mt-4 inline-flex h-10 items-center gap-2 rounded-[11px] bg-ink px-4 text-[13.5px] font-semibold text-white">Explore the trend <ArrowRight className="h-4 w-4" strokeWidth={2} /></Link>
              <SmartImage src={prod.loafers} alt="" className="absolute -right-2 bottom-0 top-3 w-[44%] !rounded-[16px]" />
            </div>
            <div className="rounded-[20px] border border-white/80 bg-white/70 p-5">
              <p className="text-[14px] font-semibold">Trend Momentum</p>
              <Sparkline />
              <ul className="divide-y divide-ink/[0.07] text-[13px]">
                {momentum.map((m) => <li key={m.name} className="flex justify-between py-1.5"><span>{m.name}</span><span className="inline-flex items-center gap-1 font-medium"><ArrowUp className="h-3 w-3" strokeWidth={2.4} />{STAGE_LABEL[m.stage]}</span></li>)}
              </ul>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_1fr]">
            <div className="rounded-[20px] border border-white/80 bg-white/70 p-5">
              <p className="text-[14px] font-semibold">Fashion News</p>
              <a href={news.source_url} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center gap-4">
                <SmartImage src={prod.buckleCoat} alt="" className="h-[92px] w-[130px] shrink-0 !rounded-[12px]" />
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-[12px] text-ink/55"><span className="h-1.5 w-1.5 rounded-full bg-ink/40" />{news.kind}</span>
                  <span className="mt-1 line-clamp-2 block text-[15px] font-bold leading-snug tracking-[-0.01em]">{news.headline}</span>
                  <span className="mt-1 line-clamp-2 block text-[12.5px] leading-snug text-ink/55">What this means for your wardrobe, and the next wave of knitwear.</span>
                </span>
                <span className="ml-auto hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white sm:flex"><ArrowRight className="h-4 w-4" strokeWidth={1.8} /></span>
              </a>
            </div>
            <div className="rounded-[20px] border border-white/80 bg-white/70 p-5">
              <p className="text-[14px] font-semibold">Your Recommendations</p>
              <div className="mt-3 flex items-center gap-2.5">
                {[prod.sunglasses, prod.loafers, prod.trousersLook, prod.ecruFlares].map((src) => <SmartImage key={src} src={src} alt="" className="aspect-[4/5] flex-1 !rounded-[12px]" />)}
                <ArrowRight className="h-4 w-4 shrink-0 text-ink/60" strokeWidth={1.8} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Hero ─────────────────────────────────────────────────── */

export function LandingHero() {
  return (
    <section className="relative isolate overflow-hidden pb-24">
      <div className="hero-bg" aria-hidden="true"><i className="s1" /><i className="s2" /><i className="s3" /><i className="s4" /><i className="s5" /></div>
      <LandingNav />

      <div className="relative z-20 mx-auto max-w-[1320px] px-6 pt-6 text-center sm:px-10 sm:pt-10">
        <p className="hero-enter hero-up text-[13px] font-semibold uppercase tracking-[0.26em] text-ink/85 sm:text-[15px]" style={{ animationDelay: '120ms' }}>Your fashion dashboard</p>
        <h1 className="hero-enter hero-up mx-auto mt-6 max-w-[760px] text-[clamp(2.5rem,4.4vw,4rem)] font-bold leading-[1.02] tracking-[-0.045em]" style={{ animationDelay: '220ms' }}>
          <span className="block">Find a fit.</span>
          <span className="block text-[#4D4E54]">Plan a fit.</span>
          <span className="block text-[#4D4E54]">Style a fit.</span>
        </h1>
        <p className="hero-enter hero-up mx-auto mt-7 max-w-[620px] text-[17px] leading-[1.55] text-ink/80 sm:text-[19px]" style={{ animationDelay: '340ms' }}>
          DVYZE is your fashion pal. Drop any fit to find every piece, plan what you’re wearing for what’s coming up, and style what you already own.
        </p>
        <div className="hero-enter hero-scale mx-auto mt-9 max-w-[440px]" style={{ animationDelay: '460ms' }}><HeroCTAs /></div>
      </div>

      {/* Floating cards - desktop */}
      <Floating className="absolute left-[1.5%] top-[188px] z-10 hidden xl:block 2xl:left-[4.5%]" enter="left" delay={620} floatDelay={0} pose="perspective(1200px) rotateY(14deg) rotateZ(3deg)"><div className="hero-card-scale origin-top-left"><TrendingCard /></div></Floating>
      <Floating className="absolute right-[1.5%] top-[160px] z-10 hidden xl:block 2xl:right-[4.5%]" enter="right" delay={720} floatDelay={1400} pose="perspective(1200px) rotateY(-14deg) rotateZ(3deg)"><div className="hero-card-scale origin-top-right"><WeatherCard /></div></Floating>

      {/* Dashboard + lower cards */}
      <div className="relative z-10 mx-auto mt-14 max-w-[1320px] px-4 sm:mt-16 sm:px-10">
        <Floating className="absolute -left-[40px] top-[130px] z-[1] hidden xl:block" enter="left" delay={1000} floatDelay={600} pose="perspective(1000px) rotateY(22deg) rotateZ(8deg)"><WardrobeCard /></Floating>
        <Floating className="absolute -right-[70px] top-[120px] z-[1] hidden xl:block" enter="right" delay={1080} floatDelay={2000} pose="perspective(1000px) rotateY(-22deg) rotateZ(-8deg)"><WhatsNextCard /></Floating>
        <div className="hero-enter hero-dash relative z-20 mx-auto max-w-[1000px] [isolation:isolate]" style={{ animationDelay: '820ms' }}>
          <div className="lg:[transform:perspective(2200px)_rotateX(12deg)]" style={{ transformOrigin: '50% 0%' }}>
            <DashboardWindow />
          </div>
        </div>
      </div>
      <p className="relative z-10 mt-6 text-center text-[11.5px] text-white/70">Preview using DVYZE demo data and the live What’s Hot feed.</p>
    </section>
  );
}
