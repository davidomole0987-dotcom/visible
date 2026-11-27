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
    <section className={cx('relative flex flex-col overflow-hidden rounded-xl2 bg-ink p-6 text-paper', className)} aria-label="Weather">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold wide uppercase tracking-[0.14em] text-paper/50">Weather</p>
        <button onClick={() => setPicking((p) => !p)} className="inline-flex items-center gap-1.5 rounded-full bg-paper/10 px-3 py-1.5 text-[12px] font-medium hover:bg-paper/20">
          <MapPin className="h-3.5 w-3.5" /> {weather?.place ?? 'Set location'}
        </button>
      </div>

      {picking || status === 'needs-location' ? (
        <div className="mt-5 space-y-3">
          <p className="text-sm text-paper/70">{status === 'needs-location' ? 'Allow location for local weather, or choose a city.' : 'Change location'}</p>
          <Button variant="secondary" size="sm" onClick={() => { locate(); setPicking(false); }}><Navigation className="h-4 w-4" /> Use my location</Button>
          <div className="flex gap-2">
            <input className="input !bg-paper/10 !border-paper/20 !text-paper placeholder:!text-paper/40" placeholder="Search a city" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && search()} />
            <button onClick={search} aria-label="Search" className="rounded-xl bg-paper/10 px-3 hover:bg-paper/20"><Search className="h-4 w-4" /></button>
          </div>
          {results.map((r) => (
            <button key={`${r.lat}${r.lon}`} onClick={() => { setPlace(r.lat, r.lon, r.name); setPicking(false); setResults([]); setQ(''); }} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-paper/10">{r.name}<span className="text-paper/45"> · {r.country}</span></button>
          ))}
        </div>
      ) : status === 'loading' || status === 'idle' ? (
        <div className="mt-6 space-y-3"><div className="h-14 w-32 rounded-lg bg-paper/10" /><div className="h-4 w-full rounded bg-paper/10" /><div className="h-4 w-2/3 rounded bg-paper/10" /></div>
      ) : status === 'error' || !weather ? (
        <div className="mt-6"><p className="text-sm text-paper/70">Weather is unavailable right now.</p><Button variant="secondary" size="sm" className="mt-3" onClick={() => setPicking(true)}>Choose a city</Button></div>
      ) : (
        <>
          <div className="mt-5 flex items-end justify-between">
            <div>
              <p className="h-serif text-[76px] leading-[0.85] tabular-nums">{Math.round(weather.temp)}°</p>
              <p className="mt-2 text-sm text-paper/70">{weather.summary} · feels {Math.round(weather.feels)}° · {Math.round(weather.low)}–{Math.round(weather.high)}°</p>
            </div>
            <Icon className="h-14 w-14 text-olive-soft" strokeWidth={1.1} />
          </div>
          <div className="mt-auto pt-6">
            <p className="text-[11px] font-semibold wide uppercase tracking-[0.14em] text-paper/45">What it means</p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-paper/85">{outfitAdvice(weather)}</p>
            <p className="mt-3 text-[11px] text-paper/35">Rain chance {weather.rainChance}% · Open-Meteo</p>
          </div>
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
  if (!insights.length) return <p className="text-sm text-ink/55">Nothing in the next two months. <Link href="/calendar?add=occasion" className="link-underline font-semibold text-ink">Add an occasion</Link></p>;
  return (
    <ul className="divide-y divide-mist/70">
      {insights.map(({ occasion: o, days, tip, needsShopping }) => (
        <li key={o.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
          <div className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-paper border border-mist/70">
            <span className="h-serif text-[28px] leading-none tabular-nums">{days}</span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink/45">{days === 1 ? 'day' : 'days'}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold leading-tight">{o.name}</p>
            <p className="text-[12px] text-ink/50">{fmtDate(o.date, { weekday: 'short', day: 'numeric', month: 'short' })}{o.dress_code ? ` · ${o.dress_code}` : ''}</p>
            <p className="mt-1.5 text-[13px] leading-snug text-ink/70">{tip}</p>
            <div className="mt-2 flex flex-wrap gap-3 text-[12px] font-semibold">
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
  return <div className="flex items-center gap-3 text-sm text-ink/55"><CalendarHeart className="h-5 w-5" /> No upcoming occasions</div>;
}
