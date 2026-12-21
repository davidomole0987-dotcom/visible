'use client';
import { Suspense, useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, Plus, Trash2, Check, Luggage, MapPin } from 'lucide-react';
import type { CalendarEntry, Occasion, WardrobeItem } from '@/lib/types';
import { useData, useItemImages } from '@/lib/data/store';
import { Badge, Button, Chip, Field, Modal, PageHeader, Segmented, SmartImage, cx, daysUntil, fmtDate } from '@/components/ui';
import { OccasionList } from '@/components/widgets';
import { PremiumGate } from '@/components/commerce';

const KINDS = ['Wedding', 'Date', 'Birthday', 'Holiday', 'Work event', 'Party', 'Formal', 'Other'];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Planning fits for events and trips is part of DVYZE Plus (and the 7-day trial).
export default function Page() { return <Suspense><PremiumGate feature="planning"><CalendarPage /></PremiumGate></Suspense>; }

function CalendarPage() {
  const params = useSearchParams();
  const { data } = useData();
  const images = useItemImages();
  const [cursor, setCursor] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const [day, setDay] = useState<string | null>(null);
  const [occ, setOcc] = useState<Partial<Occasion> | null>(null);
  const [view, setView] = useState<'month' | 'history'>('month');
  useEffect(() => { if (params.get('add') === 'occasion') setOcc({}); }, [params]);

  const grid = useMemo(() => {
    const first = new Date(cursor); const start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
    return Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  }, [cursor]);
  const today = iso(new Date());
  const itemsFor = (e: CalendarEntry): WardrobeItem[] => {
    const ids = e.outfit_id ? data.outfit_combinations.find((o) => o.id === e.outfit_id)?.item_ids ?? [] : e.item_ids;
    return ids.map((id) => data.wardrobe_items.find((w) => w.id === id)).filter(Boolean) as WardrobeItem[];
  };
  const history = [...data.outfit_calendar].filter((e) => e.date <= today).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <PageHeader kicker="Outfit Calendar" title={<>Plan the week.<br /><em className="text-ink/45">Pack the trip.</em></>} actions={<><Button variant="secondary" onClick={() => setOcc({})}><Plus className="h-4 w-4" /> Occasion</Button><Button onClick={() => setDay(today)}><Plus className="h-4 w-4" /> Plan a look</Button></>} />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <Segmented value={view} onChange={setView} options={[{ value: 'month', label: 'Month' }, { value: 'history', label: 'History' }]} />
            {view === 'month' && <div className="flex items-center gap-2">
              <button aria-label="Previous month" onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() - 1, 1))} className="rounded-[3px] border border-mist p-2 hover:bg-stone"><ChevronLeft className="h-4 w-4" /></button>
              <h2 className="h-serif w-44 text-center text-2xl">{cursor.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h2>
              <button aria-label="Next month" onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + 1, 1))} className="rounded-[3px] border border-mist p-2 hover:bg-stone"><ChevronRight className="h-4 w-4" /></button>
            </div>}
          </div>
          {view === 'month' ? (
            <div className="glass overflow-hidden">
              <div className="grid grid-cols-7 border-b border-mist text-center text-[11px] font-medium uppercase tracking-wider text-ink/45">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d} className="py-2.5">{d}</div>)}</div>
              <div className="grid grid-cols-7">
                {grid.map((d) => {
                  const k = iso(d);
                  const entry = data.outfit_calendar.find((e) => e.date === k);
                  const occs = data.occasions.filter((o) => o.date === k);
                  const its = entry ? itemsFor(entry) : [];
                  const inMonth = d.getMonth() === cursor.getMonth();
                  return (
                    <button key={k} onClick={() => setDay(k)} className={cx('relative flex min-h-[86px] flex-col border-b border-r border-mist p-1.5 text-left transition hover:bg-ivory sm:min-h-[118px] sm:p-2', !inMonth && 'bg-stone/25 text-ink/30')}>
                      <span className={cx('inline-flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-medium tabular-nums', k === today && 'bg-ink text-paper')}>{d.getDate()}</span>
                      {occs.map((o) => <span key={o.id} className="mt-0.5 truncate rounded bg-olive/30 px-1 text-[10px] font-medium text-olive-deep">{o.name}</span>)}
                      {its.length > 0 && <div className="mt-auto flex -space-x-2">{its.slice(0, 3).map((i) => <SmartImage key={i.id} src={images[i.id]?.[0]} alt="" className="h-7 w-6 rounded border border-paper sm:h-10 sm:w-8" />)}</div>}
                      {entry?.worn && <Check className="absolute right-1.5 top-1.5 h-3.5 w-3.5 text-olive-deep" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-3">{history.length ? history.map((e) => {
              const its = itemsFor(e);
              return (
                <button key={e.id} onClick={() => setDay(e.date)} className="flex w-full items-center gap-5 border-b border-mist py-4 text-left hover:bg-ivory/60">
                  <div className="w-20 shrink-0 text-center"><p className="h-serif text-[26px] leading-none">{new Date(e.date).getDate()}</p><p className="text-[11px] text-ink/50">{fmtDate(e.date, { month: 'short', year: 'numeric' })}</p></div>
                  <div className="flex gap-1.5">{its.slice(0, 5).map((i) => <SmartImage key={i.id} src={images[i.id]?.[0]} alt={i.name} className="h-16 w-12 rounded-lg" />)}</div>
                  <div className="ml-auto">{e.worn ? <Badge tone="good">Worn</Badge> : <Badge>Planned</Badge>}</div>
                </button>
              );
            }) : <p className="text-[13.5px] text-ink/55">No outfit history yet.</p>}</div>
          )}
        </section>

        <aside className="space-y-4 lg:col-span-4">
          <section className="glass p-6">
            <div className="mb-4 flex items-center justify-between"><h2 className="h-serif text-[26px]">Occasions</h2><Button size="sm" variant="secondary" onClick={() => setOcc({})}><Plus className="h-4 w-4" /></Button></div>
            <OccasionList occasions={data.occasions} wardrobe={data.wardrobe_items} limit={6} />
            {data.occasions.length > 0 && <div className="mt-4 border-t border-mist pt-3"><p className="mb-2 text-[12px] font-medium text-ink/50">Edit</p><div className="flex flex-wrap gap-1.5">{[...data.occasions].sort((a, b) => a.date.localeCompare(b.date)).map((o) => <Chip key={o.id} onClick={() => setOcc(o)}>{o.name}</Chip>)}</div></div>}
          </section>
        </aside>
      </div>

      {day && <DayModal date={day} onClose={() => setDay(null)} />}
      {occ && <OccasionModal value={occ} onClose={() => setOcc(null)} />}
    </div>
  );
}

