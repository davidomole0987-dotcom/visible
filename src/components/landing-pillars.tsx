/* eslint-disable @next/next/no-img-element */
'use client';
import Link from 'next/link';
import { ArrowRight, Bell, CalendarDays, CloudDrizzle, ScanSearch, Sparkles } from 'lucide-react';
import { Reveal, useInView } from '@/components/motion';
import { cx } from '@/components/ui';

// "One dashboard. Every fit, sorted." The three pillars as big, annotated showcase cards
// that slide in as you scroll, with the connector lines drawing themselves.

const P = '/brand/products/';

function CardHead({ icon: Icon, kicker, title, body, dark }: { icon: typeof ScanSearch; kicker: string; title: string; body: string; dark?: boolean }) {
  return (
    <div className="relative z-10">
      <span className={cx('inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.16em]', dark ? 'bg-white/10 text-white/75' : 'bg-white/80 text-ink/65 shadow-[0_0_0_0.5px_rgba(20,20,30,0.08)]')}>
        <Icon className="h-3.5 w-3.5" strokeWidth={2} />{kicker}
      </span>
      <h3 className="mt-4 text-[30px] font-bold leading-[1.02] tracking-[-0.04em] sm:text-[34px]">{title}</h3>
      <p className={cx('mt-3 max-w-[340px] text-[15px] leading-relaxed', dark ? 'text-white/60' : 'text-ink/60')}>{body}</p>
    </div>
  );
}

