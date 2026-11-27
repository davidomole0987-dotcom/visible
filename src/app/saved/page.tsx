'use client';
import { useMemo, useState } from 'react';
import { ArrowUpRight, Bell, BellOff, Plus, Trash2, Target } from 'lucide-react';
import type { WishlistItem } from '@/lib/types';
import { CATEGORIES } from '@/lib/types';
import { useData } from '@/lib/data/store';
import { img } from '@/lib/images';
import { Badge, Button, Chip, EmptyState, Field, Modal, PageHeader, SampleBadge, SmartImage, cx, fmtDate, gbp } from '@/components/ui';
import { PremiumGate } from '@/components/commerce';

const PRI = { high: 0, medium: 1, low: 2 } as const;

export default function SavedPage() {
  const { data, update, remove, toast } = useData();
  const [filter, setFilter] = useState<'all' | WishlistItem['priority']>('all');
  const [editing, setEditing] = useState<WishlistItem | null>(null);
  const [adding, setAdding] = useState(false);
  const list = useMemo(() => [...data.wishlist_items].filter((w) => filter === 'all' || w.priority === filter).sort((a, b) => PRI[a.priority] - PRI[b.priority]), [data.wishlist_items, filter]);
  const total = data.wishlist_items.reduce((s, w) => s + Number(w.current_price ?? 0), 0);
  const notes = [...data.notifications].sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''));

  return (
    <div>
      <PageHeader kicker="Saved" title={<>The shortlist.</>} intro={`${data.wishlist_items.length} pieces · ${gbp(total)} if you bought everything (please don’t).`}
        actions={<Button onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Add item</Button>} />

      <div className="mb-6 flex flex-wrap gap-2">{(['all', 'high', 'medium', 'low'] as const).map((p) => <Chip key={p} active={filter === p} onClick={() => setFilter(p)}><span className="capitalize">{p === 'all' ? 'All' : `${p} priority`}</span></Chip>)}</div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {!list.length ? <EmptyState image={img.rackWall} title="Nothing saved" body="Bookmark products in Discover or paste a link here to track it." action={<Button onClick={() => setAdding(true)}>Add an item</Button>} /> : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">
              {list.map((w) => {
                const atTarget = w.target_price != null && w.current_price != null && Number(w.current_price) <= Number(w.target_price);
                return (
                  <article key={w.id} className="group">
                    <button onClick={() => setEditing(w)} className="relative block w-full overflow-hidden rounded-xl2 text-left">
                      <SmartImage src={w.image_url} alt={w.name} fallbackLabel={w.name} className="aspect-[3/4]" imgClassName="group-hover:scale-[1.03]" />
                      <div className="absolute left-2.5 top-2.5 flex gap-1.5"><Badge tone={w.priority === 'high' ? 'dark' : 'neutral'} className="capitalize">{w.priority}</Badge>{atTarget && <Badge tone="good">At target</Badge>}</div>
                      {w.is_sample && <SampleBadge className="absolute bottom-2.5 left-2.5" />}
                    </button>
                    <p className="mt-2.5 text-[11px] font-semibold wide uppercase tracking-[0.12em] text-ink/45">{w.brand ?? w.retailer}</p>
                    <p className="text-[14px] font-medium leading-snug">{w.name}</p>
                    <div className="mt-1 flex items-baseline gap-2"><span className="font-semibold tabular-nums">{gbp(w.current_price, 2)}</span>{w.target_price && <span className="flex items-center gap-1 text-[12px] text-ink/50"><Target className="h-3 w-3" />{gbp(w.target_price)}</span>}</div>
                    <div className="mt-2 flex items-center gap-1">
                      {w.product_url && <a href={w.product_url} target="_blank" rel="noopener noreferrer sponsored" className="inline-flex h-8 items-center gap-1 rounded-full bg-stone px-3 text-[12px] font-semibold">Shop <ArrowUpRight className="h-3 w-3" /></a>}
                      <button aria-label="Remove" onClick={() => { remove('wishlist_items', w.id); toast('Removed from saved'); }} className="ml-auto rounded-full p-2 text-ink/35 hover:bg-stone hover:text-ink"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <PremiumGate feature="priceAlerts" compact>
            <section className="card-solid p-5">
              <div className="flex items-center gap-2"><Bell className="h-4 w-4" /><h2 className="h-serif text-2xl">Alerts</h2></div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink/55">Price drops, restocks and size availability are checked when a retailer feed is connected. FORM never guesses stock — with no live feed, there are no alerts.</p>
              <ul className="mt-4 divide-y divide-mist/70">{notes.length ? notes.slice(0, 8).map((n) => (
                <li key={n.id} className={cx('py-3 text-sm', !n.read && 'font-medium')}><button className="text-left" onClick={() => update('notifications', n.id, { read: true })}>{n.title}<span className="block text-[12px] font-normal text-ink/45">{n.body} {fmtDate(n.created_at, { day: 'numeric', month: 'short' })}</span></button></li>
              )) : <li className="py-3 text-[13px] text-ink/50">No alerts yet.</li>}</ul>
            </section>
          </PremiumGate>
          <section className="card p-5 text-[13px] text-ink/65">
            <p className="font-semibold text-ink">Watching</p>
            <p className="mt-1">{data.wishlist_items.filter((w) => w.alert_price_drop).length} for price drops · {data.wishlist_items.filter((w) => w.alert_back_in_stock).length} for restocks</p>
          </section>
        </aside>
      </div>

      {editing && <EditModal w={editing} onClose={() => setEditing(null)} />}
      <AddModal open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}

function EditModal({ w, onClose }: { w: WishlistItem; onClose: () => void }) {
  const { update, toast } = useData();
  const [f, setF] = useState(w);
  return (
    <Modal open onClose={onClose} title={w.name} footer={<div className="flex justify-end"><Button onClick={async () => { const { id, created_at, updated_at, user_id, ...patch } = f; void id; void created_at; void updated_at; void user_id; await update('wishlist_items', w.id, { ...patch, target_price: f.target_price ? Number(f.target_price) : null }); toast('Saved'); onClose(); }}>Save</Button></div>}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Current price (£)" hint={w.is_sample ? 'Sample — not a verified price' : undefined}><input className="input" value={f.current_price ?? ''} onChange={(e) => setF({ ...f, current_price: e.target.value ? Number(e.target.value) : null })} inputMode="decimal" /></Field>
          <Field label="Target price (£)"><input className="input" value={f.target_price ?? ''} onChange={(e) => setF({ ...f, target_price: e.target.value ? Number(e.target.value) : null })} inputMode="decimal" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Priority"><select className="input" value={f.priority} onChange={(e) => setF({ ...f, priority: e.target.value as WishlistItem['priority'] })}><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></Field>
          <Field label="Size"><input className="input" value={f.size_preference ?? ''} onChange={(e) => setF({ ...f, size_preference: e.target.value })} /></Field>
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip active={f.alert_price_drop} onClick={() => setF({ ...f, alert_price_drop: !f.alert_price_drop })}>{f.alert_price_drop ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />} Price drops</Chip>
          <Chip active={f.alert_back_in_stock} onClick={() => setF({ ...f, alert_back_in_stock: !f.alert_back_in_stock })}>{f.alert_back_in_stock ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />} Back in stock</Chip>
        </div>
      </div>
    </Modal>
  );
}

function AddModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { add, toast } = useData();
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ name: '', brand: '', retailer: '', price: '', url: '', image: '', category: 'Shirts' });
  const fetchMeta = async () => {
    if (!f.url) return;
    setBusy(true);
    try {
      const r = await fetch('/api/import-url', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: f.url }) });
      const j = await r.json();
      if (r.ok) setF((x) => ({ ...x, name: j.name ?? x.name, brand: j.brand ?? x.brand, price: j.price ? String(j.price) : x.price, image: j.image ?? x.image, category: j.category ?? x.category }));
      else toast(j.error ?? 'Couldn’t read that page — fill it in below', 'error');
    } catch { toast('Couldn’t read that page — fill it in below', 'error'); } finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title="Save an item" footer={<div className="flex justify-end"><Button onClick={async () => {
      if (!f.name.trim()) { toast('Add a name', 'error'); return; }
      await add('wishlist_items', { product_id: null, name: f.name.trim(), brand: f.brand || null, retailer: f.retailer || null, current_price: f.price ? Number(f.price) : null, target_price: null, image_url: f.image || null, product_url: f.url || null, priority: 'medium', category: f.category, size_preference: null, alert_price_drop: true, alert_back_in_stock: true });
      toast('Saved'); setF({ name: '', brand: '', retailer: '', price: '', url: '', image: '', category: 'Shirts' }); onClose();
    }}>Save</Button></div>}>
      <div className="space-y-4">
        <Field label="Product link"><div className="flex gap-2"><input className="input" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} placeholder="https://" /><Button variant="secondary" onClick={fetchMeta} loading={busy} disabled={!f.url}>Fetch</Button></div></Field>
        <Field label="Name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Brand"><input className="input" value={f.brand} onChange={(e) => setF({ ...f, brand: e.target.value })} /></Field><Field label="Price (£)"><input className="input" inputMode="decimal" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></Field></div>
        <div className="grid grid-cols-2 gap-3"><Field label="Retailer"><input className="input" value={f.retailer} onChange={(e) => setF({ ...f, retailer: e.target.value })} /></Field><Field label="Category"><select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field></div>
      </div>
    </Modal>
  );
}
