'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Heart, Bookmark, X, EyeOff, ArrowUpRight, Crown, Lock } from 'lucide-react';
import type { Scored } from '@/lib/engine/recommend';
import type { WardrobeItem } from '@/lib/types';
import { retailerById } from '@/lib/catalogue/retailers';
import { useData, useItemImages } from '@/lib/data/store';
import { Badge, Button, IconButton, Modal, SampleBadge, ScoreRing, SmartImage, cx, money, Progress } from './ui';
import { PREMIUM_FEATURES, type PremiumFeature } from '@/lib/config';

const LABEL_TONE: Record<string, 'dark' | 'olive' | 'warn' | 'good' | 'neutral'> = {
  'Made for You': 'dark', 'Wardrobe Essential': 'olive', 'Trending Now': 'warn', 'Good Deal': 'good', 'Worth a Look': 'neutral',
};

export function ProductCard({ rec, onReact, active, size = 'md', className }: { rec: Scored; onReact: (a: 'like' | 'save' | 'reject' | 'hide') => void; active: string[]; size?: 'md' | 'lg'; className?: string }) {
  const p = rec.product;
  const r = retailerById(p.retailer_id);
  const [open, setOpen] = useState(false);
  return (
    <article className={cx('group relative flex flex-col', className)}>
      <button onClick={() => setOpen(true)} className="relative block overflow-hidden rounded-xl2 text-left" aria-label={`Why ${p.name} was recommended`}>
        <SmartImage src={p.image_url} alt={p.name} fallbackLabel={p.name} className={cx('w-full', size === 'lg' ? 'aspect-[4/5]' : 'aspect-[3/4]')} imgClassName="group-hover:scale-[1.03]" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge tone={LABEL_TONE[rec.label]}>{rec.label}</Badge>
          {p.sponsored && <Badge tone="warn">Sponsored</Badge>}
        </div>
        <div className="absolute right-3 top-3"><ScoreRing score={rec.score} /></div>
        {p.is_sample && <SampleBadge className="absolute bottom-3 left-3" />}
        {p.source === 'brand_feed' && <span className="wide absolute bottom-3 left-3 rounded-full bg-paper/90 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-ink backdrop-blur">Live · {p.availability === 'out_of_stock' ? 'Sold out' : p.availability === 'low_stock' ? 'Low stock' : 'In stock'}</span>}
      </button>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold wide uppercase tracking-[0.12em] text-ink/50">{p.brand}{r && r.name !== p.brand ? ` · ${r.name}` : ''}</p>
          <h3 className="mt-0.5 line-clamp-2 text-[14px] font-medium leading-snug">{p.name}</h3>
          <p className="mt-1 text-[14px] font-semibold tabular-nums">
            {p.sale_price ? <><span className="text-[#8A3B34]">{money(p.sale_price, p.currency)}</span> <span className="ml-1 font-normal text-ink/40 line-through">{money(p.price, p.currency)}</span></> : money(p.price, p.currency)}
          </p>
        </div>
      </div>
      <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-ink/55">{rec.reasons[0] ?? rec.wardrobeNote}</p>
      <div className="mt-3 flex items-center gap-1.5">
        <IconButton label="Like" active={active.includes('like')} onClick={() => onReact('like')} className="!h-9 !w-9"><Heart className="h-4 w-4" /></IconButton>
        <IconButton label="Save" active={active.includes('save')} onClick={() => onReact('save')} className="!h-9 !w-9"><Bookmark className="h-4 w-4" /></IconButton>
        <IconButton label="Not for me" onClick={() => onReact('reject')} className="!h-9 !w-9"><X className="h-4 w-4" /></IconButton>
        <IconButton label="Hide" onClick={() => onReact('hide')} className="!h-9 !w-9"><EyeOff className="h-4 w-4" /></IconButton>
        <a href={p.product_url} target="_blank" rel="noopener noreferrer sponsored" className="ml-auto inline-flex h-9 items-center gap-1 rounded-full px-3 text-[12px] font-semibold text-ink/70 hover:bg-stone">
          {p.is_sample ? 'Retailer' : `Shop ${r?.kind === 'brand' ? r.name : ''}`} <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
      <WhyModal rec={rec} open={open} onClose={() => setOpen(false)} />
    </article>
  );
}

