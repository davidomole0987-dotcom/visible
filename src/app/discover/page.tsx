'use client';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowUpRight, Check, Plus, Radio } from 'lucide-react';
import { CATEGORIES } from '@/lib/types';
import { RETAILERS } from '@/lib/catalogue/retailers';
import { useData, useStyle } from '@/lib/data/store';
import { useRecommendations } from '@/lib/hooks';
import { img } from '@/lib/images';
import { Badge, Chip, PageHeader, Segmented, SmartImage, cx } from '@/components/ui';
import { ProductCard } from '@/components/commerce';

type View = 'foryou' | 'new' | 'sale' | 'trending';
const RETAILER_IMG: Record<string, string> = {
  cos: img.greyWall, arket: img.knit, uniqlo: img.foldedStack, zara: img.puffer, weekday: img.jeansRack, mango: img.whiteShirt, asos: img.rackColour,
  end: img.suedeJacket, flannels: img.whiteSneaker, selfridges: img.houndstooth, mrporter: img.watchWrist, reiss: img.suitJackets, abercrombie: img.clothesPile, ssense: img.blackSuitConcrete,
};

export default function Page() { return <Suspense><Discover /></Suspense>; }

function Discover() {
  const params = useSearchParams();
  const style = useStyle();
  const { upsertSingleton } = useData();
  const { scored, live, react, feedbackFor } = useRecommendations();
  const [view, setView] = useState<View>('foryou');
  const [cat, setCat] = useState<string | null>(params.get('category'));
  const [retailer, setRetailer] = useState<string | null>(null);
  const [maxPrice, setMaxPrice] = useState(800);
  const [status, setStatus] = useState<Record<string, string>>({});

  useEffect(() => { fetch('/api/integrations').then((r) => (r.ok ? r.json() : null)).then((j) => j?.retailers && setStatus(j.retailers)).catch(() => {}); }, []);
  const statusOf = (id: string) => status[id] ?? RETAILERS.find((r) => r.id === id)?.integration_status ?? 'not_connected';

  const following = style.favourite_retailers;
  const follow = (id: string) => upsertSingleton('style_preferences', { favourite_retailers: following.includes(id) ? following.filter((x) => x !== id) : [...following, id] });

  const list = useMemo(() => {
    let l = scored.filter((r) => (!cat || r.product.category === cat) && (!retailer || r.product.retailer_id === retailer) && (r.product.sale_price ?? r.product.price) <= maxPrice);
    if (view === 'new') l = [...l].sort((a, b) => b.product.discovered_at.localeCompare(a.product.discovered_at));
    if (view === 'sale') l = l.filter((r) => r.product.sale_price);
    if (view === 'trending') l = l.filter((r) => r.breakdown.trend >= 0.7).sort((a, b) => b.breakdown.trend - a.breakdown.trend);
    return l;
  }, [scored, cat, retailer, maxPrice, view]);

  return (
    <div>
      <PageHeader kicker="Discover" title={<>Shop smarter,<br /><em className="text-ink/45">not more.</em></>}
        intro="Every product is ranked against your style, what you already own, your budget, current trends and how much it would get worn. Commission never affects the order." />

      <section className="mb-12">
        <div className="mb-4 flex items-end justify-between"><h2 className="h-serif text-3xl">Retailers</h2><p className="text-[12px] text-ink/50">Following {following.length}</p></div>
        <div className="scroller">
          {RETAILERS.map((r) => {
            const st = statusOf(r.id);
            return (
              <article key={r.id} className={cx('relative w-[220px] overflow-hidden rounded-xl2 border transition', retailer === r.id ? 'border-ink' : 'border-mist/70')}>
                <button onClick={() => setRetailer(retailer === r.id ? null : r.id)} className="block w-full text-left">
                  <SmartImage src={RETAILER_IMG[r.id]} alt="" className="aspect-[4/3]" />
                  <div className="absolute inset-x-0 top-0 flex justify-between p-2.5"><Badge className="!bg-paper/90">{r.price_tier}</Badge></div>
                </button>
                <div className="bg-[#FBFAF7] p-3.5">
                  <div className="flex items-center justify-between gap-2"><h3 className="h-serif text-2xl leading-none">{r.name}</h3>
                    <button onClick={() => follow(r.id)} aria-label={following.includes(r.id) ? `Unfollow ${r.name}` : `Follow ${r.name}`} className={cx('flex h-8 w-8 items-center justify-center rounded-full border', following.includes(r.id) ? 'border-ink bg-ink text-paper' : 'border-mist')}>{following.includes(r.id) ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}</button>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[12px] text-ink/55">{r.blurb}</p>
                  <div className="mt-2.5 flex items-center justify-between text-[11px]">
                    <span className={cx('inline-flex items-center gap-1 font-semibold', st === 'live' ? 'text-[#3F5A2B]' : 'text-ink/45')}><Radio className="h-3 w-3" />{st === 'live' ? 'Live feed' : st === 'awaiting_credentials' ? 'Integration ready' : 'Not connected'}</span>
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 font-semibold link-underline">Visit <ArrowUpRight className="h-3 w-3" /></a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div className="sticky top-14 z-30 -mx-4 mb-6 space-y-3 border-b border-mist/60 bg-paper/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-10 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented<View> value={view} onChange={setView} options={[{ value: 'foryou', label: 'For you' }, { value: 'new', label: 'New in' }, { value: 'sale', label: 'Reductions' }, { value: 'trending', label: 'Trending' }]} />
          <label className="flex items-center gap-3 text-[13px]"><span className="text-ink/60">Up to <b className="tabular-nums text-ink">£{maxPrice}</b></span><input type="range" min={20} max={800} step={10} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-36 accent-ink" aria-label="Maximum price" /></label>
        </div>
        <div className="scroller !gap-2 !pb-0">
          <Chip active={!cat} onClick={() => setCat(null)}>All categories</Chip>
          {CATEGORIES.map((c) => <Chip key={c} active={cat === c} onClick={() => setCat(cat === c ? null : c)}>{c}</Chip>)}
        </div>
      </div>

      {!live && <p className="mb-6 rounded-xl bg-stone/60 px-4 py-3 text-[13px] text-ink/65">Showing <b>sample listings</b>: no retailer feed is connected yet, so FORM is not monitoring any retailer. Names and prices are illustrative and links open each retailer’s men’s page. Connect an affiliate feed in Settings to switch to live products.</p>}

      {list.length ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 xl:grid-cols-4">
          {list.map((r, i) => <ProductCard key={r.product.id} rec={r} active={feedbackFor(r.product.id)} onReact={(a) => react(r.product, a)} size={i < 2 && view === 'foryou' ? 'lg' : 'md'} />)}
        </div>
      ) : <p className="h-serif py-16 text-center text-3xl text-ink/45">Nothing here with these filters.</p>}
    </div>
  );
}
