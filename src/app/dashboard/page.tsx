'use client';
import Link from 'next/link';
import { StoryImage } from '@/components/story-image';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUp, Settings2, Plus } from 'lucide-react';
import { useData, useItemImages, useProfile, useStyle } from '@/lib/data/store';
import { FinderLauncher } from '@/components/finder';
import { ViralRow } from '@/components/viral-row';
import { useRecommendations, useSignals, useSpend, useStories, useWeather } from '@/lib/hooks';
import { buildOutfit } from '@/lib/engine/stylist';
import { analyseWardrobe } from '@/lib/engine/wardrobe';
import { Chip, Modal, Progress, SectionTitle, SmartImage, cx, daysUntil, fmtDate, gbp } from '@/components/ui';
import { ProductCard } from '@/components/commerce';
import { OccasionList, WeatherWidget } from '@/components/widgets';

const WIDGETS = [
  { id: 'edit', label: 'Daily Style Edit' }, { id: 'weather', label: 'Weather' }, { id: 'budget', label: 'My Budget' },
  { id: 'hot', label: 'What’s Hot?' }, { id: 'picked', label: 'Picked For You' }, { id: 'occasions', label: 'Upcoming Occasions' },
  { id: 'wardrobe', label: 'Wardrobe Overview' }, { id: 'list', label: 'Shopping List' },
] as const;
type WidgetId = (typeof WIDGETS)[number]['id'];

