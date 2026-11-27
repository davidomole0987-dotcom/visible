'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Settings2, Plus, Sparkles, TrendingDown } from 'lucide-react';
import { useData, useItemImages, useProfile, useStyle } from '@/lib/data/store';
import { useRecommendations, useSpend, useStories, useWeather } from '@/lib/hooks';
import { buildOutfit } from '@/lib/engine/stylist';
import { analyseWardrobe } from '@/lib/engine/wardrobe';
import { img } from '@/lib/images';
import { Badge, Button, Chip, Modal, Progress, SampleBadge, SectionTitle, SmartImage, cx, fmtDate, gbp } from '@/components/ui';
import { ProductCard } from '@/components/commerce';
import { OccasionList, WeatherWidget } from '@/components/widgets';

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
  const summary = style.aesthetics.length ? `${style.aesthetics.slice(0, 3).join(', ')}. ${style.favourite_colours.slice(0, 3).join(', ')} at the core.` : 'Tell FORM about your style to personalise everything.';
  const season = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][new Date().getMonth()];
  const briefing = weather
    ? `${Math.round(weather.temp)}° and ${weather.summary.toLowerCase()} in ${weather.place}. ${weather.feels < 9 ? 'A coat day' : weather.feels < 15 ? 'Layer up and stay flexible' : 'Light layers'}${weather.rainChance >= 50 ? ', and keep the suede at home' : ''}. Brown and texture are leading ${season}; your ${data.wardrobe_items.find((i) => /brown|tobacco|camel|chocolate/i.test(i.colour ?? ''))?.name.toLowerCase() ?? 'neutral layers'} ${data.wardrobe_items.some((i) => /brown|tobacco|camel|chocolate/i.test(i.colour ?? '')) ? 'is right on time' : 'will carry it'}.`
    : `Brown and texture lead ${season} menswear. Below: an outfit from your wardrobe for today.`;

  const saved = [...data.wishlist_items].sort((a, b) => ({ high: 0, medium: 1, low: 2 }[a.priority] - { high: 0, medium: 1, low: 2 }[b.priority])).slice(0, 4);
  const recent = [...data.wardrobe_items].sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? '')).slice(0, 5);

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-ink/55">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <button onClick={() => setCustomise(true)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold text-ink/55 hover:bg-stone hover:text-ink"><Settings2 className="h-3.5 w-3.5" /> Customise</button>
      </div>

      {stories.length > 0 && (
        <Link href="/hot" className="group -mx-4 block overflow-hidden border-y border-ink bg-ink py-2.5 text-paper sm:-mx-6 lg:-mx-10" aria-label="Latest from What’s Hot">
          <div className="flex w-max animate-marquee gap-10 whitespace-nowrap group-hover:[animation-play-state:paused]">
            {[...stories.slice(0, 8), ...stories.slice(0, 8)].map((s, i) => (
              <span key={i} className="statement flex items-center gap-10 text-[22px]"><span>{s.headline}</span><span className="text-olive">●</span></span>
            ))}
          </div>
        </Link>
      )}

      {/* ── Row 1: hero + weather/budget ─────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
        {show('edit') && (
          <section className={cx('relative overflow-hidden rounded-xl2 bg-ink text-paper', show('weather') || show('budget') ? 'lg:col-span-8' : 'lg:col-span-12')} aria-label="Daily Style Edit">
            <SmartImage src={HERO_BY_MONTH[new Date().getMonth()]} alt="Editorial menswear photograph" className="absolute inset-0 h-full w-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/10" />
            <div className="relative flex min-h-[560px] flex-col justify-end p-6 sm:p-10">
              <p className="text-[11px] font-semibold wide uppercase tracking-[0.18em] text-paper/60">The Daily Edit</p>
              <h1 className="h-serif mt-3 text-display">{greeting()},<br /><em className="text-olive-soft">{profile.display_name ?? 'there'}.</em></h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-paper/80">{briefing}</p>
              <p className="mt-2 text-[13px] text-paper/50">Your style: {summary}</p>

              <div className="mt-7 rounded-2xl border border-paper/15 bg-paper/10 p-4 backdrop-blur-md">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-[13px] font-semibold">{planned ? 'Planned for today' : 'Today’s look, from your wardrobe'}</p>
                  <Link href="/styled?q=What%20should%20I%20wear%20today%3F" className="inline-flex items-center gap-1 text-[12px] font-semibold text-paper/75 hover:text-paper">Restyle <Sparkles className="h-3.5 w-3.5" /></Link>
                </div>
                <div className="scroller !gap-2">
                  {(planned ? (data.outfit_combinations.find((o) => o.id === planned.outfit_id)?.item_ids ?? planned.item_ids).map((id) => data.wardrobe_items.find((i) => i.id === id)!).filter(Boolean) : today).map((i) => (
                    <div key={i.id} className="w-[92px]">
                      <SmartImage src={images[i.id]?.[0]} alt={i.name} fallbackLabel={i.name} className="aspect-[3/4] rounded-xl" />
                      <p className="mt-1.5 line-clamp-1 text-[11px] text-paper/70">{i.name}</p>
                    </div>
                  ))}
                  {!today.length && <Link href="/wardrobe" className="text-sm text-paper/75 underline">Add pieces to your wardrobe to get daily looks</Link>}
                </div>
              </div>
            </div>
          </section>
        )}

        {(show('weather') || show('budget')) && (
          <div className={cx('grid gap-4 lg:gap-6', show('edit') ? 'lg:col-span-4' : 'lg:col-span-12 lg:grid-cols-2', 'sm:grid-cols-2 lg:grid-cols-1')}>
            {show('weather') && <WeatherWidget weatherState={weatherState} className="min-h-[300px]" />}
            {show('budget') && (
              <Link href="/budget" className="card-solid group flex flex-col p-6 transition hover:shadow-lift" aria-label="My Budget">
                <div className="flex items-center justify-between"><p className="label">My Budget · {new Date().toLocaleDateString('en-GB', { month: 'long' })}</p><ArrowUpRight className="h-4 w-4 text-ink/30 group-hover:text-ink" /></div>
                <p className="h-serif mt-4 text-[54px] leading-none tabular-nums">{gbp(spend.remaining)}</p>
                <p className="mt-1 text-sm text-ink/55">left of {gbp(spend.limit)}</p>
                <div className="mt-5"><Progress value={spend.pct} tone={spend.pct > 1 ? 'bad' : spend.pct > 0.8 ? 'olive' : 'ink'} /></div>
                <div className="mt-2 flex justify-between text-[12px] text-ink/55"><span>{gbp(spend.month)} spent</span><span>{Math.round(spend.pct * 100)}%</span></div>
              </Link>
            )}
          </div>
        )}
      </div>

      {/* ── Row 2: What's Hot ─────────────────────────────────── */}
      {show('hot') && lead && (
        <section aria-label="What’s Hot">
          <SectionTitle kicker="Culture & trends" title="What’s Hot?" statement action={<Link href="/hot" className="inline-flex items-center gap-1 text-[13px] font-semibold link-underline">The full feed <ArrowRight className="h-3.5 w-3.5" /></Link>} />
          <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
            <a href={lead.source_url} target="_blank" rel="noopener noreferrer" className="group relative overflow-hidden rounded-xl2 lg:col-span-7">
              <SmartImage src={lead.image} alt="" className="aspect-[4/3] w-full lg:aspect-auto lg:h-full lg:min-h-[440px]" imgClassName="group-hover:scale-[1.02]" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-paper sm:p-8">
                <div className="flex flex-wrap gap-2"><Badge tone="dark" className="!bg-paper !text-ink">{lead.kind}</Badge><Badge tone="dark" className="!bg-paper/15">{lead.trend_stage}</Badge></div>
                <h3 className="h-serif mt-3 max-w-xl text-headline">{lead.headline}</h3>
                <p className="mt-2 line-clamp-2 max-w-xl text-sm text-paper/75">{lead.summary}</p>
                <p className="mt-3 text-[12px] text-paper/50">{lead.source_name} · {fmtDate(lead.published_at)} · {lead.image_credit}</p>
              </div>
            </a>
            <div className="grid gap-4 lg:col-span-5">
              {side.map((s) => (
                <a key={s.id} href={s.source_url} target="_blank" rel="noopener noreferrer" className="card group grid grid-cols-[112px_1fr] gap-4 p-3 transition hover:bg-ivory sm:grid-cols-[140px_1fr]">
                  <SmartImage src={s.image} alt="" className="aspect-square rounded-xl" />
                  <div className="min-w-0 py-1 pr-2">
                    <p className="text-[11px] font-semibold wide uppercase tracking-[0.12em] text-olive-deep">{s.kind} · {s.trend}</p>
                    <h3 className="h-serif mt-1 line-clamp-2 text-[22px] leading-[1.08]">{s.headline}</h3>
                    <p className="mt-1.5 text-[12px] text-ink/45">{s.source_name} · {fmtDate(s.published_at)}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Row 3: Picked for you ─────────────────────────────── */}
      {show('picked') && (
        <section aria-label="Picked For You" className="rounded-xl2 bg-stone/45 p-5 sm:p-8">
          <SectionTitle kicker="Ranked on style, wardrobe, budget, trend and versatility" title="Picked For You" action={<Link href="/discover" className="inline-flex items-center gap-1 text-[13px] font-semibold link-underline">Discover <ArrowRight className="h-3.5 w-3.5" /></Link>} />
          <div className="scroller">
            {picks.map((r) => (
              <ProductCard key={r.product.id} rec={r} active={feedbackFor(r.product.id)} onReact={(a) => react(r.product, a)} className="w-[230px] sm:w-[250px]" />
            ))}
          </div>
          {picks.some((p) => p.product.is_sample) && <p className="mt-3 text-[12px] text-ink/50">Sample listings shown until retailer feeds are connected. Prices and stock are illustrative.</p>}
        </section>
      )}

      {/* ── Row 4: occasions + wardrobe ───────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
        {show('occasions') && (
          <section className="card p-6 lg:col-span-5" aria-label="Upcoming Occasions">
            <SectionTitle title="Coming up" kicker="Upcoming occasions" action={<Link href="/calendar" className="text-[13px] font-semibold link-underline">Calendar</Link>} />
            <OccasionList occasions={data.occasions} wardrobe={data.wardrobe_items} />
          </section>
        )}
        {show('wardrobe') && (
          <section className="card-solid overflow-hidden lg:col-span-7" aria-label="Wardrobe Overview">
            <div className="p-6 pb-4">
              <SectionTitle title="Your wardrobe" kicker={`${report.total} pieces · ${gbp(report.value)} value`} action={<Link href="/wardrobe?add=1" className="inline-flex"><Button size="sm" variant="secondary"><Plus className="h-4 w-4" /> Add</Button></Link>} />
            </div>
            <div className="scroller px-6 !gap-3">
              {recent.map((i) => (
                <Link href={`/wardrobe?item=${i.id}`} key={i.id} className="w-[118px]">
                  <SmartImage src={images[i.id]?.[0]} alt={i.name} fallbackLabel={i.name} className="aspect-[3/4] rounded-xl" />
                  <p className="mt-1.5 line-clamp-1 text-[12px] font-medium">{i.name}</p>
                  <p className="text-[11px] text-ink/45">{i.category}</p>
                </Link>
              ))}
            </div>
            <div className="mt-5 grid gap-px border-t border-mist/70 bg-mist/70 sm:grid-cols-2">
              <div className="bg-[#FBFAF7] p-6">
                <p className="label mb-3">By category</p>
                <div className="flex flex-wrap gap-1.5">{report.byCategory.filter((c) => c.count).map((c) => <Link key={c.category} href={`/wardrobe?category=${encodeURIComponent(c.category)}`}><Chip>{c.category} <span className="text-ink/40">{c.count}</span></Chip></Link>)}</div>
              </div>
              <div className="bg-[#FBFAF7] p-6">
                <p className="label mb-3">Gaps worth filling</p>
                {report.missing.length ? (
                  <ul className="space-y-2">{report.missing.slice(0, 3).map((m) => <li key={m.key} className="flex items-start gap-2 text-[13px]"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-olive-deep" /><span><b className="font-semibold">{m.label}.</b> <span className="text-ink/60">{m.why}</span></span></li>)}</ul>
                ) : <p className="text-sm text-ink/60">Essentials covered. Nice.</p>}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* ── Row 5: shopping list ──────────────────────────────── */}
      {show('list') && (
        <section className="card p-6" aria-label="Shopping List">
          <SectionTitle title="Shopping list" kicker="Saved & priority" action={<Link href="/saved" className="text-[13px] font-semibold link-underline">All saved</Link>} />
          {saved.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {saved.map((w) => (
                <div key={w.id} className="flex gap-3 rounded-2xl bg-paper p-3 border border-mist/60">
                  <SmartImage src={w.image_url} alt={w.name} fallbackLabel={w.name} className="h-24 w-[72px] shrink-0 rounded-xl" />
                  <div className="min-w-0 text-[13px]">
                    <div className="flex items-center gap-1.5"><Badge tone={w.priority === 'high' ? 'dark' : 'neutral'}>{w.priority}</Badge>{w.is_sample && <SampleBadge />}</div>
                    <p className="mt-1.5 line-clamp-2 font-medium leading-snug">{w.name}</p>
                    <p className="mt-0.5 font-semibold tabular-nums">{gbp(w.current_price, 2)}</p>
                    {w.target_price && <p className="flex items-center gap-1 text-[11px] text-ink/50"><TrendingDown className="h-3 w-3" /> target {gbp(w.target_price)}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-ink/55">Nothing saved yet. Tap the bookmark on any product to track it here.</p>}
          <p className="mt-4 text-[12px] text-ink/45">Price and stock alerts run when a retailer feed is connected. Until then, prices shown are what you saved.</p>
        </section>
      )}

      <Modal open={customise} onClose={() => setCustomise(false)} title="Customise Home">
        <p className="mb-4 text-sm text-ink/60">Choose which widgets appear. Saved on this device.</p>
        <div className="flex flex-wrap gap-2">{WIDGETS.map((w) => <Chip key={w.id} active={show(w.id)} onClick={() => toggleWidget(w.id)}>{w.label}</Chip>)}</div>
      </Modal>
    </div>
  );
}
