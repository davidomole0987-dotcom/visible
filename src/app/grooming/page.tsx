'use client';
import { useRef, useState } from 'react';
import { Plus, Trash2, Sun, Moon, CalendarDays, Upload } from 'lucide-react';
import type { GroomingItem } from '@/lib/types';
import { useData } from '@/lib/data/store';
import { img } from '@/lib/images';
import { Badge, Button, Chip, Field, Modal, PageHeader, SmartImage, cx, gbp } from '@/components/ui';

const KIND_LABEL = { skincare: 'Skincare', fragrance: 'Fragrance', haircare: 'Haircare', grooming: 'Grooming' } as const;

export default function GroomingPage() {
  const { data } = useData();
  const [edit, setEdit] = useState<Partial<GroomingItem> | null>(null);
  const items = data.grooming_items;
  const routine = (step: GroomingItem['routine_step']) => items.filter((i) => i.kind === 'skincare' && i.routine_step === step && i.owned);
  const fragrances = items.filter((i) => i.kind === 'fragrance');
  const other = items.filter((i) => i.kind === 'haircare' || i.kind === 'grooming');

  const Tile = ({ i, tall }: { i: GroomingItem; tall?: boolean }) => (
    <button onClick={() => setEdit(i)} className="group text-left">
      <SmartImage src={i.image_url} alt={i.name} fallbackLabel={i.name} className={cx('rounded-xl2', tall ? 'aspect-[3/4]' : 'aspect-square')} imgClassName="group-hover:scale-[1.03]" />
      <p className="mt-2 text-[11px] font-semibold wide uppercase tracking-[0.12em] text-ink/45">{i.brand}</p>
      <p className="text-[14px] font-medium leading-snug">{i.name}</p>
      {i.notes && <p className="text-[12px] text-ink/50">{i.notes}</p>}
    </button>
  );

  return (
    <div>
      <PageHeader kicker="Grooming" title={<>The finishing<br /><em className="text-ink/45">details.</em></>} intro="Your routine, your fragrance wardrobe and the products worth restocking." actions={<Button onClick={() => setEdit({ kind: 'skincare', routine_step: 'morning', owned: true })}><Plus className="h-4 w-4" /> Add product</Button>} />

      <section className="mb-12">
        <h2 className="h-serif mb-5 text-4xl">Skincare routine</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {([['morning', 'Morning', Sun], ['evening', 'Evening', Moon], ['weekly', 'Weekly', CalendarDays]] as const).map(([k, l, Icon]) => (
            <div key={k} className="card p-5">
              <div className="mb-4 flex items-center gap-2"><Icon className="h-4 w-4" strokeWidth={1.6} /><p className="font-semibold">{l}</p><span className="ml-auto text-[12px] text-ink/45">{routine(k).length} steps</span></div>
              <ol className="space-y-3">{routine(k).map((i, n) => (
                <li key={i.id}><button onClick={() => setEdit(i)} className="flex w-full items-center gap-3 text-left"><span className="h-serif w-5 text-xl text-ink/30">{n + 1}</span><SmartImage src={i.image_url} alt="" className="h-14 w-14 shrink-0 rounded-xl" /><span className="min-w-0"><span className="block truncate text-sm font-medium">{i.name}</span><span className="block text-[12px] text-ink/45">{i.brand}</span></span></button></li>
              ))}{!routine(k).length && <li className="text-[13px] text-ink/45">No steps yet.</li>}</ol>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-12 grid gap-6 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-xl2 bg-ink text-paper lg:col-span-4">
          <SmartImage src={img.perfumeBlackGold} alt="" className="absolute inset-0 h-full w-full opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
          <div className="relative flex h-full min-h-[320px] flex-col justify-end p-7"><h2 className="h-serif text-5xl">Fragrance</h2><p className="mt-2 text-sm text-paper/70">{fragrances.filter((f) => f.owned).length} owned · {fragrances.filter((f) => !f.owned).length} on the wishlist</p></div>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:col-span-8">
          {fragrances.map((f) => <div key={f.id} className="relative"><Tile i={f} tall />{!f.owned && <Badge tone="warn" className="absolute left-2 top-2">Wishlist{f.price ? ` · ${gbp(f.price)}` : ''}</Badge>}</div>)}
          <button onClick={() => setEdit({ kind: 'fragrance', owned: true })} className="flex aspect-[3/4] flex-col items-center justify-center gap-1 rounded-xl2 border-2 border-dashed border-mist text-[13px] font-semibold text-ink/50"><Plus className="h-5 w-5" /> Add fragrance</button>
        </div>
      </section>

      <section>
        <h2 className="h-serif mb-5 text-4xl">Hair & grooming</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">{other.map((i) => <Tile key={i.id} i={i} />)}<button onClick={() => setEdit({ kind: 'haircare', owned: true })} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl2 border-2 border-dashed border-mist text-[13px] font-semibold text-ink/50"><Plus className="h-5 w-5" /> Add</button></div>
      </section>

      {edit && <GroomingModal value={edit} onClose={() => setEdit(null)} />}
    </div>
  );
}

function GroomingModal({ value, onClose }: { value: Partial<GroomingItem>; onClose: () => void }) {
  const { add, update, remove, upload, toast } = useData();
  const [f, setF] = useState<Partial<GroomingItem>>({ owned: true, ...value });
  const ref = useRef<HTMLInputElement>(null);
  const save = async () => {
    if (!f.name?.trim()) { toast('Add a name', 'error'); return; }
    const row = { name: f.name.trim(), brand: f.brand || null, kind: f.kind ?? 'skincare', routine_step: f.kind === 'skincare' || f.kind === 'haircare' ? f.routine_step ?? null : null, owned: f.owned ?? true, price: f.price ? Number(f.price) : null, notes: f.notes || null, image_url: f.image_url || null };
    if (value.id) await update('grooming_items', value.id, row); else await add('grooming_items', row as GroomingItem);
    toast('Saved'); onClose();
  };
  return (
    <Modal open onClose={onClose} title={value.id ? 'Edit product' : 'Add product'} footer={<div className="flex gap-2"><Button onClick={save}>Save</Button>{value.id && <Button variant="ghost" className="ml-auto text-[#8A3B34]" onClick={() => { remove('grooming_items', value.id!); onClose(); }}><Trash2 className="h-4 w-4" /> Delete</Button>}</div>}>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">{(Object.keys(KIND_LABEL) as GroomingItem['kind'][]).map((k) => <Chip key={k} active={f.kind === k} onClick={() => setF({ ...f, kind: k })}>{KIND_LABEL[k]}</Chip>)}</div>
        <div className="grid grid-cols-[96px_1fr] gap-4">
          <button onClick={() => ref.current?.click()} className="relative overflow-hidden rounded-xl border-2 border-dashed border-mist">{f.image_url ? <SmartImage src={f.image_url} alt="" className="aspect-square" /> : <span className="flex aspect-square flex-col items-center justify-center text-[11px] font-semibold text-ink/45"><Upload className="mb-1 h-4 w-4" />Photo</span>}</button>
          <input ref={ref} type="file" accept="image/*" className="hidden" onChange={async (e) => { const file = e.target.files?.[0]; if (file) { const r = await upload(file, 'grooming'); if (r) setF((x) => ({ ...x, image_url: r.url })); } }} />
          <div className="space-y-3"><Field label="Name"><input className="input" value={f.name ?? ''} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field><Field label="Brand"><input className="input" value={f.brand ?? ''} onChange={(e) => setF({ ...f, brand: e.target.value })} /></Field></div>
        </div>
        {(f.kind === 'skincare' || f.kind === 'haircare') && <div className="flex gap-1.5">{(['morning', 'evening', 'weekly'] as const).map((s) => <Chip key={s} active={f.routine_step === s} onClick={() => setF({ ...f, routine_step: s })}><span className="capitalize">{s}</span></Chip>)}</div>}
        <div className="grid grid-cols-2 gap-3"><Field label="Price (£)"><input className="input" inputMode="decimal" value={f.price ?? ''} onChange={(e) => setF({ ...f, price: e.target.value ? Number(e.target.value) : null })} /></Field>
          <Field label="Status"><select className="input" value={f.owned ? 'owned' : 'wish'} onChange={(e) => setF({ ...f, owned: e.target.value === 'owned' })}><option value="owned">Own it</option><option value="wish">Wishlist</option></select></Field></div>
        <Field label="Notes"><input className="input" value={f.notes ?? ''} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
      </div>
    </Modal>
  );
}