function DayModal({ date, onClose }: { date: string; onClose: () => void }) {
  const { data, add, update, remove, toast } = useData();
  const images = useItemImages();
  const existing = data.outfit_calendar.find((e) => e.date === date);
  const [d, setD] = useState(date);
  const [outfitId, setOutfitId] = useState<string | null>(existing?.outfit_id ?? null);
  const [items, setItems] = useState<string[]>(existing?.item_ids ?? []);
  const [occasionId, setOccasionId] = useState<string | null>(existing?.occasion_id ?? data.occasions.find((o) => o.date === date)?.id ?? null);
  const [packing, setPacking] = useState(existing?.packing_list ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const linked = data.occasions.find((o) => o.id === occasionId);
  const isTrip = linked?.kind === 'Holiday';

  const save = async () => {
    const row = { date: d, outfit_id: outfitId, item_ids: outfitId ? [] : items, occasion_id: occasionId, packing_list: packing || null, notes: notes || null, worn: existing?.worn ?? false };
    if (existing) await update('outfit_calendar', existing.id, row); else await add('outfit_calendar', row);
    toast('Calendar updated'); onClose();
  };
  const markWorn = async () => {
    const ids = outfitId ? data.outfit_combinations.find((o) => o.id === outfitId)?.item_ids ?? [] : items;
    for (const id of ids) { const w = data.wardrobe_items.find((x) => x.id === id); if (w) await update('wardrobe_items', id, { wear_count: w.wear_count + 1, last_worn: d }); }
    if (existing) await update('outfit_calendar', existing.id, { worn: true }); else await add('outfit_calendar', { date: d, outfit_id: outfitId, item_ids: items, occasion_id: occasionId, packing_list: null, notes: null, worn: true });
    toast(`Logged ${ids.length} wears`); onClose();
  };

  return (
    <Modal open onClose={onClose} title={fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long' })} wide footer={
      <div className="flex flex-wrap gap-2">
        <Button onClick={save}>Save</Button>
        {!existing?.worn && (outfitId || items.length > 0) && d <= iso(new Date()) && <Button variant="secondary" onClick={markWorn}><Check className="h-4 w-4" /> Mark as worn</Button>}
        {existing && <Button variant="ghost" className="ml-auto text-[#8A3B34]" onClick={() => { remove('outfit_calendar', existing.id); onClose(); }}><Trash2 className="h-4 w-4" /> Clear day</Button>}
      </div>
    }>
      <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Date"><input type="date" className="input" value={d} onChange={(e) => setD(e.target.value)} /></Field>
          <Field label="Occasion"><select className="input" value={occasionId ?? ''} onChange={(e) => setOccasionId(e.target.value || null)}><option value="">None</option>{data.occasions.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></Field>
        </div>
        <div>
          <p className="mb-2 text-[13px] font-medium">Saved outfits</p>
          <div className="scroller !gap-2">
            {data.outfit_combinations.map((o) => (
              <button key={o.id} onClick={() => { setOutfitId(outfitId === o.id ? null : o.id); setItems([]); }} className={cx('w-[150px] rounded-2xl border-2 p-2 text-left', outfitId === o.id ? 'border-ink' : 'border-mist')}>
                <div className="grid grid-cols-3 gap-1">{o.item_ids.slice(0, 3).map((id) => <SmartImage key={id} src={images[id]?.[0]} alt="" className="aspect-[3/4] rounded" />)}</div>
                <p className="mt-1.5 line-clamp-1 text-[12px] font-medium">{o.name}</p>
              </button>
            ))}
          </div>
        </div>
        {!outfitId && (
          <div>
            <p className="mb-2 text-[13px] font-medium">…or pick pieces{isTrip ? ' to pack' : ''}</p>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">{data.wardrobe_items.map((i) => (
              <button key={i.id} onClick={() => setItems((s) => (s.includes(i.id) ? s.filter((x) => x !== i.id) : [...s, i.id]))} className={cx('overflow-hidden rounded-lg border-2', items.includes(i.id) ? 'border-ink' : 'border-transparent')} title={i.name}>
                <SmartImage src={images[i.id]?.[0]} alt={i.name} fallbackLabel={i.name} className="aspect-[3/4]" />
              </button>
            ))}</div>
          </div>
        )}
        {(isTrip || packing) && <Field label="Packing list" hint="One item per line, for things not in your wardrobe yet."><textarea className="input min-h-[96px]" value={packing} onChange={(e) => setPacking(e.target.value)} /></Field>}
        {!isTrip && !packing && <button onClick={() => setPacking('\n')} className="inline-flex items-center gap-1.5 text-[13px] font-medium link-underline"><Luggage className="h-4 w-4" /> Add a packing list</button>}
        <Field label="Notes"><input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
      </div>
    </Modal>
  );
}