/** A fit photo with dotted connectors drawing out to each piece. */
function FindVisual() {
  const [ref, on] = useInView<HTMLDivElement>();
  const pieces = [
    { name: 'White knit tee', sub: 'Shops + cheaper versions', px: 118, py: 62, ly: 46 },
    { name: 'Leather belt', sub: 'Shops + cheaper versions', px: 112, py: 92, ly: 112 },
    { name: 'Ecru flared jeans', sub: 'Shops + cheaper versions', px: 92, py: 240, ly: 226 },
    { name: 'Chunky boots', sub: 'Shops + cheaper versions', px: 74, py: 386, ly: 350 },
  ];
  return (
    <div ref={ref} className="relative mx-auto mt-8 aspect-[380/420] w-full max-w-[420px]">
      <img src={`${P}ecru-flares-look.jpg`} alt="A fit: white tee, ecru flared jeans and black boots" className="absolute left-0 top-[2.4%] h-[95%] w-[52.6%] rounded-[22px] object-cover shadow-[0_30px_60px_-30px_rgba(20,22,30,0.65)]" />
      <svg viewBox="0 0 380 420" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        {pieces.map((p, i) => (
          <g key={p.name}>
            <path d={`M${p.px} ${p.py} C ${p.px + 70} ${p.py}, 190 ${p.ly + 18}, 226 ${p.ly + 18}`} fill="none" stroke="#141416" strokeWidth="1.6" strokeDasharray="3 5" strokeLinecap="round"
              style={{ clipPath: on ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)', transition: `clip-path 900ms cubic-bezier(.2,.7,.2,1) ${300 + i * 180}ms` }} />
            <circle cx={p.px} cy={p.py} r="6" fill="#fff" stroke="#141416" strokeWidth="2.4" style={{ opacity: on ? 1 : 0, transition: `opacity 400ms ${200 + i * 180}ms` }} />
          </g>
        ))}
      </svg>
      {pieces.map((p, i) => (
        <div key={p.name} className="absolute right-0 w-[40%] rounded-[14px] border border-white/95 bg-white/85 px-3 py-2 shadow-[0_14px_30px_-18px_rgba(20,22,30,0.55)] backdrop-blur"
          style={{ top: `${(p.ly / 420) * 100}%`, opacity: on ? 1 : 0, transform: on ? 'none' : 'translateX(16px)', transition: `opacity 600ms ${600 + i * 180}ms, transform 700ms cubic-bezier(.2,.7,.2,1) ${600 + i * 180}ms` }}>
          <p className="truncate text-[12.5px] font-bold leading-tight">{p.name}</p>
          <p className="mt-0.5 truncate text-[11px] text-ink/55">{p.sub}</p>
        </div>
      ))}
    </div>
  );
}

function PlanVisual() {
  const [ref, on] = useInView<HTMLDivElement>();
  const fit = [['denim-clip-jacket.jpg', 'Denim jacket'], ['ecru-flares-look.jpg', 'Ecru flares'], ['burgundy-loafers.jpg', 'Burgundy loafers']];
  return (
    <div ref={ref} className="relative mt-8">
      <div className="rounded-[22px] border border-white/12 bg-white/[0.07] p-5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] backdrop-blur">
        <div className="flex items-baseline justify-between gap-3"><p className="text-[19px] font-bold tracking-[-0.02em]">Birthday dinner</p><p className="shrink-0 text-[13px] font-semibold text-white/55">Sat · 7pm</p></div>
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[12px] font-semibold text-white/75"><CloudDrizzle className="h-3.5 w-3.5" />6°C, drizzle. Layer up.</p>
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {fit.map(([f, n], i) => (
            <div key={f} style={{ opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(14px) scale(.96)', transition: `opacity 600ms ${250 + i * 150}ms, transform 700ms cubic-bezier(.2,.7,.2,1) ${250 + i * 150}ms` }}>
              <img src={`${P}${f}`} alt={n} className="aspect-[3/4] w-full rounded-[14px] object-cover" />
              <p className="mt-1.5 truncate text-[11.5px] font-semibold text-white/70">{n}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="relative z-10 -mt-3 ml-auto flex w-[92%] items-center gap-3 rounded-[18px] bg-white p-3.5 text-ink shadow-[0_24px_50px_-20px_rgba(0,0,0,0.7)]"
        style={{ opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(18px)', transition: 'opacity 600ms 900ms, transform 800ms cubic-bezier(.2,.7,.2,1) 900ms' }}>
        <img src="/brand/dvyze-mark.png" alt="" className="h-10 w-10 shrink-0 rounded-[11px]" />
        <div className="min-w-0"><p className="flex items-center gap-1.5 text-[13px] font-bold"><Bell className="h-3.5 w-3.5" />DVYZE · Friday</p><p className="truncate text-[12.5px] text-ink/60">Your fit for tomorrow is ready. Want a backup?</p></div>
      </div>
    </div>
  );
}

function StyleVisual() {
  const [ref, on] = useInView<HTMLDivElement>();
  const show = (i: number) => ({ opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(12px)', transition: `opacity 500ms ${200 + i * 260}ms, transform 600ms cubic-bezier(.2,.7,.2,1) ${200 + i * 260}ms` });
  const ward = [['buckle-collar-coat.jpg', 'Wool coat'], ['black-trousers-look.jpg', 'Black trousers'], ['burgundy-loafers.jpg', 'Loafers']];
  return (
    <div ref={ref} className="relative mt-8 space-y-3">
      <div className="flex justify-end" style={show(0)}><p className="rounded-[20px] rounded-br-[6px] bg-ink px-4 py-3 text-[14px] font-medium text-white shadow-[0_16px_30px_-18px_rgba(20,22,30,0.8)]">What goes with a trench coat?</p></div>
      <div className="flex gap-2.5" style={show(1)}>
        <img src="/brand/dvyze-mark.png" alt="" className="h-8 w-8 shrink-0 rounded-[10px]" />
        <p className="rounded-[20px] rounded-tl-[6px] border border-white bg-white/90 px-4 py-3 text-[14px] leading-relaxed text-ink/80 shadow-[0_16px_30px_-20px_rgba(20,22,30,0.5)]">Love a trench. What colour is it? If it’s black, an all-black fit goes hard. Here’s what I’d pull from your wardrobe:</p>
      </div>
      <div className="ml-[42px] grid grid-cols-3 gap-2" style={show(2)}>
        {ward.map(([f, n]) => <div key={f}><img src={`${P}${f}`} alt={n} className="aspect-square w-full rounded-[12px] object-cover" /><p className="mt-1 truncate text-[11px] font-semibold text-ink/60">{n}</p></div>)}
      </div>
      <div className="ml-[42px] flex flex-wrap gap-1.5" style={show(3)}>
        {['It’s black', 'Loafer vibe', 'More casual'].map((c) => <span key={c} className="rounded-full border border-white bg-white/80 px-3 py-1.5 text-[12px] font-semibold">{c}</span>)}
      </div>
    </div>
  );
}

export function LandingPillars() {
  return (
    <section id="what" className="relative mt-32 scroll-mt-28 overflow-hidden px-5 py-10 sm:px-8">
      {/* Background shapes */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-24 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95),rgba(255,255,255,0)_70%)] blur-2xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-48 bottom-0 h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(40,42,50,0.28),rgba(40,42,50,0)_70%)] blur-3xl" />
      <div aria-hidden="true" className="float-y pointer-events-none absolute right-[8%] top-10 hidden h-40 w-40 rounded-full border border-ink/10 lg:block" />
      <div aria-hidden="true" className="float-y pointer-events-none absolute left-[6%] bottom-24 hidden h-24 w-24 rounded-[28px] border border-white/90 bg-white/40 backdrop-blur [animation-delay:1.5s] lg:block" />

      <Reveal className="relative mx-auto max-w-3xl text-center">
        <p className="text-[13px] font-semibold uppercase tracking-[0.22em] text-ink/60">What DVYZE does</p>
        <h2 className="mt-5 text-[clamp(2.4rem,5vw,4.4rem)] font-bold leading-[1] tracking-[-0.045em]">One dashboard.<br /><span className="text-[#4D4E54]">Every fit, sorted.</span></h2>
        <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-ink/60">Find a piece, add it to your wardrobe, style it with what you own and plan when you’ll wear it. Trends and shopping, figured out along the way.</p>
      </Reveal>

      <div className="relative mx-auto mt-16 grid max-w-[1320px] gap-6 lg:grid-cols-3">
        <Reveal from="left" className="h-full">
          <article className="relative flex h-full flex-col overflow-hidden rounded-[32px] border border-white/90 bg-[linear-gradient(160deg,#ffffff_0%,#eef0f3_45%,#d6d8de_100%)] p-7 shadow-[0_50px_100px_-50px_rgba(20,22,30,0.6),inset_0_1px_0_#fff] sm:p-8">
            <div aria-hidden="true" className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,1),transparent_70%)]" />
            <CardHead icon={ScanSearch} kicker="Find a fit" title="See a fit. Find every piece." body="Drop a TikTok or a screenshot. Get every piece, where it’s sold and cheaper versions." />
            <FindVisual />
            <Link href="/wheres-that-from" className="relative z-10 mt-auto inline-flex items-center gap-1.5 pt-6 text-[14px] font-semibold">Try it free <ArrowRight className="h-4 w-4" /></Link>
          </article>
        </Reveal>
        <Reveal from="scale" delay={140} className="h-full">
          <article className="relative flex h-full flex-col overflow-hidden rounded-[32px] bg-[radial-gradient(120%_90%_at_30%_0%,#34353c_0%,#16161a_55%,#0a0a0c_100%)] p-7 text-white shadow-[0_60px_110px_-45px_rgba(10,10,14,0.9)] sm:p-8 lg:-translate-y-6">
            <div aria-hidden="true" className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(200,206,220,0.25),transparent_70%)] blur-xl" />
            <CardHead dark icon={CalendarDays} kicker="Plan a fit" title="Birthday Saturday? Sorted." body="Tell DVYZE what’s coming up. It plans the fit around the weather and what you own, then checks in before the day." />
            <PlanVisual />
            <Link href="/wheres-that-from" className="relative z-10 mt-auto inline-flex items-center gap-1.5 pt-6 text-[14px] font-semibold text-white">Try it free <ArrowRight className="h-4 w-4" /></Link>
          </article>
        </Reveal>
        <Reveal from="right" delay={280} className="h-full">
          <article className="relative flex h-full flex-col overflow-hidden rounded-[32px] border border-white/90 bg-[linear-gradient(200deg,#ffffff_0%,#e9ebef_50%,#cfd2d9_100%)] p-7 shadow-[0_50px_100px_-50px_rgba(20,22,30,0.6),inset_0_1px_0_#fff] sm:p-8">
            <div aria-hidden="true" className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(30,32,40,0.14),transparent_70%)]" />
            <CardHead icon={Sparkles} kicker="Style a fit" title="Ask it like you’d ask a mate." body="Your wardrobe lives on DVYZE. Fashion AI builds looks from what you own and tells you what’s worth buying." />
            <StyleVisual />
            <Link href="/wheres-that-from" className="relative z-10 mt-auto inline-flex items-center gap-1.5 pt-6 text-[14px] font-semibold">See it in action <ArrowRight className="h-4 w-4" /></Link>
          </article>
        </Reveal>
      </div>
      <p className="relative mt-8 text-center text-[12px] text-ink/45">Some shop links earn DVYZE a small commission. It never changes what we show you.</p>
    </section>
  );
}
