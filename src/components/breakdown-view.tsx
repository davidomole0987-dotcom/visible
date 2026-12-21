'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, BadgeCheck, Bell, Lock, ScanFace, Shirt } from 'lucide-react';
import type { BreakdownItem, Match } from '@/lib/breakdown/types';
import { cx } from '@/components/ui';
import { InAppActions } from '@/components/breakdown-actions';
import { affiliate } from '@/lib/affiliate';

export type Media =
  | { kind: 'tiktok'; videoId: string }
  | { kind: 'image'; src: string };

const EMBED_W = 325;
const EMBED_H = 740;
const VIDEO_H = EMBED_W * (16 / 9); // the picture part of the embed, above TikTok's caption area

const money = (m: Match) => {
  if (m.price == null) return null;
  try { return new Intl.NumberFormat('en-GB', { style: 'currency', currency: m.currency || 'GBP', maximumFractionDigits: m.price % 1 ? 2 : 0 }).format(m.price); } catch { return `${m.price}`; }
};

function MatchRow({ m, label }: { m: Match; label?: string }) {
  return (
    <a href={affiliate(m.link)} target="_blank" rel="nofollow sponsored noopener noreferrer" className="group flex items-center gap-3 rounded-[14px] p-2 transition hover:bg-white">
      <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[10px] bg-white shadow-[0_0_0_0.5px_rgba(20,20,30,0.08)]">
        {m.thumbnail && /* eslint-disable-next-line @next/next/no-img-element */ <img src={m.thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />}
      </span>
      <span className="min-w-0 flex-1">
        {label && <span className="mb-0.5 block text-[11px] font-semibold text-ink/50">{label}</span>}
        <span className="line-clamp-1 block text-[13.5px] font-medium leading-snug">{m.title}</span>
        <span className="mt-0.5 block text-[12px] text-ink/50">{m.source}{m.in_stock === false ? ', out of stock' : ''}</span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block text-[14px] font-bold tabular-nums">{money(m) ?? 'See price'}</span>
        <ArrowUpRight className="ml-auto mt-0.5 h-3.5 w-3.5 text-ink/30 transition group-hover:text-ink" strokeWidth={2} />
      </span>
    </a>
  );
}

const UPSELL = [
  { icon: Shirt, label: 'Match to my wardrobe' },
  { icon: Bell, label: 'Track the price' },
  { icon: ScanFace, label: 'Try it on me' },
];

function ItemCard({ item, admin, onChange, refCb, active, onHover, upsell, inApp }: { item: BreakdownItem; admin?: boolean; onChange?: (i: BreakdownItem) => void; refCb: (el: HTMLElement | null) => void; active: boolean; onHover: (n: number | null) => void; upsell?: boolean; inApp?: boolean }) {
  const v = item.verified;
  return (
    <article ref={refCb} onMouseEnter={() => onHover(item.n)} onMouseLeave={() => onHover(null)} className={cx('glass p-4 transition sm:p-5', active && '!bg-white/90')}>
      <div className="flex items-start gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-[12.5px] font-bold text-white">{item.n}</span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] font-bold leading-snug tracking-[-0.02em]">{item.name}</h3>
          <p className="mt-0.5 text-[13px] leading-snug text-ink/55">{[item.colour, item.details].filter(Boolean).join('. ')}</p>
          {item.brand && <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[12px] font-semibold shadow-[0_0_0_0.5px_rgba(20,20,30,0.08)]">{item.brand}<span className="font-normal text-ink/45">{item.brand_evidence ? `, ${item.brand_evidence}` : ''}</span></p>}
        </div>
      </div>

      {v?.url && (
        <a href={affiliate(v.url)} target="_blank" rel="nofollow sponsored noopener noreferrer" className="mt-4 flex items-center gap-3 rounded-[14px] bg-ink p-3 text-white">
          <BadgeCheck className="h-5 w-5 shrink-0" strokeWidth={1.8} />
          <span className="min-w-0 flex-1"><span className="block text-[11px] font-semibold text-white/60">Verified exact piece</span><span className="block truncate text-[14px] font-semibold">{v.store}</span></span>
          {v.price && <span className="text-[14px] font-bold">{v.price}</span>}
          <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
        </a>
      )}

      {item.matches.length > 0 ? (
        <div className="mt-3">
          <p className="px-2 text-[12px] font-semibold text-ink/45">{v?.url ? 'Also available' : 'Where it’s from'}</p>
          <div className="mt-1">{item.matches.map((m, i) => <MatchRow key={m.link} m={m} label={i === 0 && !v?.url ? 'Closest match' : undefined} />)}</div>
        </div>
      ) : !v?.url && <p className="mt-3 rounded-[12px] bg-white/60 p-3 text-[13px] text-ink/55">No shop matches yet for this one. It may be vintage, sold out or from a small label.</p>}

      {item.cheaper.length > 0 && (
        <div className="mt-2 border-t border-ink/[0.06] pt-2">
          <p className="px-2 text-[12px] font-semibold text-ink/45">For less</p>
          <div className="mt-1">{item.cheaper.map((m) => <MatchRow key={m.link} m={m} />)}</div>
        </div>
      )}

      {inApp && <InAppActions item={item} />}

      {upsell && !inApp && (
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-ink/[0.06] pt-3">
          {UPSELL.map((u) => (
            <a key={u.label} href="#join" className="group inline-flex h-8 items-center gap-1.5 rounded-full bg-white/70 px-3 text-[12px] font-semibold text-ink/70 shadow-[0_0_0_0.5px_rgba(20,20,30,0.08)] transition hover:bg-ink hover:text-white">
              <u.icon className="h-3.5 w-3.5" strokeWidth={1.8} />{u.label}<Lock className="h-3 w-3 opacity-50" strokeWidth={2} />
            </a>
          ))}
        </div>
      )}

      {admin && onChange && (
        <div className="mt-4 grid gap-2 rounded-[14px] border border-dashed border-ink/20 p-3 text-[12.5px]">
          <p className="font-semibold">Confirm the exact piece</p>
          <input className="input !h-9 !text-[13px]" placeholder="Product link" defaultValue={v?.url ?? ''} onBlur={(e) => onChange({ ...item, verified: e.target.value ? { url: e.target.value, store: v?.store || new URL(e.target.value).hostname.replace(/^www\./, ''), price: v?.price ?? null } : null })} />
          <div className="grid grid-cols-2 gap-2">
            <input className="input !h-9 !text-[13px]" placeholder="Shop name" defaultValue={v?.store ?? ''} onBlur={(e) => v && onChange({ ...item, verified: { ...v, store: e.target.value } })} />
            <input className="input !h-9 !text-[13px]" placeholder="Price, e.g. £120" defaultValue={v?.price ?? ''} onBlur={(e) => v && onChange({ ...item, verified: { ...v, price: e.target.value || null } })} />
          </div>
        </div>
      )}
    </article>
  );
}

/** Media on the left, pieces on the right, joined by thin connector lines like the DVYZE hero. */
export function BreakdownView({ items, media, admin, onChange, upsell, inApp }: { items: BreakdownItem[]; media: Media; admin?: boolean; onChange?: (items: BreakdownItem[]) => void; upsell?: boolean; inApp?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const cards = useRef<Record<number, HTMLElement | null>>({});
  const [paths, setPaths] = useState<{ n: number; d: string; a: [number, number]; b: [number, number] }[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [hover, setHover] = useState<number | null>(null);

  const measure = useCallback(() => {
    const w = wrap.current, m = mediaRef.current;
    if (!w || !m || window.innerWidth < 1024) { setPaths([]); return; }
    const W = w.getBoundingClientRect(), M = m.getBoundingClientRect();
    const out = items.map((it) => {
      const c = cards.current[it.n];
      if (!c) return null;
      const C = c.getBoundingClientRect();
      const cy = (it.box.y + it.box.h / 2);
      const a: [number, number] = media.kind === 'image'
        ? [M.left - W.left + (it.box.x + it.box.w / 2) * M.width, M.top - W.top + cy * M.height]
        : [M.right - W.left + 6, M.top - W.top + Math.min(cy, 0.98) * Math.min(VIDEO_H, M.height)];
      const b: [number, number] = [C.left - W.left - 6, C.top - W.top + 26];
      const dx = Math.max(40, (b[0] - a[0]) * 0.5);
      return { n: it.n, a, b, d: `M ${a[0]} ${a[1]} C ${a[0] + dx} ${a[1]}, ${b[0] - dx} ${b[1]}, ${b[0]} ${b[1]}` };
    }).filter(Boolean) as typeof paths;
    setSize({ w: W.width, h: W.height });
    setPaths(out);
  }, [items, media.kind]);

  useLayoutEffect(() => { measure(); }, [measure]);
  useEffect(() => {
    const ro = new ResizeObserver(() => measure());
    if (wrap.current) ro.observe(wrap.current);
    window.addEventListener('resize', measure);
    const t = setTimeout(measure, 600);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); clearTimeout(t); };
  }, [measure]);

  const update = (it: BreakdownItem) => onChange?.(items.map((x) => (x.n === it.n ? it : x)));

  return (
    <div ref={wrap} className="relative grid gap-6 lg:grid-cols-[minmax(0,auto)_minmax(0,1fr)] lg:gap-24">
      <div className="lg:self-start">
        <div ref={mediaRef} className={cx('relative mx-auto overflow-hidden rounded-[22px] border border-white/90 bg-white/60 shadow-[0_40px_80px_-50px_rgba(20,22,30,0.6)]', media.kind === 'tiktok' ? 'w-[325px]' : 'w-full max-w-[420px]')}>
          {media.kind === 'tiktok' ? (
            <iframe src={`https://www.tiktok.com/embed/v2/${media.videoId}?lang=en-GB`} title="TikTok post" width={EMBED_W} height={EMBED_H} allow="encrypted-media; fullscreen" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation" className="block" onLoad={measure} />
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={media.src} alt="Your fit" className="block h-auto w-full" onLoad={measure} />
              {items.map((it) => (
                <span key={it.n} className={cx('absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white text-[12px] font-bold shadow-[0_6px_16px_-6px_rgba(0,0,0,0.5)] transition', hover === it.n ? 'scale-125 bg-white text-ink' : 'bg-ink text-white')} style={{ left: `${(it.box.x + it.box.w / 2) * 100}%`, top: `${(it.box.y + it.box.h / 2) * 100}%` }}>{it.n}</span>
              ))}
            </>
          )}
        </div>
      </div>

      <div className="relative z-10 space-y-4">
        {items.map((it) => <ItemCard key={it.n} item={it} admin={admin} onChange={update} refCb={(el) => { cards.current[it.n] = el; }} active={hover === it.n} onHover={setHover} upsell={upsell && !admin} inApp={inApp} />)}
      </div>

      {paths.length > 0 && (
        <svg className="pointer-events-none absolute inset-0 z-20 hidden lg:block" width={size.w} height={size.h} aria-hidden="true">
          {paths.map((p, i) => (
            <g key={p.n} className="transition-opacity" style={{ opacity: hover == null || hover === p.n ? 1 : 0.25 }}>
              <path d={p.d} fill="none" stroke="#1C1C1A" strokeOpacity={hover === p.n ? 0.75 : 0.35} strokeWidth={1.25} strokeDasharray="4000" strokeDashoffset="4000" style={{ animation: `bd-draw 1.1s ${0.15 + i * 0.12}s cubic-bezier(.2,.7,.2,1) forwards` }} />
              <circle cx={p.a[0]} cy={p.a[1]} r={media.kind === 'image' ? 0 : 4.5} fill="#1C1C1A" stroke="#fff" strokeWidth={2} />
              <circle cx={p.b[0]} cy={p.b[1]} r={3} fill="#1C1C1A" />
            </g>
          ))}
        </svg>
      )}
      <style>{`@keyframes bd-draw { to { stroke-dashoffset: 0 } } @media (prefers-reduced-motion: reduce) { svg path { animation: none !important; stroke-dashoffset: 0 !important } }`}</style>
    </div>
  );
}