const STAGE_LABEL: Record<string, string> = { emerging: 'Emerging', established: 'Rising', viral: 'Viral', seasonal: 'Seasonal', declining: 'Cooling' };
function Sparkline() {
  return (
    <svg viewBox="0 0 300 90" className="mt-1 h-[80px] w-full" aria-hidden="true">
      <defs><linearGradient id="dash-spark" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#1C1C1A" stopOpacity="0.12" /><stop offset="100%" stopColor="#1C1C1A" stopOpacity="0" /></linearGradient></defs>
      <path d="M4 78 C 40 76, 60 70, 90 62 S 140 46, 170 50 S 220 30, 245 26 S 280 10, 296 6 L 296 90 L 4 90 Z" fill="url(#dash-spark)" />
      <path className="hero-draw" d="M4 78 C 40 76, 60 70, 90 62 S 140 46, 170 50 S 220 30, 245 26 S 280 10, 296 6" fill="none" stroke="#6E6F75" strokeWidth="2" strokeLinecap="round" />
      {[[90, 62], [170, 50], [245, 26], [296, 6]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.2" fill="#1C1C1A" />)}
    </svg>
  );
}

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

export default function HomePage() {
  const { data } = useData();
  const profile = useProfile();
  const style = useStyle();
  const images = useItemImages();
  const weatherState = useWeather();
  const { weather } = weatherState;
  const spend = useSpend();
  const { stories } = useStories();
  const { scored, react, feedbackFor } = useRecommendations();
  const report = useMemo(() => analyseWardrobe(data.wardrobe_items), [data.wardrobe_items]);
  const [hidden, setHidden] = useState<WidgetId[]>([]);
  const [customise, setCustomise] = useState(false);
  useEffect(() => { try { setHidden(JSON.parse(localStorage.getItem('form:ui:widgets') ?? '[]')); } catch {} }, []);
  const toggleWidget = (id: WidgetId) => setHidden((h) => { const n = h.includes(id) ? h.filter((x) => x !== id) : [...h, id]; try { localStorage.setItem('form:ui:widgets', JSON.stringify(n)); } catch {} return n; });
  const show = (id: WidgetId) => !hidden.includes(id);

  const temp = weather?.temp ?? 9;
  const today = useMemo(() => buildOutfit(data.wardrobe_items, { tags: ['Everyday', 'Smart casual', 'Work'], formality: 1.5, temp }), [data.wardrobe_items, temp]);
  const planned = data.outfit_calendar.find((c) => c.date === new Date().toISOString().slice(0, 10));
  const lead = stories[0], side = stories.slice(1, 4);
  const picks = scored.slice(0, 8);
  const summary = style.aesthetics.length ? `${style.aesthetics.slice(0, 3).join(', ')}. ${style.favourite_colours.slice(0, 3).join(', ')} at the core.` : 'Tell DVYZE about your style to personalise everything.';
  const season = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][new Date().getMonth()];
  const briefing = weather
    ? `${Math.round(weather.temp)}° and ${weather.summary.toLowerCase()} in ${weather.place}. ${weather.feels < 9 ? 'A coat day' : weather.feels < 15 ? 'Layer up and stay flexible' : 'Light layers'}${weather.rainChance >= 50 ? ', and keep the suede at home' : ''}. Brown and texture are leading ${season}; your ${data.wardrobe_items.find((i) => /brown|tobacco|camel|chocolate/i.test(i.colour ?? ''))?.name.toLowerCase() ?? 'neutral layers'} ${data.wardrobe_items.some((i) => /brown|tobacco|camel|chocolate/i.test(i.colour ?? '')) ? 'is right on time' : 'will carry it'}.`
    : `Brown and texture lead ${season} menswear. Below: an outfit from your wardrobe for today.`;

  const saved = [...data.wishlist_items].sort((a, b) => ({ high: 0, medium: 1, low: 2 }[a.priority] - { high: 0, medium: 1, low: 2 }[b.priority])).slice(0, 4);
  const recent = [...data.wardrobe_items].sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? '')).slice(0, 5);

  const nextOcc = [...data.occasions].filter((o) => daysUntil(o.date) >= 0).sort((a, b) => a.date.localeCompare(b.date))[0];
  const todayItems = planned ? (data.outfit_combinations.find((o) => o.id === planned.outfit_id)?.item_ids ?? planned.item_ids).map((id) => data.wardrobe_items.find((i) => i.id === id)!).filter(Boolean) : today;
  const More = ({ href, children }: { href: string; children: React.ReactNode }) => <Link href={href} className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-ink/60 hover:text-ink">{children}<ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={1.5} /></Link>;

  const { data: signals } = useSignals();
  const momentum = useMemo(() => {
    const heat = (signals?.heat ?? []).filter((h) => h.status !== 'Cooling').slice(0, 4);
    if (heat.length >= 3) return heat.map((h) => [h.label, h.status] as [string, string]);
    const seen = new Map<string, string>();
    for (const st of stories) if (!seen.has(st.trend)) seen.set(st.trend, st.trend_stage);
    return [...seen.entries()].slice(0, 4);
  }, [stories, signals]);

  return (
    <div>
      {/* Greeting row: same as the hero dashboard */}
      <div className="reveal flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.03em] sm:text-[34px]">{greeting()}, {profile.display_name ?? 'there'}.</h1>
          <p className="mt-1 text-[15px] text-ink/60">Here’s your fashion intelligence for today.</p>
        </div>
        <button onClick={() => setCustomise(true)} className="inline-flex h-10 items-center gap-2 rounded-[12px] bg-white/70 px-3.5 text-[13px] font-medium text-ink/70 shadow-[0_0_0_0.5px_rgba(20,20,30,0.05)] hover:bg-white hover:text-ink"><Settings2 className="h-4 w-4" strokeWidth={1.6} /> Customise</button>
      </div>

      {stories.length > 0 && (
        <Link href="/hot" className="group mt-6 block overflow-hidden rounded-full bg-white/45 py-2.5 shadow-[0_0_0_0.5px_rgba(20,20,30,0.04)] [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]" aria-label="Latest from Trend Intelligence">
          <div className="flex w-max animate-marquee gap-10 whitespace-nowrap group-hover:[animation-play-state:paused]">
            {[...stories.slice(0, 8), ...stories.slice(0, 8)].map((s, i) => (
              <span key={i} className="flex items-center gap-10 text-[12.5px] font-medium text-ink/60"><span>{s.headline}</span><span className="h-1 w-1 rounded-full bg-ink/25" /></span>
            ))}
          </div>
        </Link>
      )}

      {/* Where's that from? The main tool, front and centre */}
      <section className="glass mt-6 p-5 sm:p-8" aria-label="Where’s that from?">
        <div className="mb-5 text-center">
          <h2 className="text-[26px] font-bold leading-tight tracking-[-0.035em] sm:text-[32px]">Where’s that from?</h2>
          <p className="mx-auto mt-1.5 max-w-[460px] text-[14px] text-ink/60">Paste a TikTok or drop a screenshot of any fit. We’ll find every piece, where it’s sold and cheaper versions.</p>
        </div>
        <div className="mx-auto max-w-[620px]"><FinderLauncher /></div>
      </section>
      <div className="mt-6"><ViralRow compact /></div>

      {/* Row 1: today's look + key trend */}
      {(show('edit') || (show('hot') && lead)) && (
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.25fr_1fr]">
          {show('edit') && (
            <section className="glass reveal reveal-1 flex flex-col p-5 sm:p-6" aria-label="Today’s look">
              <div className="flex items-center justify-between">
                <p className="text-[14px] font-semibold">{planned ? 'Planned for today' : 'Today’s look, from your wardrobe'}</p>
                <Link href="/styled?q=What%20should%20I%20wear%20today%3F" className="text-[13px] font-medium text-ink/60 hover:text-ink">Restyle</Link>
              </div>
              <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-ink/65">{briefing}</p>
              {todayItems.length ? (
                <div className="mt-4 grid grid-cols-4 gap-2.5">
                  {todayItems.slice(0, 4).map((i) => (
                    <Link key={i.id} href={`/wardrobe?item=${i.id}`} className="group">
                      <SmartImage src={images[i.id]?.[0]} alt={i.name} fallbackLabel={i.name} className="aspect-[4/5] !rounded-[12px]" imgClassName="group-hover:scale-[1.04]" />
                      <p className="mt-1.5 line-clamp-1 text-[12px] text-ink/60">{i.name}</p>
                    </Link>
                  ))}
                </div>
              ) : <Link href="/wardrobe" className="mt-4 text-[13px] link-underline">Add pieces to your wardrobe to get daily looks</Link>}
              <p className="mt-auto pt-4 text-[12px] text-ink/45">{summary}</p>
            </section>
          )}
          {show('hot') && lead && (
            <section className="glass reveal reveal-2 relative min-h-[260px] overflow-hidden p-5 sm:p-6" aria-label="This week’s key trend">
              <p className="relative z-10 text-[14px] font-semibold">This week’s key trend</p>
              <div className="relative z-10 mt-2 max-w-[56%]">
                <p className="text-[26px] font-bold leading-[1.05] tracking-[-0.03em] sm:text-[28px]">{lead.trend}</p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[12px] font-semibold shadow-[0_0_0_0.5px_rgba(20,20,30,0.08)]"><ArrowUp className="h-3 w-3" strokeWidth={2.4} />{STAGE_LABEL[lead.trend_stage] ?? lead.trend_stage}</span>
                <p className="mt-2 line-clamp-3 text-[13.5px] leading-snug text-ink/60">{lead.headline}</p>
              </div>
              <Link href="/hot" className="relative z-10 mt-4 inline-flex h-10 items-center gap-2 rounded-[11px] bg-ink px-4 text-[13.5px] font-semibold text-white hover:bg-ink/85">Explore the trend <ArrowRight className="h-4 w-4" strokeWidth={2} /></Link>
              <StoryImage story={lead} className="absolute bottom-4 right-4 top-4 w-[40%] !rounded-[16px]" />
            </section>
          )}
        </div>
      )}

      {/* Row 2: at a glance */}
      {(show('weather') || show('budget')) && (
        <section className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Today at a glance">
          {show('weather') && <WeatherWidget weatherState={weatherState} className="glass reveal reveal-1 p-5 sm:col-span-2 sm:p-6" />}
          {show('budget') && (
            <Link href="/budget" className="glass hover-lift reveal reveal-2 block p-5 sm:p-6" aria-label="My Budget">
              <p className="text-[14px] font-semibold">Budget, {new Date().toLocaleDateString('en-GB', { month: 'long' })}</p>
              <p className="mt-3 text-[40px] font-bold leading-none tracking-[-0.04em] tabular-nums">{gbp(spend.remaining)}</p>
              <p className="mt-2 text-[13px] text-ink/55">left of {gbp(spend.limit)}. {gbp(spend.month)} spent.</p>
              <div className="mt-4"><Progress value={spend.pct} tone={spend.pct > 1 ? 'bad' : 'ink'} /></div>
            </Link>
          )}
          <Link href="/calendar" className="glass hover-lift reveal reveal-3 block p-5 sm:p-6" aria-label="Next occasion">
            <p className="text-[14px] font-semibold">Next occasion</p>
            {nextOcc ? (<>
              <p className="mt-3 text-[40px] font-bold leading-none tracking-[-0.04em] tabular-nums">{daysUntil(nextOcc.date)}<span className="ml-2 text-[13px] font-medium tracking-normal text-ink/45">days</span></p>
              <p className="mt-2 text-[13px] font-medium">{nextOcc.name}</p>
              <p className="mt-0.5 text-[12px] text-ink/45">{fmtDate(nextOcc.date, { weekday: 'short', day: 'numeric', month: 'short' })}{nextOcc.dress_code ? `, ${nextOcc.dress_code}` : ''}</p>
            </>) : <p className="mt-3 text-[13px] text-ink/55">Nothing planned. Add an occasion.</p>}
          </Link>
        </section>
      )}

      {/* Row 3: fashion news + trend momentum */}
      {show('hot') && lead && (
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_1fr]">
          <section className="glass p-5 sm:p-6" aria-label="Fashion News">
            <div className="flex items-center justify-between"><p className="text-[14px] font-semibold">Fashion News</p><More href="/news">All news</More></div>
            <div className="mt-2 divide-y divide-ink/[0.07]">
              {side.map((s) => (
                <a key={s.id} href={s.source_url} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 py-3.5 last:pb-0">
                  <StoryImage story={s} className="h-[78px] w-[104px] shrink-0 !rounded-[12px]" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-[12px] text-ink/55"><span className="h-1.5 w-1.5 rounded-full bg-ink/40" />{s.kind}, {s.trend}</span>
                    <span className="mt-1 line-clamp-2 block text-[15px] font-bold leading-snug tracking-[-0.01em] group-hover:underline decoration-1 underline-offset-4">{s.headline}</span>
                    <span className="mt-0.5 block text-[12px] text-ink/45">{s.source_name}, {fmtDate(s.published_at)}</span>
                  </span>
                  <span className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white sm:flex"><ArrowRight className="h-4 w-4" strokeWidth={1.8} /></span>
                </a>
              ))}
            </div>
          </section>
          <section className="glass p-5 sm:p-6" aria-label="Trend momentum">
            <div className="flex items-center justify-between"><p className="text-[14px] font-semibold">Trend momentum</p><More href="/hot">Trends</More></div>
            <Sparkline />
            <ul className="divide-y divide-ink/[0.07] text-[13.5px]">
              {momentum.map(([name, stage]) => <li key={name} className="flex justify-between py-2"><span>{name}</span><span className="inline-flex items-center gap-1 font-semibold"><ArrowUp className="h-3 w-3" strokeWidth={2.4} />{STAGE_LABEL[stage] ?? stage}</span></li>)}
            </ul>
            <p className="mt-2 text-[11.5px] text-ink/40">{signals?.heat.length ? 'From the heat board: real counts from news and social, never invented percentages.' : 'Stages are editorial reads of the sources, not invented percentages.'}</p>
          </section>
        </div>
      )}

      {/* Row 4: recommendations */}
      {show('picked') && (
        <section className="glass mt-4 p-5 sm:p-6" aria-label="Your recommendations">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div><p className="text-[14px] font-semibold">Your recommendations</p><p className="mt-0.5 text-[12.5px] text-ink/50">Ranked on your style, your wardrobe gaps, budget, trend and versatility. Never on commission.</p></div>
            <More href="/discover">See all</More>
          </div>
          <div className="scroller !gap-4">
            {picks.map((r) => (
              <ProductCard key={r.product.id} rec={r} active={feedbackFor(r.product.id)} onReact={(a) => react(r.product, a)} className="w-[200px] sm:w-[220px]" />
            ))}
          </div>
          {picks.some((p) => p.product.is_sample) && <p className="mt-3 text-[12px] text-ink/40">Sample listings appear until a retailer feed is connected. Prices and stock are illustrative.</p>}
        </section>
      )}

      {/* Row 5: occasions + wardrobe */}
      {(show('occasions') || show('wardrobe')) && (
        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          {show('occasions') && (
            <section className="glass p-5 sm:p-6 lg:col-span-5" aria-label="Upcoming Occasions">
              <div className="mb-4 flex items-center justify-between"><p className="text-[14px] font-semibold">Coming up</p><More href="/calendar">Calendar</More></div>
              <OccasionList occasions={data.occasions} wardrobe={data.wardrobe_items} />
            </section>
          )}
          {show('wardrobe') && (
            <section className={cx('glass p-5 sm:p-6', show('occasions') ? 'lg:col-span-7' : 'lg:col-span-12')} aria-label="Your wardrobe">
              <div className="flex items-center justify-between">
                <div><p className="text-[14px] font-semibold">Your wardrobe</p><p className="mt-0.5 text-[12.5px] text-ink/50">{report.total} pieces, {gbp(report.value)} invested</p></div>
                <Link href="/wardrobe?add=1" className="inline-flex items-center gap-1 text-[13px] font-medium text-ink/60 hover:text-ink"><Plus className="h-3.5 w-3.5" strokeWidth={1.8} /> Add piece</Link>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                {recent.map((i) => (
                  <Link href={`/wardrobe?item=${i.id}`} key={i.id} className="group">
                    <SmartImage src={images[i.id]?.[0]} alt={i.name} fallbackLabel={i.name} className="aspect-[4/5] !rounded-[12px]" imgClassName="group-hover:scale-[1.04]" />
                    <p className="mt-1.5 line-clamp-1 text-[12px]">{i.name}</p>
                  </Link>
                ))}
              </div>
              <div className="mt-5 rounded-[16px] bg-white/60 p-4">
                <p className="text-[13px] font-semibold">What’s missing</p>
                {report.missing.length ? (
                  <ul className="mt-2 space-y-2">{report.missing.slice(0, 3).map((m) => <li key={m.key} className="text-[13px] leading-snug"><span className="font-medium text-ink">{m.label}.</span> <span className="text-ink/55">{m.why}</span></li>)}</ul>
                ) : <p className="mt-1 text-[13px] text-ink/55">Essentials covered.</p>}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Row 6: shopping list */}
      {show('list') && (
        <section className="glass mt-4 p-5 sm:p-6" aria-label="Shopping List">
          <div className="mb-4 flex items-center justify-between"><div><p className="text-[14px] font-semibold">Shopping list</p><p className="mt-0.5 text-[12.5px] text-ink/50">Saved, by priority. Price and stock alerts run when a retailer feed is connected.</p></div><More href="/saved">All saved</More></div>
          {saved.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {saved.map((w) => (
                <Link href="/saved" key={w.id} className="group flex gap-3.5 rounded-[16px] bg-white/60 p-2.5 transition hover:bg-white/90">
                  <SmartImage src={w.image_url} alt={w.name} fallbackLabel={w.name} className="h-24 w-[76px] shrink-0 !rounded-[10px]" />
                  <div className="min-w-0 py-0.5 text-[13px]">
                    <p className="text-[11.5px] font-semibold capitalize text-ink/50">{w.priority} priority{w.is_sample ? ', sample' : ''}</p>
                    <p className="mt-1 line-clamp-2 font-medium leading-snug">{w.name}</p>
                    <p className="mt-1 tabular-nums">{gbp(w.current_price, 2)}</p>
                    {w.target_price && <p className="text-[12px] text-ink/45">Target {gbp(w.target_price)}</p>}
                  </div>
                </Link>
              ))}
            </div>
          ) : <p className="text-[13px] text-ink/55">Nothing saved yet. Bookmark any product to track it here.</p>}
        </section>
      )}

      <Modal open={customise} onClose={() => setCustomise(false)} title="Customise Home">
        <p className="mb-5 text-[14px] text-ink/60">Choose which sections appear. Saved on this device.</p>
        <div className="flex flex-wrap gap-1">{WIDGETS.map((w) => <Chip key={w.id} active={show(w.id)} onClick={() => toggleWidget(w.id)}>{w.label}</Chip>)}</div>
      </Modal>
    </div>
  );
}
