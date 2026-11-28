'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Settings2, Plus } from 'lucide-react';
import { useData, useItemImages, useProfile, useStyle } from '@/lib/data/store';
import { useRecommendations, useSpend, useStories, useWeather } from '@/lib/hooks';
import { buildOutfit } from '@/lib/engine/stylist';
import { analyseWardrobe } from '@/lib/engine/wardrobe';
import { img } from '@/lib/images';
import { Chip, Modal, Progress, SectionTitle, SmartImage, cx, daysUntil, fmtDate, gbp } from '@/components/ui';
import { ProductCard } from '@/components/commerce';
import { OccasionList, WeatherWidget } from '@/components/widgets';
import { Parallax } from '@/components/motion';

const WIDGETS = [
  { id: 'edit', label: 'Daily Style Edit' }, { id: 'weather', label: 'Weather' }, { id: 'budget', label: 'My Budget' },
  { id: 'hot', label: 'What’s Hot?' }, { id: 'picked', label: 'Picked For You' }, { id: 'occasions', label: 'Upcoming Occasions' },
  { id: 'wardrobe', label: 'Wardrobe Overview' }, { id: 'list', label: 'Shopping List' },
] as const;
type WidgetId = (typeof WIDGETS)[number]['id'];

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
const HERO_BY_MONTH = [img.blackCoatPavement, img.coatShoulder, img.storefrontWalk, img.tieStreet, img.crosswalk, img.streetCrossing, img.streetCrossing, img.denimPlatform, img.tanJacketWall, img.leatherJacket, img.denimPlatform, img.blackCoatPavement];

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
  const More = ({ href, children }: { href: string; children: React.ReactNode }) => <Link href={href} className="group inline-flex items-center gap-1.5 text-ink/60 hover:text-ink">{children}<ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={1.5} /></Link>;

  return (
    <div>
      {/* Masthead */}
      <div className="mb-6 flex items-center justify-between">
        <p className="label">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        <button onClick={() => setCustomise(true)} className="inline-flex items-center gap-1.5 text-[12px] text-ink/45 hover:text-ink"><Settings2 className="h-3.5 w-3.5" strokeWidth={1.5} /> Customise</button>
      </div>

      {stories.length > 0 && (
        <Link href="/hot" className="glass-quiet group mb-10 block overflow-hidden !rounded-full py-2.5 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]" aria-label="Latest from What’s Hot">
          <div className="flex w-max animate-marquee gap-12 whitespace-nowrap group-hover:[animation-play-state:paused]">
            {[...stories.slice(0, 8), ...stories.slice(0, 8)].map((s, i) => (
              <span key={i} className="flex items-center gap-12 text-[12px] uppercase tracking-[0.18em] text-ink/60"><span>{s.headline}</span><span className="text-ink/20">—</span></span>
            ))}
          </div>
        </Link>
      )}

      {/* ── The Daily Edit ──────────────────────────────────── */}
      {show('edit') && (
        <section className="reveal grid gap-8 lg:grid-cols-12 lg:gap-14" aria-label="Daily Style Edit">
          <div className="order-2 lg:order-none lg:col-span-7">
            <Parallax><SmartImage src={HERO_BY_MONTH[new Date().getMonth()]} alt="Editorial menswear photograph" className="aspect-[4/3] w-full rounded-[12px] sm:aspect-[5/4] lg:aspect-[4/5]" imgClassName="scale-[1.06]" /></Parallax>
          </div>
          <div className="order-1 flex flex-col lg:order-none lg:col-span-5 lg:py-4">
            <p className="label">The Daily Edit</p>
            <h1 className="h-serif mt-5 text-[clamp(2.6rem,4.6vw,4.25rem)] leading-[1.02]">{greeting()},<br /><em>{profile.display_name ?? 'there'}.</em></h1>
            <p className="mt-6 max-w-md text-[16px] leading-relaxed text-ink/70">{briefing}</p>
            <p className="mt-3 max-w-md text-[13px] text-ink/45">{summary}</p>

            <div className="mt-auto pt-8 lg:pt-10">
              <div className="mb-4 flex items-baseline justify-between border-t border-ink/[0.08] pt-5">
                <p className="label">{planned ? 'Planned for today' : 'Today’s look'}</p>
                <Link href="/styled?q=What%20should%20I%20wear%20today%3F" className="text-[13px] link-underline">Restyle</Link>
              </div>
              {todayItems.length ? (
                <div className="grid grid-cols-4 gap-3">
                  {todayItems.slice(0, 4).map((i) => (
                    <Link key={i.id} href={`/wardrobe?item=${i.id}`} className="group">
                      <SmartImage src={images[i.id]?.[0]} alt={i.name} fallbackLabel={i.name} className="aspect-[3/4] rounded-[8px]" imgClassName="group-hover:scale-[1.04]" />
                      <p className="mt-2 line-clamp-1 text-[12px] text-ink/55">{i.name}</p>
                    </Link>
                  ))}
                </div>
              ) : <Link href="/wardrobe" className="text-[13px] link-underline">Add pieces to your wardrobe to get daily looks</Link>}
            </div>
          </div>
        </section>
      )}

      {/* ── Today at a glance: integrated figures ───────────── */}
      {(show('weather') || show('budget')) && (
        <section className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Today at a glance">
          {show('weather') && <WeatherWidget weatherState={weatherState} className="glass reveal reveal-1 p-6 sm:col-span-2" />}
          {show('budget') && (
            <Link href="/budget" className="glass hover-lift reveal reveal-2 block p-6" aria-label="My Budget">
              <p className="label">Budget · {new Date().toLocaleDateString('en-GB', { month: 'long' })}</p>
              <p className="mt-4 font-serif text-[52px] leading-[0.9] tabular-nums">{gbp(spend.remaining)}</p>
              <p className="mt-2 text-[13px] text-ink/55">left of {gbp(spend.limit)} · {gbp(spend.month)} spent</p>
              <div className="mt-5"><Progress value={spend.pct} tone={spend.pct > 1 ? 'bad' : 'ink'} /></div>
            </Link>
          )}
          <Link href="/calendar" className="glass hover-lift reveal reveal-3 block p-6" aria-label="Next occasion">
            <p className="label">Next occasion</p>
            {nextOcc ? (<>
              <p className="mt-4 font-serif text-[52px] leading-[0.9] tabular-nums">{daysUntil(nextOcc.date)}<span className="ml-2 font-sans text-[13px] text-ink/45">days</span></p>
              <p className="mt-2 text-[13px] text-ink/55">{nextOcc.name}</p>
              <p className="mt-1 text-[12px] text-ink/40">{fmtDate(nextOcc.date, { weekday: 'short', day: 'numeric', month: 'short' })}{nextOcc.dress_code ? ` · ${nextOcc.dress_code}` : ''}</p>
            </>) : <p className="mt-4 text-[13px] text-ink/55">Nothing planned. Add an occasion.</p>}
          </Link>
        </section>
      )}

      {/* ── What's Hot ─────────────────────────────────────── */}
      {show('hot') && lead && (
        <section className="mt-24" aria-label="What’s Hot">
          <SectionTitle kicker="Culture & trends" title="What’s Hot" statement action={<More href="/hot">The full feed</More>} />
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <a href={lead.source_url} target="_blank" rel="noopener noreferrer" className="group lg:col-span-7">
              <SmartImage src={lead.image} alt="" className="aspect-[3/2] w-full rounded-[12px]" imgClassName="group-hover:scale-[1.02]" />
              <p className="label mt-5">{lead.kind} · {lead.trend} · {lead.trend_stage}</p>
              <h3 className="h-serif mt-3 max-w-xl text-headline group-hover:underline decoration-1 underline-offset-[6px]">{lead.headline}</h3>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink/60">{lead.summary}</p>
              <p className="mt-3 text-[12px] text-ink/40">{lead.source_name} · {fmtDate(lead.published_at)} · {lead.image_credit}</p>
            </a>
            <div className="glass-quiet divide-y divide-ink/[0.06] px-5 lg:col-span-5">
              {side.map((s) => (
                <a key={s.id} href={s.source_url} target="_blank" rel="noopener noreferrer" className="group grid grid-cols-[88px_1fr] gap-5 py-5 sm:grid-cols-[104px_1fr]">
                  <SmartImage src={s.image} alt="" className="aspect-[4/5] rounded-[8px]" />
                  <div className="min-w-0">
                    <p className="label !text-[10px]">{s.kind} · {s.trend}</p>
                    <h3 className="h-serif mt-2 line-clamp-3 text-[20px] leading-[1.15] group-hover:underline decoration-1 underline-offset-4">{s.headline}</h3>
                    <p className="mt-2 text-[12px] text-ink/40">{s.source_name} · {fmtDate(s.published_at)}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Picked for you ─────────────────────────────────── */}
      {show('picked') && (
        <section className="mt-24" aria-label="Picked For You">
          <SectionTitle kicker="Ranked on style, wardrobe, budget, trend and versatility" title="Picked for you" action={<More href="/discover">Discover</More>} />
          <div className="scroller !gap-6">
            {picks.map((r) => (
              <ProductCard key={r.product.id} rec={r} active={feedbackFor(r.product.id)} onReact={(a) => react(r.product, a)} className="w-[220px] sm:w-[260px]" />
            ))}
          </div>
          {picks.some((p) => p.product.is_sample) && <p className="mt-4 text-[12px] text-ink/40">Sample listings appear until a retailer feed is connected. Prices and stock are illustrative.</p>}
        </section>
      )}

      {/* ── Occasions + wardrobe ───────────────────────────── */}
      <div className="mt-24 grid gap-16 lg:grid-cols-12 lg:gap-14">
        {show('occasions') && (
          <section className="lg:col-span-5" aria-label="Upcoming Occasions">
            <SectionTitle title="Coming up" kicker="Occasions" action={<More href="/calendar">Calendar</More>} />
            <div className="glass p-6"><OccasionList occasions={data.occasions} wardrobe={data.wardrobe_items} /></div>
          </section>
        )}
        {show('wardrobe') && (
          <section className={cx(show('occasions') ? 'lg:col-span-7' : 'lg:col-span-12')} aria-label="Wardrobe Overview">
            <SectionTitle title="Your wardrobe" kicker={`${report.total} pieces · ${gbp(report.value)} invested`} action={<Link href="/wardrobe?add=1" className="inline-flex items-center gap-1 text-ink/60 hover:text-ink"><Plus className="h-3.5 w-3.5" strokeWidth={1.5} /> Add piece</Link>} />
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {recent.map((i) => (
                <Link href={`/wardrobe?item=${i.id}`} key={i.id} className="group">
                  <SmartImage src={images[i.id]?.[0]} alt={i.name} fallbackLabel={i.name} className="aspect-[3/4] rounded-[8px]" imgClassName="group-hover:scale-[1.04]" />
                  <p className="mt-2 line-clamp-1 text-[12px]">{i.name}</p>
                  <p className="text-[11px] text-ink/40">{i.category}</p>
                </Link>
              ))}
            </div>
            <div className="glass-quiet mt-6 grid gap-8 p-6 sm:grid-cols-2">
              <div>
                <p className="label mb-3">By category</p>
                <ul className="columns-2 gap-6 text-[13px]">{report.byCategory.filter((c) => c.count).map((c) => <li key={c.category}><Link href={`/wardrobe?category=${encodeURIComponent(c.category)}`} className="flex justify-between py-1 text-ink/70 hover:text-ink"><span>{c.category}</span><span className="tabular-nums text-ink/35">{c.count}</span></Link></li>)}</ul>
              </div>
              <div>
                <p className="label mb-3">Gaps worth filling</p>
                {report.missing.length ? (
                  <ul className="space-y-2.5">{report.missing.slice(0, 3).map((m) => <li key={m.key} className="text-[13px] leading-snug"><span className="text-ink">{m.label}.</span> <span className="text-ink/50">{m.why}</span></li>)}</ul>
                ) : <p className="text-[13px] text-ink/55">Essentials covered.</p>}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* ── Shopping list ──────────────────────────────────── */}
      {show('list') && (
        <section className="mt-24" aria-label="Shopping List">
          <SectionTitle title="Shopping list" kicker="Saved · by priority" action={<More href="/saved">All saved</More>} />
          {saved.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {saved.map((w) => (
                <Link href="/saved" key={w.id} className="glass hover-lift group flex gap-4 p-3">
                  <SmartImage src={w.image_url} alt={w.name} fallbackLabel={w.name} className="h-28 w-[84px] shrink-0 rounded-[6px]" />
                  <div className="min-w-0 text-[13px]">
                    <p className="label !text-[10px]">{w.priority} priority{w.is_sample ? ' · sample' : ''}</p>
                    <p className="mt-1.5 line-clamp-2 leading-snug">{w.name}</p>
                    <p className="mt-1 tabular-nums">{gbp(w.current_price, 2)}</p>
                    {w.target_price && <p className="text-[12px] text-ink/40">Target {gbp(w.target_price)}</p>}
                  </div>
                </Link>
              ))}
            </div>
          ) : <p className="border-t border-mist pt-6 text-[13px] text-ink/55">Nothing saved yet. Bookmark any product to track it here.</p>}
          <p className="mt-6 text-[12px] text-ink/40">Price and stock alerts run when a retailer feed is connected.</p>
        </section>
      )}

      <Modal open={customise} onClose={() => setCustomise(false)} title="Customise Home">
        <p className="mb-5 text-[14px] text-ink/60">Choose which sections appear. Saved on this device.</p>
        <div className="flex flex-wrap gap-1">{WIDGETS.map((w) => <Chip key={w.id} active={show(w.id)} onClick={() => toggleWidget(w.id)}>{w.label}</Chip>)}</div>
      </Modal>
    </div>
  );
}
