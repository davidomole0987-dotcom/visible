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
      <header className="mb-10 grid overflow-hidden rounded-xl2 bg-stone/60 lg:grid-cols-2">
        <div className="flex flex-col justify-center p-8 sm:p-12">
          <p className="label">Shop <Wordmark className="text-[15px] normal-case tracking-normal" /></p>
          <h1 className="h-serif mt-4 text-display">Edited, not endless.</h1>
          <p className="mt-4 max-w-md text-[15px] text-ink/65">A short list of what’s worth buying, filtered through what you already own. <b className="font-semibold text-ink">Independent picks</b> are chosen on merit. <b className="font-semibold text-ink">Paid placements</b> are always labelled and never change the order.</p>
          {!live && <p className="mt-4 text-[12px] text-ink/50">Sample listings until retailer feeds are live.</p>}
        </div>
        {featured && (
          <a href={featured.product.product_url} target="_blank" rel="noopener noreferrer sponsored" className="group relative min-h-[380px]">
            <SmartImage src={featured.product.image_url} alt={featured.product.name} className="absolute inset-0 h-full w-full" imgClassName="group-hover:scale-[1.02]" />
            <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-paper/95 p-4 backdrop-blur">
              <div className="flex items-center gap-2"><Badge tone="dark">Featured · Independent pick</Badge>{featured.product.is_sample && <SampleBadge />}</div>
              <div className="mt-2 flex items-end justify-between gap-3"><div><p className="text-[11px] font-semibold wide uppercase tracking-[0.12em] text-ink/45">{featured.product.brand}</p><p className="h-serif text-2xl leading-tight">{featured.product.name}</p></div><span className="flex items-center gap-1 font-semibold">{gbp(featured.product.sale_price ?? featured.product.price)} <ArrowUpRight className="h-4 w-4" /></span></div>
            </div>
          </a>
        )}
      </header>

      <div className="space-y-14">
        {edits.filter((e) => e.items.length).map((e, idx) => (
          <section key={e.id}>
            <div className={cx('mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between', idx % 2 && 'sm:flex-row-reverse sm:text-right')}>
              <h2 className="h-serif text-[clamp(2rem,3.4vw,3rem)] leading-none">{e.title}</h2>
              <p className="max-w-sm text-[13px] text-ink/55">{e.blurb}</p>
            </div>
            <div className="scroller">{e.items.map((r) => <ProductCard key={r.product.id} rec={r} active={feedbackFor(r.product.id)} onReact={(a) => react(r.product, a)} className="w-[220px] sm:w-[250px]" />)}</div>
          </section>
        ))}

        <section className="grid overflow-hidden rounded-xl2 bg-ink text-paper md:grid-cols-[1fr_1.2fr]">
          <SmartImage src={img.serumShelf} alt="" className="min-h-[280px]" />
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <p className="text-[11px] font-semibold wide uppercase tracking-[0.16em] text-paper/50">Coming soon</p>
            <h2 className="h-serif mt-3 text-[clamp(2.2rem,4vw,3.4rem)] leading-none">FORM own-label.</h2>
            <p className="mt-4 max-w-md text-[15px] text-paper/70">A small run of FORM essentials and grooming is in development. The shop is built to connect to Shopify when it launches — nothing is for sale yet.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
