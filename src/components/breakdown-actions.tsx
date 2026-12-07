'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Bookmark, Check, ScanFace, Shirt } from 'lucide-react';
import { useData, useItemImages } from '@/lib/data/store';
import { toCategory, wardrobeMatches } from '@/lib/breakdown/wardrobe-match';
import type { BreakdownItem } from '@/lib/breakdown/types';
import { SmartImage, cx } from '@/components/ui';

/** Inside the app the per-piece buttons do real things: check your wardrobe, save and track the price. */
export function InAppActions({ item }: { item: BreakdownItem }) {
  const { data, add, toast } = useData();
  const images = useItemImages();
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const owned = useMemo(() => wardrobeMatches(item, data.wardrobe_items), [item, data.wardrobe_items]);
  const top = item.verified?.url ? { title: item.name, link: item.verified.url, source: item.verified.store, price: Number(String(item.verified.price ?? '').replace(/[^\d.]/g, '')) || null, thumbnail: item.matches[0]?.thumbnail ?? null } : item.matches[0];
  const alreadySaved = saved || (top ? data.wishlist_items.some((w) => w.product_url === top.link) : false);

  async function save() {
    if (!top || alreadySaved) return;
    await add('wishlist_items', {
      product_id: null, name: item.name, brand: item.brand, retailer: top.source, current_price: top.price ?? null, target_price: top.price ? Math.round(top.price * 0.85) : null,
      image_url: top.thumbnail ?? null, product_url: top.link, priority: 'medium', category: toCategory(item), size_preference: null, alert_price_drop: true, alert_back_in_stock: true,
    });
    setSaved(true);
    toast('Saved. We’ll watch the price for you.');
  }

  return (
    <div className="mt-3 border-t border-ink/[0.06] pt-3">
      <div className="flex flex-wrap gap-1.5">
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className={cx('inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold shadow-[0_0_0_0.5px_rgba(20,20,30,0.08)] transition', open ? 'bg-ink text-white' : 'bg-white/80 text-ink/75 hover:bg-white')}>
          <Shirt className="h-3.5 w-3.5" strokeWidth={1.8} />In my wardrobe{owned.length ? ` (${owned.length})` : ''}
        </button>
        <button onClick={save} disabled={!top || alreadySaved} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/80 px-3 text-[12px] font-semibold text-ink/75 shadow-[0_0_0_0.5px_rgba(20,20,30,0.08)] transition hover:bg-white disabled:opacity-60">
          {alreadySaved ? <Check className="h-3.5 w-3.5" strokeWidth={2.2} /> : <Bookmark className="h-3.5 w-3.5" strokeWidth={1.8} />}{alreadySaved ? 'Saved, price tracked' : 'Save and track price'}
        </button>
        <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/40 px-3 text-[12px] font-semibold text-ink/40"><ScanFace className="h-3.5 w-3.5" strokeWidth={1.8} />Try it on me, soon</span>
      </div>
      {open && (
        <div className="mt-3 rounded-[14px] bg-white/70 p-3">
          {owned.length ? (<>
            <p className="text-[12.5px] font-semibold">{owned.some((o) => o.sameColour) ? 'You already own something close' : 'Same kind of piece in your wardrobe'}</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {owned.map(({ item: w, sameColour }) => (
                <Link key={w.id} href={`/wardrobe?item=${w.id}`} className="group">
                  <SmartImage src={images[w.id]?.[0]} alt={w.name} fallbackLabel={w.name} className="aspect-[4/5] !rounded-[10px]" />
                  <p className="mt-1 line-clamp-1 text-[11.5px] font-medium">{w.name}</p>
                  {sameColour && <p className="text-[10.5px] text-ink/45">Same colour</p>}
                </Link>
              ))}
            </div>
            <p className="mt-2 text-[12px] text-ink/50">Wear what you’ve got, or save the new one if it’s different enough.</p>
          </>) : (
            <p className="text-[12.5px] text-ink/60">Nothing like this in your wardrobe yet. It would fill a gap. <Link href="/wardrobe?add=1" className="font-semibold text-ink underline underline-offset-4">Add pieces</Link></p>
          )}
        </div>
      )}
    </div>
  );
}
