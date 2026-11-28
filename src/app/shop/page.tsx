'use client';
import { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useRecommendations } from '@/lib/hooks';
import type { Scored } from '@/lib/engine/recommend';
import { img } from '@/lib/images';
import { Badge, SampleBadge, SmartImage, cx, gbp } from '@/components/ui';
import { ProductCard } from '@/components/commerce';
import { Wordmark } from '@/components/shell';

export default function ShopPage() {
  const { scored, react, feedbackFor, live } = useRecommendations();
  const edits = useMemo(() => {
    const by = (f: (r: Scored) => boolean, n = 8) => scored.filter(f).slice(0, n);
    return [
      { id: 'essentials', title: 'Essentials under £100', blurb: 'The pieces that do the most work, chosen for your wardrobe gaps first.', items: by((r) => (r.product.sale_price ?? r.product.price) < 100 && r.product.versatility >= 0.85) },
      { id: 'brown', title: 'The brown edit', blurb: 'Chocolate, tobacco and camel — this season’s neutral.', items: by((r) => r.product.trend_tags.includes('Chocolate & brown')) },
      { id: 'footwear', title: 'Footwear', blurb: 'From clean trainers to Chelsea boots.', items: by((r) => r.product.category === 'Trainers' || r.product.category === 'Shoes & boots') },
      { id: 'tailoring', title: 'Wedding-guest tailoring', blurb: 'For the season’s invitations.', items: by((r) => r.product.category === 'Suits & formalwear' || r.product.category === 'Shirts' || (r.product.category === 'Accessories' && r.product.aesthetic.includes('classic'))) },
      { id: 'accessories', title: 'Accessories', blurb: 'Small details, outsized effect.', items: by((r) => r.product.category === 'Accessories' || r.product.category === 'Bags') },
    ];
  }, [scored]);
  const featured = scored.find((r) => r.label === 'Made for You' && !r.product.sponsored) ?? scored[0];

  return (
    <div>
      <header className="mb-20 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="flex flex-col justify-center">
          <p className="label">Shop DVYZE</p>
          <h1 className="h-serif mt-4 text-display">Edited, not endless.</h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink/60">A short list of what’s worth buying, filtered through what you already own. <span className="text-ink">Independent picks</span> are chosen on merit. <span className="text-ink">Paid placements</span> are always labelled and never change the order.</p>
          {!live && <p className="mt-4 text-[12px] text-ink/50">Sample listings until retailer feeds are live.</p>}
        </div>
        {featured && (
          <a href={featured.product.product_url} target="_blank" rel="noopener noreferrer sponsored" className="group relative block">
            <SmartImage src={featured.product.image_url} alt={featured.product.name} className="aspect-[4/5]" imgClassName="group-hover:scale-[1.015]" />
            <div className="mt-4">
              <p className="label">Featured · independent pick{featured.product.is_sample ? ' · sample' : ''}</p>
              <div className="mt-2 flex items-end justify-between gap-3"><div><p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink/45">{featured.product.brand}</p><p className="h-serif text-[22px] leading-tight">{featured.product.name}</p></div><span className="flex items-center gap-1 tabular-nums">{gbp(featured.product.sale_price ?? featured.product.price)} <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></span></div>
            </div>
          </a>
        )}
      </header>

      <div className="space-y-24">
        {edits.filter((e) => e.items.length).map((e, idx) => (
          <section key={e.id}>
            <div className="mb-6 flex flex-col gap-2 border-b border-mist pb-4 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="h-serif text-[clamp(1.75rem,2.6vw,2.25rem)] leading-none">{e.title}</h2>
              <p className="max-w-sm text-[13px] text-ink/50">{e.blurb}</p>
            </div>
            <div className="scroller">{e.items.map((r) => <ProductCard key={r.product.id} rec={r} active={feedbackFor(r.product.id)} onReact={(a) => react(r.product, a)} className="w-[220px] sm:w-[250px]" />)}</div>
          </section>
        ))}

        <section className="grid gap-10 border-t border-mist pt-12 md:grid-cols-[1fr_1.2fr] md:gap-14">
          <SmartImage src={img.serumShelf} alt="" className="aspect-[4/3]" />
          <div className="flex flex-col justify-center">
            <p className="label">Coming soon</p>
            <h2 className="h-serif mt-4 text-[clamp(2rem,3.4vw,2.75rem)] leading-none">DVYZE own-label</h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink/60">A small run of DVYZE essentials and grooming is in development. The shop is built to connect to Shopify when it launches — nothing is for sale yet.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
