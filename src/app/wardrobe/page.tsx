'use client';
import Link from 'next/link';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, Search, Sparkles, Trash2, Pencil, Check, Layers, ExternalLink, CalendarPlus } from 'lucide-react';
import { CATEGORIES, SEASONS, OCCASION_TAGS, type WardrobeItem, type Outfit } from '@/lib/types';
import { useData, useItemImages } from '@/lib/data/store';
import { analyseWardrobe, costPerWear } from '@/lib/engine/wardrobe';
import { family, FAMILY_SWATCH } from '@/lib/engine/colour';
import { img } from '@/lib/images';
import { Badge, Button, Chip, EmptyState, Field, Modal, PageHeader, Progress, SampleBadge, Segmented, SmartImage, cx, fmtDate, gbp } from '@/components/ui';
import { ItemForm } from '@/components/item-form';
import { OutfitCollage, PremiumGate } from '@/components/commerce';
import { OutfitBuilder } from '@/components/outfit-builder';

type Sort = 'recent' | 'most' | 'least' | 'price' | 'cpw' | 'az';
type Tab = 'pieces' | 'outfits' | 'intel';

export default function Page() { return <Suspense><Wardrobe /></Suspense>; }

function Wardrobe() {
  const params = useSearchParams();
  const router = useRouter();
  const { data } = useData();
  const images = useItemImages();
  const [tab, setTab] = useState<Tab>((params.get('tab') as Tab) ?? 'pieces');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(params.get('category'));
  const [season, setSeason] = useState<string | null>(null);
  const [occ, setOcc] = useState<string | null>(null);
  const [colour, setColour] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>('recent');
  const [formOpen, setFormOpen] = useState(params.get('add') === '1');
  const [editing, setEditing] = useState<WardrobeItem | null>(null);
  const [viewing, setViewing] = useState<string | null>(params.get('item'));
  const [builder, setBuilder] = useState<{ open: boolean; seed?: string[] }>({ open: false });

  useEffect(() => { if (params.get('item')) setViewing(params.get('item')); }, [params]);

  const items = data.wardrobe_items;
  const colours = useMemo(() => [...new Set(items.map((i) => family(i.colour)))], [items]);
  const filtered = useMemo(() => {
    const t = q.toLowerCase().trim();
    const list = items.filter((i) =>
      (!cat || i.category === cat) && (!season || i.seasons.includes(season)) && (!occ || i.occasions.includes(occ)) && (!colour || family(i.colour) === colour) &&
      (!t || `${i.name} ${i.brand ?? ''} ${i.colour ?? ''} ${i.category} ${i.notes ?? ''}`.toLowerCase().includes(t)));
    const s = [...list];
    if (sort === 'recent') s.sort((a, b) => (b.purchase_date ?? b.created_at ?? '').localeCompare(a.purchase_date ?? a.created_at ?? ''));
    if (sort === 'most') s.sort((a, b) => b.wear_count - a.wear_count);
    if (sort === 'least') s.sort((a, b) => a.wear_count - b.wear_count);
    if (sort === 'price') s.sort((a, b) => (b.purchase_price ?? 0) - (a.purchase_price ?? 0));
    if (sort === 'cpw') s.sort((a, b) => (costPerWear(a) ?? 1e9) - (costPerWear(b) ?? 1e9));
    if (sort === 'az') s.sort((a, b) => a.name.localeCompare(b.name));
    return s;
  }, [items, q, cat, season, occ, colour, sort]);

  const report = useMemo(() => analyseWardrobe(items), [items]);
  const current = items.find((i) => i.id === viewing) ?? null;
  const clearFilters = () => { setCat(null); setSeason(null); setOcc(null); setColour(null); setQ(''); };
  const closeView = () => { setViewing(null); if (params.get('item')) router.replace('/wardrobe'); };

  return (
    <div>
      <PageHeader kicker="My Wardrobe" title={<>Everything you own,<br /><em className="text-ink/45">in one place.</em></>}
        intro={`${items.length} pieces · ${gbp(report.value)} invested · ${report.avgCostPerWear ? `${gbp(report.avgCostPerWear, 2)} average cost per wear` : 'add prices to see cost per wear'}`}
        actions={<><Button variant="secondary" onClick={() => setBuilder({ open: true })}><Layers className="h-4 w-4" /> New outfit</Button><Button onClick={() => { setEditing(null); setFormOpen(true); }}><Plus className="h-4 w-4" /> Add piece</Button></>} />

      <div className="mb-6"><Segmented<Tab> value={tab} onChange={setTab} options={[{ value: 'pieces', label: `Pieces · ${items.length}` }, { value: 'outfits', label: `Outfits · ${data.outfit_combinations.length}` }, { value: 'intel', label: 'Intelligence' }]} /></div>

      {tab === 'pieces' && (
        <>
          <div className="sticky top-16 z-30 mb-6 space-y-3 rounded-[20px] border border-white/80 bg-white/70 p-3 shadow-[0_0_0_0.5px_rgba(20,20,30,0.05)] backdrop-blur-xl lg:top-6">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" /><input className="input !pl-10" placeholder="Search brand, colour, name…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search wardrobe" /></div>
              <div className="flex gap-2">
                <select className="input sm:w-44" value={season ?? ''} onChange={(e) => setSeason(e.target.value || null)} aria-label="Season"><option value="">All seasons</option>{SEASONS.map((s) => <option key={s}>{s}</option>)}</select>
                <select className="input sm:w-44" value={occ ?? ''} onChange={(e) => setOcc(e.target.value || null)} aria-label="Occasion"><option value="">All occasions</option>{OCCASION_TAGS.map((s) => <option key={s}>{s}</option>)}</select>
                <select className="input sm:w-44" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort"><option value="recent">Newest</option><option value="most">Most worn</option><option value="least">Least worn</option><option value="price">Price</option><option value="cpw">Cost per wear</option><option value="az">A–Z</option></select>
              </div>
            </div>
            <div className="scroller !gap-2 !pb-0">
              <Chip active={!cat} onClick={() => setCat(null)}>All</Chip>
              {CATEGORIES.map((c) => { const n = items.filter((i) => i.category === c).length; return <Chip key={c} active={cat === c} onClick={() => setCat(cat === c ? null : c)}>{c}{n ? <span className={cat === c ? 'text-paper/60' : 'text-ink/35'}>{n}</span> : null}</Chip>; })}
              <span className="mx-1 w-px shrink-0 bg-mist" />
              {colours.map((c) => <button key={c} onClick={() => setColour(colour === c ? null : c)} aria-label={`Colour ${c}`} title={c} className={cx('h-9 w-9 shrink-0 rounded-full border-2 transition', colour === c ? 'border-ink scale-110' : 'border-paper ')} style={{ background: FAMILY_SWATCH[c] }} />)}
            </div>
          </div>

          {!items.length ? (
            <EmptyState image={img.stairs} title="Start your wardrobe" body="Snap a photo, paste a product link, or type it in. Ten pieces is enough for DVYZE to start styling you." action={<Button onClick={() => setFormOpen(true)}><Plus className="h-4 w-4" /> Add your first piece</Button>} />
          ) : !filtered.length ? (
            <div className="glass py-16 text-center"><p className="h-serif text-[26px]">Nothing matches.</p><button onClick={clearFilters} className="mt-3 text-[13.5px] font-medium link-underline">Clear filters</button></div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filtered.map((i, idx) => (
                <button key={i.id} onClick={() => setViewing(i.id)} className={cx('group self-start text-left animate-rise', idx === 0 && !cat && !q && 'col-span-2 row-span-2')} style={{ animationDelay: `${Math.min(idx, 12) * 30}ms` }}>
                  <div className="relative overflow-hidden rounded-xl2">
                    <SmartImage src={images[i.id]?.[0]} alt={i.name} fallbackLabel={i.name} className={cx('w-full', idx === 0 && !cat && !q ? 'aspect-[4/5]' : 'aspect-[3/4]')} imgClassName="group-hover:scale-[1.04]" />
                    <div className="absolute inset-x-2 bottom-2 flex items-center justify-between opacity-0 transition group-hover:opacity-100">
                      <Badge tone="dark">{i.wear_count} wears</Badge>
                      {costPerWear(i) !== null && <Badge className="!bg-paper/90">{gbp(costPerWear(i), 2)}/wear</Badge>}
                    </div>
                    {i.is_sample && <SampleBadge label="Demo" className="absolute left-2 top-2" />}
                  </div>
                  <p className="mt-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink/45">{i.brand ?? i.category}</p>
                  <p className={cx('font-medium leading-snug', idx === 0 && !cat && !q ? 'h-serif text-[22px]' : 'text-[14px]')}>{i.name}</p>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'outfits' && <Outfits onNew={(seed) => setBuilder({ open: true, seed })} />}
      {tab === 'intel' && <Intelligence />}

      <ItemForm open={formOpen} onClose={() => { setFormOpen(false); setEditing(null); }} item={editing} />
      {current && <ItemDetail item={current} onClose={closeView} onEdit={() => { setEditing(current); setFormOpen(true); closeView(); }} onOutfit={() => { setBuilder({ open: true, seed: [current.id] }); closeView(); }} />}
      <OutfitBuilder open={builder.open} seed={builder.seed} onClose={() => setBuilder({ open: false })} />
    </div>
  );
}

function ItemDetail({ item, onClose, onEdit, onOutfit }: { item: WardrobeItem; onClose: () => void; onEdit: () => void; onOutfit: () => void }) {
  const { update, remove, data, toast } = useData();
  const pics = useItemImages()[item.id] ?? [];
  const [active, setActive] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const cpw = costPerWear(item);
  const outfits = data.outfit_combinations.filter((o) => o.item_ids.includes(item.id));
  const wear = async () => { await update('wardrobe_items', item.id, { wear_count: item.wear_count + 1, last_worn: new Date().toISOString().slice(0, 10) }); toast('Logged a wear'); };
  const del = async () => {
    for (const im of data.wardrobe_item_images.filter((x) => x.item_id === item.id)) await remove('wardrobe_item_images', im.id);
    await remove('wardrobe_items', item.id); toast('Removed from wardrobe'); onClose();
  };
  return (
    <Modal open onClose={onClose} title={item.name} wide footer={
      confirm ? (
        <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-[13.5px]">Delete this piece and its photos? This can’t be undone.</p><div className="flex gap-2"><Button variant="ghost" onClick={() => setConfirm(false)}>Keep</Button><Button variant="danger" onClick={del}>Delete</Button></div></div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button onClick={wear}><Check className="h-4 w-4" /> Wore it today</Button>
          <Link href={`/styled?q=${encodeURIComponent(`How can I style my ${item.name}?`)}`}><Button variant="secondary"><Sparkles className="h-4 w-4" /> Style this</Button></Link>
          <Button variant="secondary" onClick={onOutfit}><Layers className="h-4 w-4" /> Add to outfit</Button>
          <Button variant="ghost" onClick={onEdit}><Pencil className="h-4 w-4" /> Edit</Button>
          <Button variant="ghost" className="ml-auto text-[#8A3B34]" onClick={() => setConfirm(true)}><Trash2 className="h-4 w-4" /> Delete</Button>
        </div>
      )
    }>
      <div className="grid gap-6 md:grid-cols-[1fr_1.1fr]">
        <div>
          <SmartImage src={pics[active]} alt={item.name} fallbackLabel={item.name} className="aspect-[4/5] rounded-2xl" />
          {pics.length > 1 && <div className="mt-2 flex gap-2">{pics.map((p, i) => <button key={p + i} onClick={() => setActive(i)} className={cx('overflow-hidden rounded-lg border-2', i === active ? 'border-ink' : 'border-transparent')}><SmartImage src={p} alt="" className="h-16 w-14" /></button>)}</div>}
        </div>
        <div>
          <p className="label">{item.brand ?? 'No brand'} · {item.category}</p>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[['Worn', `${item.wear_count}×`], ['Cost/wear', cpw !== null ? gbp(cpw, 2) : 'n/a'], ['Paid', gbp(item.purchase_price, item.purchase_price && item.purchase_price % 1 ? 2 : 0)]].map(([l, v]) => (
              <div key={l} className="rounded-2xl bg-ivory p-3"><p className="text-[11px] text-ink/50">{l}</p><p className="h-serif text-[26px] tabular-nums">{v}</p></div>
            ))}
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-[13.5px]">
            {([['Colour', item.colour], ['Size', item.size], ['Fit', item.fit], ['Bought', item.purchase_date ? fmtDate(item.purchase_date) : null], ['Last worn', item.last_worn ? fmtDate(item.last_worn) : null], ['Seasons', item.seasons.join(', ')], ['Occasions', item.occasions.join(', ')]] as [string, string | null][]).map(([k, v]) => (
              <div key={k}><dt className="text-[12px] text-ink/45">{k}</dt><dd className="font-medium">{v || 'n/a'}</dd></div>
            ))}
          </dl>
          {item.notes && <p className="mt-4 rounded-xl bg-ivory p-3 text-[13.5px] text-ink/70">{item.notes}</p>}
          {item.purchase_url && <a href={item.purchase_url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 text-[13.5px] font-medium link-underline">Product page <ExternalLink className="h-3.5 w-3.5" /></a>}
          {outfits.length > 0 && <div className="mt-5"><p className="mb-2 text-[13.5px] font-medium">In {outfits.length} outfit{outfits.length > 1 ? 's' : ''}</p><div className="flex flex-wrap gap-2">{outfits.map((o) => <Badge key={o.id}>{o.name}</Badge>)}</div></div>}
        </div>
      </div>
    </Modal>
  );
}

function Outfits({ onNew }: { onNew: (seed?: string[]) => void }) {
  const { data, remove, add, toast } = useData();
  const [scheduling, setScheduling] = useState<Outfit | null>(null);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  if (!data.outfit_combinations.length) return <EmptyState image={img.flatlay} title="No outfits yet" body="Combine pieces you own into looks you can reuse and schedule. Or ask Get Styled to build some." action={<Button onClick={() => onNew()}><Plus className="h-4 w-4" /> Create an outfit</Button>} />;
  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.outfit_combinations.map((o) => {
          const its = o.item_ids.map((id) => data.wardrobe_items.find((i) => i.id === id)).filter(Boolean) as WardrobeItem[];
          return (
            <article key={o.id} className="group">
              <OutfitCollage items={its} className="aspect-[4/3]" />
              <div className="p-3">
                <div className="flex items-center gap-2">{o.occasion && <Badge tone="olive">{o.occasion}</Badge>}{o.source === 'stylist' && <Badge>From Get Styled</Badge>}</div>
                <h3 className="h-serif mt-2 text-[22px]">{o.name}</h3>
                <p className="mt-1 line-clamp-2 text-[13px] text-ink/55">{its.map((i) => i.name).join(' · ')}</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setScheduling(o)}><CalendarPlus className="h-4 w-4" /> Schedule</Button>
                  <Button size="sm" variant="ghost" onClick={() => { remove('outfit_combinations', o.id); toast('Outfit deleted'); }}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <Modal open={!!scheduling} onClose={() => setScheduling(null)} title="Schedule outfit" footer={<div className="flex justify-end"><Button onClick={async () => { await add('outfit_calendar', { date, outfit_id: scheduling!.id, item_ids: [], occasion_id: null, packing_list: null, notes: null, worn: false }); toast(`Scheduled for ${fmtDate(date)}`); setScheduling(null); }}>Add to calendar</Button></div>}>
        <Field label="Date"><input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
      </Modal>
    </>
  );
}

function Intelligence() {
  const { data } = useData();
  const images = useItemImages();
  const r = useMemo(() => analyseWardrobe(data.wardrobe_items), [data.wardrobe_items]);
  const Thumb = ({ i, note }: { i: WardrobeItem; note: string }) => (
    <div className="flex items-center gap-3"><SmartImage src={images[i.id]?.[0]} alt={i.name} fallbackLabel={i.name} className="h-16 w-12 shrink-0 rounded-lg" /><div className="min-w-0"><p className="truncate text-[13.5px] font-medium">{i.name}</p><p className="text-[12px] text-ink/50">{note}</p></div></div>
  );
  return (
    <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
      <section className="glass p-6 lg:col-span-7">
        <p className="label">Missing essentials</p>
        {r.missing.length ? (
          <ul className="mt-4 divide-y divide-mist">{r.missing.map((m) => (
            <li key={m.key} className="flex items-center justify-between gap-4 py-3"><div><p className="font-medium">{m.label}</p><p className="text-[13px] text-ink/55">{m.why}</p></div><Link href={`/discover?category=${encodeURIComponent(m.category)}`} className="shrink-0 text-[13px] font-medium link-underline">Browse</Link></li>
          ))}</ul>
        ) : <p className="h-serif mt-3 text-[26px]">All essentials covered.</p>}
      </section>
      <section className="glass p-6 lg:col-span-5">
        <p className="label">Colour distribution</p>
        <div className="mt-4 flex h-1.5 overflow-hidden ">{r.colours.map((c) => <div key={c.family} style={{ width: `${c.pct * 100}%`, background: FAMILY_SWATCH[c.family] }} title={`${c.family} ${Math.round(c.pct * 100)}%`} />)}</div>
        <ul className="mt-4 grid grid-cols-2 gap-2 text-[13px]">{r.colours.map((c) => <li key={c.family} className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: FAMILY_SWATCH[c.family] }} /><span className="capitalize">{c.family}</span><span className="ml-auto tabular-nums text-ink/50">{Math.round(c.pct * 100)}%</span></li>)}</ul>
      </section>
      <section className="glass p-6 lg:col-span-4"><p className="label mb-4">Most worn</p><div className="space-y-3">{r.mostWorn.map((i) => <Thumb key={i.id} i={i} note={`${i.wear_count} wears${costPerWear(i) ? ` · ${gbp(costPerWear(i), 2)}/wear` : ''}`} />)}</div></section>
      <section className="glass p-6 lg:col-span-4"><p className="label mb-4">Underused</p>{r.underused.length ? <div className="space-y-3">{r.underused.map((i) => <Thumb key={i.id} i={i} note={`${i.wear_count} wears · last ${i.last_worn ? fmtDate(i.last_worn, { day: 'numeric', month: 'short' }) : 'never'}`} />)}</div> : <p className="text-[13.5px] text-ink/55">Everything gets worn. Impressive.</p>}</section>
      <section className="glass p-6 lg:col-span-4">
        <p className="label mb-4">Seasonal coverage</p>
        <div className="space-y-3">{r.seasons.map((s) => <div key={s.season}><div className="mb-1 flex justify-between text-[13px]"><span className="font-medium">{s.season}</span><span className="tabular-nums text-ink/50">{s.count}</span></div><Progress value={s.count / Math.max(1, r.total)} tone={s.gap ? 'olive' : 'ink'} />{s.gap && <p className="mt-1 text-[12px] text-[#7A5A21]">{s.gap}</p>}</div>)}</div>
      </section>
      <div className="lg:col-span-12">
        <PremiumGate feature="wardrobeReport" compact>
          <section className="glass grid gap-10 p-6 md:grid-cols-2">
            <div><p className="label mb-3">Duplication</p>{r.duplicates.length ? <ul className="space-y-2 text-[13.5px]">{r.duplicates.map((d) => <li key={d.label}><b className="font-medium capitalize">{d.label}</b><span className="text-ink/55">, {d.items.map((i) => i.name).join(', ')}</span></li>)}</ul> : <p className="text-[13.5px] text-ink/55">No real duplication.</p>}</div>
            <div><p className="label mb-3">Purchase patterns</p><ul className="space-y-2 text-[13.5px] text-ink/75">{r.patterns.map((p) => <li key={p}>{p}</li>)}</ul></div>
          </section>
        </PremiumGate>
      </div>
    </div>
  );
}