export function WhyModal({ rec, open, onClose }: { rec: Scored; open: boolean; onClose: () => void }) {
  const p = rec.product;
  const images = useItemImages();
  const rows: [string, number][] = [['Personal style', rec.breakdown.style], ['Wardrobe fit', rec.breakdown.wardrobe], ['Budget', rec.breakdown.budget], ['Trend relevance', rec.breakdown.trend], ['Versatility', rec.breakdown.versatility]];
  return (
    <Modal open={open} onClose={onClose} title="Why this?" wide footer={
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-ink/50">{p.is_sample ? 'Sample listing for demonstration — price and stock not verified. Link opens the retailer’s men’s page.' : `${p.source === 'brand_feed' ? 'From the brand’s live catalogue' : 'From the retailer feed'} · released ${new Date(p.discovered_at).toLocaleDateString('en-GB')} · ${p.availability.replace('_', ' ')}.`}{p.sponsored && ' Sponsored placement — ranking is never affected by payment.'}</p>
        <a href={p.product_url} target="_blank" rel="noopener noreferrer sponsored"><Button size="sm">Go to {retailerById(p.retailer_id)?.name ?? 'retailer'} <ArrowUpRight className="h-4 w-4" /></Button></a>
      </div>
    }>
      <div className="grid gap-6 md:grid-cols-[240px_1fr]">
        <SmartImage src={p.image_url} alt={p.name} className="aspect-[3/4] rounded-2xl" />
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="label">{p.brand}</p>
              <h3 className="h-serif mt-1 text-3xl leading-tight">{p.name}</h3>
              <p className="mt-1 text-sm text-ink/60">{p.colour ? `${p.colour} · ` : ''}{p.category} · {money(p.sale_price ?? p.price, p.currency, 2)}</p>
            </div>
            <ScoreRing score={rec.score} size={58} />
          </div>
          <div className="mt-5 space-y-2.5">
            {rows.map(([l, v]) => (
              <div key={l} className="grid grid-cols-[120px_1fr_36px] items-center gap-3 text-[13px]"><span className="text-ink/65">{l}</span><Progress value={v} /><span className="text-right font-semibold tabular-nums">{Math.round(v * 100)}</span></div>
            ))}
          </div>
          <dl className="mt-5 space-y-3 text-sm">
            <div><dt className="font-semibold">Wardrobe</dt><dd className="text-ink/65">{rec.wardrobeNote}</dd></div>
            <div><dt className="font-semibold">Budget</dt><dd className="text-ink/65">{rec.budgetNote}</dd></div>
            <div><dt className="font-semibold">Trend context</dt><dd className="text-ink/65">{rec.trendNote}</dd></div>
            <div><dt className="font-semibold">Sizes</dt><dd className="text-ink/65">{p.sizes_verified?.length ? p.sizes_verified.join(', ') : 'Not verified — check on the retailer’s site.'}</dd></div>
          </dl>
          {rec.pairsWith.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-sm font-semibold">Pairs with what you own</p>
              <div className="flex gap-2">{rec.pairsWith.map((i) => <SmartImage key={i.id} src={images[i.id]?.[0]} alt={i.name} fallbackLabel={i.name} className="h-20 w-16 rounded-lg" />)}</div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

/** Editorial collage of an outfit's pieces. */
export function OutfitCollage({ items, className }: { items: WardrobeItem[]; className?: string }) {
  const images = useItemImages();
  const shown = items.slice(0, 5);
  if (!shown.length) return <div className={cx('rounded-xl2 bg-stone', className)} />;
  const [hero, ...rest] = shown;
  return (
    <div className={cx('grid grid-cols-3 grid-rows-2 gap-1.5 overflow-hidden rounded-xl2', className)}>
      <SmartImage src={images[hero.id]?.[0]} alt={hero.name} fallbackLabel={hero.name} className="col-span-2 row-span-2" />
      {rest.slice(0, 2).map((i) => <SmartImage key={i.id} src={images[i.id]?.[0]} alt={i.name} fallbackLabel={i.name} />)}
      {rest.length === 0 && <div className="row-span-2 bg-stone" />}
      {rest.length === 1 && <div className="bg-stone" />}
    </div>
  );
}

export function PremiumGate({ feature, children, compact }: { feature: PremiumFeature; children: React.ReactNode; compact?: boolean }) {
  const { isMember } = useData();
  if (isMember) return <>{children}</>;
  return (
    <div className={cx('relative overflow-hidden rounded-xl2 border border-ink/10 bg-ink text-paper', compact ? 'p-5' : 'p-7')}>
      <div className="flex items-start gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper/10"><Lock className="h-4 w-4" /></span>
        <div>
          <p className="h-serif text-2xl leading-tight">{PREMIUM_FEATURES[feature]}</p>
          <p className="mt-1.5 max-w-md text-sm text-paper/65">Part of FORM Intelligence — £5.99 a month or £59.99 a year. Your wardrobe, budget, calendar and feed stay free.</p>
          <Link href="/membership" className="mt-4 inline-flex"><Button variant="secondary" size="sm"><Crown className="h-4 w-4" /> See membership</Button></Link>
        </div>
      </div>
    </div>
  );
}
