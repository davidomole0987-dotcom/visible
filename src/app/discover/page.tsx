'use client';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowUpRight, Check, Plus, Radio } from 'lucide-react';
import type { Retailer } from '@/lib/types';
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
  buckmason: img.tanJacketWall, ald: img.tieStreet, vivet: img.leatherJacket, represent: img.hoodiePost,
};

export default function Page() { return <Suspense><Discover /></Suspense>; }

function Discover() {
  const params = useSearchParams();
  const style = useStyle();
  const { upsertSingleton } = useData();
  const { scored, live, sources, refreshed_at, react, feedbackFor } = useRecommendations();
  const [view, setView] = useState<View>('foryou');
  const [cat, setCat] = useState<string | null>(params.get('category'));
  const [retailer, setRetailer] = useState<string | null>(null);
  const [maxPrice, setMaxPrice] = useState(800);
  const [status, setStatus] = useState<Record<string, string>>({});

  useEffect(() => { fetch('/api/integrations').then((r) => (r.ok ? r.json() : null)).then((j) => j?.retailers && setStatus(j.retailers)).catch(() => {}); }, []);
  const statusOf = (id: string) => (sources?.[id]?.status === 'live' ? 'live' : status[id] ?? RETAILERS.find((r) => r.id === id)?.integration_status ?? 'not_connected');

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

      <Directory title="Retailers" list={RETAILERS.filter((r) => r.kind === 'retailer')} following={following} follow={follow} active={retailer} setActive={setRetailer} statusOf={statusOf} />
      <Directory title="Brands" list={RETAILERS.filter((r) => r.kind === 'brand')} following={following} follow={follow} active={retailer} setActive={setRetailer} statusOf={statusOf} />

      <div className="sticky top-16 z-30 mb-6 space-y-3 rounded-[20px] border border-white/80 bg-white/70 p-3 shadow-[0_0_0_0.5px_rgba(20,20,30,0.05)] backdrop-blur-xl lg:top-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented<View> value={view} onChange={setView} options={[{ value: 'foryou', label: 'For you' }, { value: 'new', label: 'New in' }, { value: 'sale', label: 'Reductions' }, { value: 'trending', label: 'Trending' }]} />
          <label className="flex items-center gap-3 text-[13px]"><span className="text-ink/60">Up to <b className="tabular-nums text-ink">£{maxPrice}</b></span><input type="range" min={20} max={800} step={10} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-36 accent-ink" aria-label="Maximum price" /></label>
        </div>
        <div className="scroller !gap-2 !pb-0">
          <Chip active={!cat} onClick={() => setCat(null)}>All categories</Chip>
          {CATEGORIES.map((c) => <Chip key={c} active={cat === c} onClick={() => setCat(cat === c ? null : c)}>{c}</Chip>)}
        </div>
      </div>

      {live && refreshed_at && <p className="mb-6 text-[12px] text-ink/50">Live products from {Object.entries(sources ?? {}).filter(([, v]) => v.status === 'live').map(([k]) => RETAILERS.find((r) => r.id === k)?.name ?? k).join(', ')} · refreshed {new Date(refreshed_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · updates every 6 hours. Other retailers show labelled samples until their feeds connect.</p>}
      {!live && <p className="mb-6 rounded-xl bg-stone/60 px-4 py-3 text-[13px] text-ink/65">Showing <b>sample listings</b>: no retailer feed is connected yet, so DVYZE is not monitoring any retailer. Names and prices are illustrative and links open each retailer’s men’s page. Connect an affiliate feed in Settings to switch to live products.</p>}

      {list.length ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 xl:grid-cols-4">
          {list.map((r, i) => <ProductCard key={r.product.id} rec={r} active={feedbackFor(r.product.id)} onReact={(a) => react(r.product, a)} size={i < 2 && view === 'foryou' ? 'lg' : 'md'} />)}
        </div>
      ) : <p className="h-serif py-16 text-center text-3xl text-ink/45">Nothing here with these filters.</p>}
    </div>
  );
}

function Directory({ title, list, following, follow, active, setActive, statusOf }: { title: string; list: Retailer[]; following: string[]; follow: (id: string) => void; active: string | null; setActive: (id: string | null) => void; statusOf: (id: string) => string }) {
  return (
    <section className="mb-16">
      <div className="mb-6 flex items-end justify-between border-b border-mist pb-3"><h2 className="statement text-[24px] sm:text-[28px]">{title}</h2><p className="text-[12px] text-ink/45">{list.filter((r) => following.includes(r.id)).length} followed</p></div>
      <div className="scroller">
        {list.map((r, i) => {
          const st = statusOf(r.id);
          return (
            <article key={r.id} className="relative w-[200px] sm:w-[232px]">
              <button onClick={() => setActive(active === r.id ? null : r.id)} className="group relative block w-full text-left" aria-label={`Show ${r.name} products`}>
                <SmartImage src={RETAILER_IMG[r.id]} alt="" className={cx('aspect-[4/5] transition-opacity', active && active !== r.id && 'opacity-50')} imgClassName="group-hover:scale-[1.025]" />
                {r.logo_url
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={r.logo_url} alt={r.name} className="mt-4 h-6 object-contain" />
                  : <span className={cx('mt-4 block statement text-[20px]', active === r.id && 'underline decoration-1 underline-offset-[6px]')}>{r.name}</span>}
                <span className="mt-1.5 flex items-center gap-2 text-[11px] text-ink/45"><span>{r.price_tier}</span><span className="text-ink/20">·</span><span className={cx('inline-flex items-center gap-1', st === 'live' && 'text-[#435636]')}><Radio className="h-3 w-3" strokeWidth={1.5} />{st === 'live' ? 'Live feed' : st === 'awaiting_credentials' ? 'Feed ready' : 'Not connected'}</span></span>
              </button>
              <div className="mt-2 flex items-start justify-between gap-2">
                <p className="line-clamp-2 text-[12px] leading-snug text-ink/50">{r.blurb}</p>
                <div className="flex shrink-0 items-center gap-1">
                  <a href={r.url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${r.name}`} className="flex h-8 w-8 items-center justify-center text-ink/45 hover:text-ink"><ArrowUpRight className="h-4 w-4" strokeWidth={1.5} /></a>
                  <button onClick={() => follow(r.id)} aria-label={following.includes(r.id) ? `Unfollow ${r.name}` : `Follow ${r.name}`} className={cx('flex h-8 w-8 items-center justify-center', following.includes(r.id) ? 'text-ink' : 'text-ink/45 hover:text-ink')}>{following.includes(r.id) ? <Check className="h-4 w-4" strokeWidth={1.5} /> : <Plus className="h-4 w-4" strokeWidth={1.5} />}</button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
