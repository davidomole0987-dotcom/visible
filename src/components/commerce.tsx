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
      <button onClick={() => setOpen(true)} className="relative block overflow-hidden rounded-[10px] text-left transition-shadow duration-500 hover:shadow-[0_24px_50px_-30px_rgba(40,40,60,0.45)]" aria-label={`Why ${p.name} was recommended`}>
        <SmartImage src={p.image_url} alt={p.name} fallbackLabel={p.name} className={cx('w-full', size === 'lg' ? 'aspect-[4/5]' : 'aspect-[3/4]')} imgClassName="group-hover:scale-[1.025]" />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span className="flex flex-wrap gap-1">
            {rec.label !== 'Worth a Look' && <Badge tone={rec.label === 'Good Deal' ? 'good' : 'neutral'}>{rec.label}</Badge>}
            {p.sponsored && <Badge tone="warn">Sponsored</Badge>}
          </span>
          <ScoreRing score={rec.score} />
        </div>
        {p.is_sample && <SampleBadge className="absolute bottom-3 left-3" />}
        {p.source === 'brand_feed' && <span className="absolute bottom-3 left-3"><Badge>{p.availability === 'out_of_stock' ? 'Sold out' : p.availability === 'low_stock' ? 'Low stock' : 'In stock'}</Badge></span>}
      </button>
      <div className="mt-4 min-w-0">
        <p className="label !text-[10px]">{p.brand}{r && r.name !== p.brand ? ` · ${r.name}` : ''}</p>
        <h3 className="mt-1.5 line-clamp-1 text-[14px] leading-snug">{p.name}</h3>
        <p className="mt-1 text-[13.5px] tabular-nums text-ink/70">
          {p.sale_price ? <><span className="text-[#7E3A31]">{money(p.sale_price, p.currency)}</span> <span className="ml-1 text-ink/35 line-through">{money(p.price, p.currency)}</span></> : money(p.price, p.currency)}
        </p>
        <p className="mt-2 line-clamp-1 text-[13px] text-ink/45">{rec.reasons[0] ?? rec.wardrobeNote}</p>
      </div>
      <div className="-ml-2.5 mt-2 flex items-center">
        <IconButton label="Like" active={active.includes('like')} onClick={() => onReact('like')} className="!h-9 !w-9"><Heart className="h-[15px] w-[15px]" strokeWidth={1.5} fill={active.includes('like') ? 'currentColor' : 'none'} /></IconButton>
        <IconButton label="Save" active={active.includes('save')} onClick={() => onReact('save')} className="!h-9 !w-9"><Bookmark className="h-[15px] w-[15px]" strokeWidth={1.5} fill={active.includes('save') ? 'currentColor' : 'none'} /></IconButton>
        <IconButton label="Not for me" onClick={() => onReact('reject')} className="!h-9 !w-9"><X className="h-[15px] w-[15px]" strokeWidth={1.5} /></IconButton>
        <IconButton label="Hide" onClick={() => onReact('hide')} className="!h-9 !w-9"><EyeOff className="h-[15px] w-[15px]" strokeWidth={1.5} /></IconButton>
        <a href={p.product_url} target="_blank" rel="noopener noreferrer sponsored" className="ml-auto inline-flex h-9 items-center gap-1 text-[12px] text-ink/55 hover:text-ink">
          {p.is_sample ? 'Retailer' : 'Shop'} <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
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
        <p className="text-[12px] text-ink/50">{p.is_sample ? 'Sample listing for demonstration — price and stock not verified. Link opens the retailer’s men’s page.' : `${p.source === 'brand_feed' ? 'From the brand’s live catalogue' : 'From the retailer feed'} · released ${new Date(p.discovered_at).toLocaleDateString('en-GB')} · ${p.availability.replace('_', ' ')}.`}{p.sponsored && ' Sponsored placement — ranking is never affected by payment.'}</p>
        <a href={p.product_url} target="_blank" rel="noopener noreferrer sponsored"><Button size="sm">Go to {retailerById(p.retailer_id)?.name ?? 'retailer'} <ArrowUpRight className="h-4 w-4" /></Button></a>
      </div>
    }>
      <div className="grid gap-6 md:grid-cols-[240px_1fr]">
        <SmartImage src={p.image_url} alt={p.name} className="aspect-[3/4]" />
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="label">{p.brand}</p>
              <h3 className="h-serif mt-2 text-[28px] leading-tight">{p.name}</h3>
              <p className="mt-1 text-[13.5px] text-ink/60">{p.colour ? `${p.colour} · ` : ''}{p.category} · {money(p.sale_price ?? p.price, p.currency, 2)}</p>
            </div>
            <ScoreRing score={rec.score} size={58} />
          </div>
          <div className="mt-5 space-y-2.5">
            {rows.map(([l, v]) => (
              <div key={l} className="grid grid-cols-[120px_1fr_36px] items-center gap-4 text-[13px]"><span className="text-ink/55">{l}</span><Progress value={v} /><span className="text-right font-medium tabular-nums">{Math.round(v * 100)}</span></div>
            ))}
          </div>
          <dl className="mt-6 space-y-4 border-t border-mist pt-5 text-[13.5px]">
            <div><dt className="label mb-1">Wardrobe</dt><dd className="text-ink/65">{rec.wardrobeNote}</dd></div>
            <div><dt className="label mb-1">Budget</dt><dd className="text-ink/65">{rec.budgetNote}</dd></div>
            <div><dt className="label mb-1">Trend context</dt><dd className="text-ink/65">{rec.trendNote}</dd></div>
            <div><dt className="label mb-1">Sizes</dt><dd className="text-ink/65">{p.sizes_verified?.length ? p.sizes_verified.join(', ') : 'Not verified — check on the retailer’s site.'}</dd></div>
          </dl>
          {rec.pairsWith.length > 0 && (
            <div className="mt-5">
              <p className="label mb-3">Pairs with what you own</p>
              <div className="flex gap-2">{rec.pairsWith.map((i) => <SmartImage key={i.id} src={images[i.id]?.[0]} alt={i.name} fallbackLabel={i.name} className="h-20 w-16" />)}</div>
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
  if (!shown.length) return <div className={cx('bg-stone', className)} />;
  const [hero, ...rest] = shown;
  return (
    <div className={cx('grid grid-cols-3 grid-rows-2 gap-1 overflow-hidden rounded-[10px] [&>div]:rounded-none', className)}>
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
    <div className={cx('glass', compact ? 'p-6' : 'p-8')}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-md">
          <p className="label flex items-center gap-2"><Lock className="h-3 w-3" strokeWidth={1.5} /> DVYZE Intelligence</p>
          <p className="h-serif mt-3 text-[26px] leading-tight">{PREMIUM_FEATURES[feature]}</p>
          <p className="mt-2 text-[13.5px] text-ink/55">£5.99 a month or £59.99 a year. Your wardrobe, budget, calendar and feed stay free.</p>
        </div>
        <Link href="/membership" className="shrink-0"><Button variant="secondary" size="sm"><Crown className="h-3.5 w-3.5" strokeWidth={1.5} /> See membership</Button></Link>
      </div>
    </div>
  );
}
