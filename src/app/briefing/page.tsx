'use client';
import Link from 'next/link';
import { StoryImage } from '@/components/story-image';
import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { useData, useItemImages, useProfile } from '@/lib/data/store';
import { useRecommendations, useSpend, useStories, useWeather } from '@/lib/hooks';
import { buildOutfit } from '@/lib/engine/stylist';
import { analyseWardrobe } from '@/lib/engine/wardrobe';
import { OccasionList, WeatherWidget } from '@/components/widgets';
import { Progress, SmartImage, fmtDate, gbp, money } from '@/components/ui';

export default function BriefingPage() {
  const { data } = useData();
  const profile = useProfile();
  const images = useItemImages();
  const weatherState = useWeather();
  const temp = weatherState.weather?.temp ?? 9;
  const look = useMemo(() => buildOutfit(data.wardrobe_items, { tags: ['Everyday', 'Smart casual', 'Work'], formality: 1.5, temp }), [data.wardrobe_items, temp]);
  const { stories } = useStories();
  const { scored } = useRecommendations();
  const spend = useSpend();
  const report = useMemo(() => analyseWardrobe(data.wardrobe_items), [data.wardrobe_items]);
  const pick = scored[0];
  const underused = report.underused[0];
  const h = new Date().getHours();

  return (
    <div className="mx-auto max-w-5xl">
      <header className="reveal mb-10">
        <p className="label">Daily Briefing · {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1 className="mt-4 text-[clamp(2.4rem,4.6vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.04em]">{h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'}, {profile.display_name ?? 'there'}.</h1>
        <p className="mt-3 text-[17px] text-ink/60">Here’s your fashion intelligence for today.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <WeatherWidget weatherState={weatherState} className="glass reveal reveal-1 p-6" />
        <div className="glass reveal reveal-2 p-6 md:col-span-2">
          <div className="flex items-baseline justify-between"><p className="label">Today’s look</p><Link href="/styled?q=What%20should%20I%20wear%20today%3F" className="text-[13px] link-underline">Restyle</Link></div>
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {look.slice(0, 6).map((i) => (
              <Link key={i.id} href={`/wardrobe?item=${i.id}`} className="group">
                <SmartImage src={images[i.id]?.[0]} alt={i.name} fallbackLabel={i.name} className="aspect-[3/4]" imgClassName="group-hover:scale-[1.04]" />
                <p className="mt-2 line-clamp-1 text-[12px] text-ink/60">{i.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="mb-4 text-[22px] font-semibold tracking-[-0.02em]">Three things worth knowing</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {stories.slice(0, 3).map((s, i) => (
            <a key={s.id} href={s.source_url} target="_blank" rel="noopener noreferrer" className={`glass hover-lift reveal reveal-${i + 1} group block p-3`}>
              <StoryImage story={s} className="aspect-[16/10]" />
              <div className="p-3">
                <p className="label">{s.kind} · {s.trend_stage}</p>
                <h3 className="mt-2 line-clamp-2 text-[16px] font-semibold leading-snug">{s.headline}</h3>
                <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-ink/55">{s.why_it_matters || s.summary}</p>
                <p className="mt-3 text-[11.5px] text-ink/40">{s.source_name} · {fmtDate(s.published_at)}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <div className="mt-12 grid gap-4 md:grid-cols-2">
        <section className="glass p-6">
          <div className="mb-5 flex items-baseline justify-between"><h2 className="text-[18px] font-semibold tracking-[-0.015em]">Coming up</h2><Link href="/calendar" className="text-[13px] text-ink/55 hover:text-ink">Calendar</Link></div>
          <OccasionList occasions={data.occasions} wardrobe={data.wardrobe_items} />
        </section>
        <div className="grid gap-4">
          {pick && (
            <Link href="/discover" className="glass hover-lift flex gap-4 p-4">
              <SmartImage src={pick.product.image_url} alt={pick.product.name} className="aspect-[3/4] w-24 shrink-0" />
              <div className="min-w-0 py-1">
                <p className="label">Top pick · {pick.score}% match{pick.product.is_sample ? ' · sample' : ''}</p>
                <p className="mt-2 text-[15px] font-semibold leading-snug">{pick.product.name}</p>
                <p className="mt-1 text-[13px] text-ink/55">{pick.product.brand} · {money(pick.product.sale_price ?? pick.product.price, pick.product.currency)}</p>
                <p className="mt-2 line-clamp-2 text-[12.5px] text-ink/50">{pick.reasons[0] ?? pick.wardrobeNote}</p>
              </div>
            </Link>
          )}
          <Link href="/budget" className="glass hover-lift block p-5">
            <p className="label">Budget</p>
            <p className="mt-2 text-[28px] font-bold tracking-[-0.03em] tabular-nums">{gbp(spend.remaining)} <span className="text-[14px] font-normal text-ink/45">left of {gbp(spend.limit)}</span></p>
            <div className="mt-3"><Progress value={spend.pct} /></div>
          </Link>
          {underused && (
            <Link href={`/wardrobe?item=${underused.id}`} className="glass hover-lift flex items-center gap-4 p-4">
              <SmartImage src={images[underused.id]?.[0]} alt={underused.name} className="h-16 w-12 shrink-0" />
              <p className="text-[13.5px] leading-snug text-ink/70"><span className="font-semibold text-ink">Give it an outing:</span> your {underused.name.toLowerCase()} has only been worn {underused.wear_count} times.</p>
              <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-ink/40" strokeWidth={1.5} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
