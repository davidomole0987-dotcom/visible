'use client';
import Link from 'next/link';
import { useState } from 'react';
import { MapPin, Search, CloudSun, Cloud, CloudRain, Sun, Snowflake, CloudFog, Navigation, ArrowUpRight, CalendarHeart } from 'lucide-react';
import { useWeather } from '@/lib/hooks';
import { geocode, outfitAdvice } from '@/lib/integrations/weather';
import type { Occasion, WardrobeItem } from '@/lib/types';
import { Button, cx, daysUntil, fmtDate } from './ui';

const icon = (code: number) => code === 0 || code === 1 ? Sun : code <= 3 ? CloudSun : code <= 48 ? CloudFog : code >= 71 && code <= 86 && code !== 80 && code !== 81 && code !== 82 ? Snowflake : code >= 51 ? CloudRain : Cloud;

export function WeatherWidget({ className, weatherState }: { className?: string; weatherState: ReturnType<typeof useWeather> }) {
  const { weather, status, locate, setPlace } = weatherState;
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Awaited<ReturnType<typeof geocode>>>([]);
  const [picking, setPicking] = useState(false);
  const search = async () => { if (q.trim()) setResults(await geocode(q.trim()).catch(() => [])); };
  const Icon = weather ? icon(weather.code) : CloudSun;

  return (
    <section className={cx('flex flex-col', className)} aria-label="Weather">
      <div className="flex items-center justify-between">
        <p className="label">Weather</p>
        <button onClick={() => setPicking((p) => !p)} className="inline-flex items-center gap-1 text-[12px] text-ink/50 hover:text-ink">
          <MapPin className="h-3 w-3" strokeWidth={1.5} /> {weather?.place ?? 'Set location'}
        </button>
      </div>

      {picking || status === 'needs-location' ? (
        <div className="mt-4 space-y-3">
          <button onClick={() => { locate(); setPicking(false); }} className="inline-flex items-center gap-1.5 text-[13px] link-underline"><Navigation className="h-3.5 w-3.5" strokeWidth={1.5} /> Use my location</button>
          <div className="flex gap-2">
            <input className="input !h-10" placeholder="Or search a city" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && search()} />
            <button onClick={search} aria-label="Search" className="px-2 text-ink/50 hover:text-ink"><Search className="h-4 w-4" strokeWidth={1.5} /></button>
          </div>
          {results.map((r) => (
            <button key={`${r.lat}${r.lon}`} onClick={() => { setPlace(r.lat, r.lon, r.name); setPicking(false); setResults([]); setQ(''); }} className="block w-full py-1.5 text-left text-[13px] hover:text-ink/60">{r.name}<span className="text-ink/40"> · {r.country}</span></button>
          ))}
        </div>
      ) : status === 'loading' || status === 'idle' ? (
        <div className="mt-4 space-y-3"><div className="shimmer h-12 w-24" /><div className="shimmer h-3 w-full" /></div>
      ) : status === 'error' || !weather ? (
        <div className="mt-4"><p className="text-[13px] text-ink/55">Weather is unavailable right now.</p><button className="mt-2 text-[13px] link-underline" onClick={() => setPicking(true)}>Choose a city</button></div>
      ) : (
        <>
          <div className="mt-4 flex items-start justify-between">
            <p className="font-serif text-[52px] leading-[0.9] tabular-nums">{Math.round(weather.temp)}°</p>
            <Icon className="mt-1 h-7 w-7 text-ink/40" strokeWidth={1.1} />
          </div>
          <p className="mt-2 text-[13px] text-ink/55">{weather.summary} · {Math.round(weather.low)}–{Math.round(weather.high)}° · rain {weather.rainChance}%</p>
          <p className="mt-3 text-[13.5px] leading-relaxed text-ink/80">{outfitAdvice(weather)}</p>
        </>
      )}
    </section>
  );
}

/** Proactive, non-pushy preparation prompts for upcoming occasions. */
export function occasionInsights(occasions: Occasion[], wardrobe: WardrobeItem[]) {
  const hasSuit = wardrobe.some((i) => i.category === 'Suits & formalwear');
  const hasCoat = wardrobe.some((i) => i.category === 'Coats');
  const hasShorts = wardrobe.some((i) => i.category === 'Shorts');
  return occasions
    .filter((o) => { const d = daysUntil(o.date); return d >= 0 && d <= 60; })
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((o) => {
      const d = daysUntil(o.date);
      const when = d === 0 ? 'today' : d === 1 ? 'tomorrow' : d < 14 ? `in ${d} days` : `in ${Math.round(d / 7)} weeks`;
      const formal = /formal|black tie|lounge|suit/i.test(o.dress_code ?? '') || o.kind === 'Wedding';
      let tip: string;
      if (formal && !hasSuit) tip = `You’ve got ${o.name.toLowerCase().includes('wedding') ? 'a wedding' : o.name} ${when}. You don’t currently have a suit saved in your wardrobe — want some inspiration?`;
      else if (o.kind === 'Holiday' && !hasShorts) tip = `${o.name} ${when}. No shorts saved yet — worth checking before you pack.`;
      else if (o.outfit_id) tip = `${o.name} ${when}. Outfit planned — you’re sorted.`;
      else if (!hasCoat && [0, 1, 10, 11].includes(new Date(o.date).getMonth())) tip = `${o.name} ${when}. It’ll be cold and you have no coat saved.`;
      else tip = `${o.name} ${when}. No outfit planned yet — Get Styled can put one together from what you own.`;
      return { occasion: o, days: d, when, tip, needsShopping: formal && !hasSuit };
    });
}

export function OccasionList({ occasions, wardrobe, limit = 3 }: { occasions: Occasion[]; wardrobe: WardrobeItem[]; limit?: number }) {
  const insights = occasionInsights(occasions, wardrobe).slice(0, limit);
  if (!insights.length) return <p className="text-[13.5px] text-ink/55">Nothing in the next two months. <Link href="/calendar?add=occasion" className="link-underline font-medium text-ink">Add an occasion</Link></p>;
  return (
    <ul className="divide-y divide-mist">
      {insights.map(({ occasion: o, days, tip, needsShopping }) => (
        <li key={o.id} className="flex gap-5 py-5 first:pt-0 last:pb-0">
          <div className="w-12 shrink-0 text-right">
            <span className="block font-serif text-[32px] leading-none tabular-nums">{days}</span>
            <span className="label mt-1 block !text-[10px]">{days === 1 ? 'day' : 'days'}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] leading-tight">{o.name}</p>
            <p className="mt-0.5 text-[12px] text-ink/45">{fmtDate(o.date, { weekday: 'short', day: 'numeric', month: 'short' })}{o.dress_code ? ` · ${o.dress_code}` : ''}</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ink/65">{tip}</p>
            <div className="mt-2.5 flex flex-wrap gap-4 text-[13px]">
              {needsShopping && <Link href="/discover?category=Suits%20%26%20formalwear" className="inline-flex items-center gap-1 text-ink link-underline">Suit inspiration <ArrowUpRight className="h-3 w-3" /></Link>}
              {!o.outfit_id && <Link href={`/styled?q=${encodeURIComponent(`Build me an outfit for ${o.name}${o.dress_code ? ` (${o.dress_code})` : ''}`)}`} className="inline-flex items-center gap-1 text-ink/70 link-underline">Style me</Link>}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function NoOccasions() {
  return <div className="flex items-center gap-3 text-[13.5px] text-ink/55"><CalendarHeart className="h-5 w-5" /> No upcoming occasions</div>;
}