function OccasionModal({ value, onClose }: { value: Partial<Occasion>; onClose: () => void }) {
  const { data, add, update, remove, toast } = useData();
  const [f, setF] = useState<Partial<Occasion>>({ kind: 'Other', date: iso(new Date(Date.now() + 7 * 864e5)), ...value });
  const save = async () => {
    if (!f.name?.trim() || !f.date) { toast('Add a name and date', 'error'); return; }
    const row = { name: f.name.trim(), kind: f.kind ?? 'Other', date: f.date, location: f.location || null, dress_code: f.dress_code || null, notes: f.notes || null, outfit_id: f.outfit_id || null, shopping_needs: f.shopping_needs || null };
    if (value.id) await update('occasions', value.id, row); else await add('occasions', row);
    toast(value.id ? 'Occasion updated' : 'Occasion added'); onClose();
  };
  return (
    <Modal open onClose={onClose} title={value.id ? 'Edit occasion' : 'New occasion'} footer={<div className="flex gap-2"><Button onClick={save}>Save</Button>{value.id && <Button variant="ghost" className="ml-auto text-[#8A3B34]" onClick={() => { remove('occasions', value.id!); onClose(); }}><Trash2 className="h-4 w-4" /> Delete</Button>}</div>}>
      <div className="space-y-4">
        <Field label="Name"><input className="input" value={f.name ?? ''} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Sam’s wedding" /></Field>
        <div className="flex flex-wrap gap-1.5">{KINDS.map((k) => <Chip key={k} active={f.kind === k} onClick={() => setF({ ...f, kind: k })}>{k}</Chip>)}</div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date"><input type="date" className="input" value={f.date ?? ''} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
          <Field label="Dress code"><input className="input" value={f.dress_code ?? ''} onChange={(e) => setF({ ...f, dress_code: e.target.value })} placeholder="e.g. Black tie" /></Field>
        </div>
        <Field label="Location"><div className="relative"><MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" /><input className="input !pl-9" value={f.location ?? ''} onChange={(e) => setF({ ...f, location: e.target.value })} /></div></Field>
        <Field label="Outfit"><select className="input" value={f.outfit_id ?? ''} onChange={(e) => setF({ ...f, outfit_id: e.target.value || null })}><option value="">Not decided</option>{data.outfit_combinations.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></Field>
        <Field label="Shopping needs"><input className="input" value={f.shopping_needs ?? ''} onChange={(e) => setF({ ...f, shopping_needs: e.target.value })} placeholder="e.g. Need a tie" /></Field>
        <Field label="Notes"><textarea className="input min-h-[70px]" value={f.notes ?? ''} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
        {f.date && <p className="text-[12px] text-ink/50">{daysUntil(f.date) >= 0 ? `${daysUntil(f.date)} days away` : 'In the past'}</p>}
      </div>
    </Modal>
  );
}
