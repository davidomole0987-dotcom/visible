'use client';
import { useEffect, useRef, useState } from 'react';
import { Camera, Link2, PenLine, Upload, X, Loader2 } from 'lucide-react';
import { CATEGORIES, SEASONS, OCCASION_TAGS, FITS, type WardrobeItem, type Category } from '@/lib/types';
import { useData } from '@/lib/data/store';
import { Button, Chip, Field, Modal, Segmented, SmartImage, cx } from './ui';

type Method = 'photo' | 'manual' | 'url';

const blank = (): Partial<WardrobeItem> => ({ name: '', brand: '', category: 'T-shirts', colour: '', size: '', fit: '', purchase_price: null, purchase_date: null, seasons: [], occasions: [], notes: '', purchase_url: '', wear_count: 0 });

export function ItemForm({ open, onClose, item }: { open: boolean; onClose: () => void; item?: WardrobeItem | null }) {
  const { add, update, upload, remove, data, toast } = useData();
  const [method, setMethod] = useState<Method>('photo');
  const [form, setForm] = useState<Partial<WardrobeItem>>(blank());
  const [photos, setPhotos] = useState<{ url: string; storage_path: string | null; id?: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [url, setUrl] = useState('');
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setErrors({}); setImportMsg(null); setUrl('');
    if (item) {
      setForm(item); setMethod('manual');
      setPhotos(data.wardrobe_item_images.filter((i) => i.item_id === item.id).sort((a, b) => a.position - b.position).map((i) => ({ url: i.url, storage_path: i.storage_path ?? null, id: i.id })));
    } else { setForm(blank()); setPhotos([]); setMethod('photo'); }
  }, [open, item, data.wardrobe_item_images]);

  const set = <K extends keyof WardrobeItem>(k: K, v: WardrobeItem[K]) => setForm((f) => ({ ...f, [k]: v }));
  const toggle = (k: 'seasons' | 'occasions', v: string) => setForm((f) => ({ ...f, [k]: (f[k] ?? []).includes(v) ? f[k]!.filter((x) => x !== v) : [...(f[k] ?? []), v] }));

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    for (const f of Array.from(files).slice(0, 6)) {
      if (!f.type.startsWith('image/')) { toast('Only image files can be added', 'error'); continue; }
      if (f.size > 15 * 1024 * 1024) { toast('Images must be under 15MB', 'error'); continue; }
      const res = await upload(f, 'items');
      if (res) setPhotos((p) => [...p, res]);
    }
    setUploading(false);
    if (method === 'photo') setMethod('manual');
  };

  const importUrl = async () => {
    setBusy(true); setImportMsg(null);
    try {
      const r = await fetch('/api/import-url', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) });
      const j = await r.json().catch(() => ({ error: 'Import isn’t available in this build.' }));
      if (!r.ok) { setImportMsg(j.error ?? 'Couldn’t read that page.'); setForm((f) => ({ ...f, purchase_url: url })); setMethod('manual'); return; }
      setForm((f) => ({ ...f, name: j.name ?? f.name, brand: j.brand ?? f.brand, colour: j.colour ?? f.colour, category: (j.category as Category) ?? f.category, purchase_price: j.price ?? f.purchase_price, notes: j.description ?? f.notes, purchase_url: j.purchase_url }));
      if (j.image) setPhotos((p) => [{ url: j.image, storage_path: null }, ...p]);
      setImportMsg(`Imported from the page’s ${j.source === 'json-ld' ? 'product data' : 'preview tags'}. Check the details below.`);
      setMethod('manual');
    } catch {
      setImportMsg('Couldn’t reach the importer. Enter the details manually.'); setMethod('manual');
    } finally { setBusy(false); }
  };

  const save = async () => {
    const e: Record<string, string> = {};
    if (!form.name?.trim()) e.name = 'Give the piece a name';
    if (form.purchase_price != null && (Number.isNaN(Number(form.purchase_price)) || Number(form.purchase_price) < 0)) e.purchase_price = 'Enter a valid price';
    if (form.purchase_url && !/^https?:\/\//.test(form.purchase_url)) e.purchase_url = 'Links must start with http(s)://';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const payload = { ...form, name: form.name!.trim(), purchase_price: form.purchase_price != null && String(form.purchase_price) !== '' ? Number(form.purchase_price) : null, wear_count: Number(form.wear_count ?? 0) } as WardrobeItem;
    let id = item?.id;
    if (item) {
      const { id: _i, created_at: _c, updated_at: _u, user_id: _uid, ...patch } = payload;
      await update('wardrobe_items', item.id, patch);
    } else {
      const saved = await add('wardrobe_items', payload);
      id = saved?.id;
    }
    if (id) {
      const keep = new Set(photos.filter((p) => p.id).map((p) => p.id));
      for (const img of data.wardrobe_item_images.filter((i) => i.item_id === id && !keep.has(i.id))) await remove('wardrobe_item_images', img.id);
      let pos = 0;
      for (const p of photos) {
        if (p.id) await update('wardrobe_item_images', p.id, { position: pos });
        else await add('wardrobe_item_images', { item_id: id, url: p.url, storage_path: p.storage_path, position: pos });
        pos++;
      }
      toast(item ? 'Saved changes' : 'Added to your wardrobe');
      onClose();
    }
    setBusy(false);
  };

  return (
    <Modal open={open} onClose={onClose} title={item ? 'Edit piece' : 'Add to wardrobe'} wide footer={
      <div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={save} loading={busy}>{item ? 'Save changes' : 'Add piece'}</Button></div>
    }>
      {!item && (
        <div className="mb-5">
          <Segmented<Method> value={method} onChange={setMethod} options={[{ value: 'photo', label: 'Upload photos' }, { value: 'manual', label: 'Enter details' }, { value: 'url', label: 'Paste link' }]} />
        </div>
      )}

      <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { onFiles(e.target.files); e.target.value = ''; }} />

      {method === 'photo' && !item && (
        <button onClick={() => fileRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}
          className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-mist bg-ivory/60 px-6 py-16 text-center transition hover:border-ink/30">
          {uploading ? <Loader2 className="h-7 w-7 animate-spin text-ink/50" /> : <Camera className="h-7 w-7 text-ink/50" strokeWidth={1.5} />}
          <span className="h-serif mt-4 text-[22px]">Drop photos or tap to choose</span>
          <span className="mt-1 text-[13.5px] text-ink/55">Up to six images. On a phone you can use the camera. We resize them before saving.</span>
        </button>
      )}

      {method === 'url' && !item && (
        <div className="rounded-2xl bg-ivory/60 p-5">
          <Field label="Product link" hint="We read the product details the retailer publishes for link previews. If that fails you can fill them in yourself.">
            <div className="flex gap-2">
              <input className="input" inputMode="url" placeholder="https://www.cos.com/en-gb/men/…" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && url && importUrl()} />
              <Button onClick={importUrl} loading={busy} disabled={!url}><Link2 className="h-4 w-4" /> Import</Button>
            </div>
          </Field>
        </div>
      )}

      {(method === 'manual' || item) && (
        <div className="grid gap-6 md:grid-cols-[220px_1fr]">
          <div>
            <div className="grid grid-cols-2 gap-2">
              {photos.map((p, i) => (
                <div key={p.url + i} className={cx('relative', i === 0 && 'col-span-2')}>
                  <SmartImage src={p.url} alt="" className={cx('rounded-xl', i === 0 ? 'aspect-[3/4]' : 'aspect-square')} />
                  <button aria-label="Remove photo" onClick={() => setPhotos((ps) => ps.filter((_, j) => j !== i))} className="absolute right-1.5 top-1.5 rounded-[3px] bg-paper/90 p-1.5"><X className="h-3.5 w-3.5" /></button>
                  {i > 0 && <button onClick={() => setPhotos((ps) => [ps[i], ...ps.filter((_, j) => j !== i)])} className="absolute bottom-1.5 left-1.5 rounded-[3px] bg-paper/90 px-2 py-0.5 text-[10px] font-medium">Make cover</button>}
                </div>
              ))}
              <button onClick={() => fileRef.current?.click()} className={cx('flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-mist text-[12px] font-medium text-ink/50 hover:border-ink/30', photos.length ? 'aspect-square' : 'col-span-2 aspect-[3/4]')}>
                {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />} Add photo
              </button>
            </div>
          </div>
          <div className="space-y-4">
            {importMsg && <p className="rounded-xl bg-stone/70 px-4 py-3 text-[13px] text-ink/75"><PenLine className="mr-1.5 inline h-3.5 w-3.5" />{importMsg}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name"><input className={cx('input', errors.name && 'border-[#8A3B34]')} value={form.name ?? ''} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Brushed wool crew" />{errors.name && <span className="mt-1 block text-[12px] text-[#8A3B34]">{errors.name}</span>}</Field>
              <Field label="Brand"><input className="input" value={form.brand ?? ''} onChange={(e) => set('brand', e.target.value)} /></Field>
              <Field label="Category">
                <select className="input" value={form.category} onChange={(e) => set('category', e.target.value as Category)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
              </Field>
              <Field label="Colour"><input className="input" value={form.colour ?? ''} onChange={(e) => set('colour', e.target.value)} placeholder="e.g. Navy" /></Field>
              <Field label="Size"><input className="input" value={form.size ?? ''} onChange={(e) => set('size', e.target.value)} /></Field>
              <Field label="Fit">
                <select className="input" value={form.fit ?? ''} onChange={(e) => set('fit', e.target.value || null)}><option value="">Select</option>{FITS.map((f) => <option key={f}>{f}</option>)}</select>
              </Field>
              <Field label="Purchase price (£)"><input className={cx('input', errors.purchase_price && 'border-[#8A3B34]')} inputMode="decimal" value={form.purchase_price ?? ''} onChange={(e) => set('purchase_price', (e.target.value === '' ? null : e.target.value) as unknown as number)} />{errors.purchase_price && <span className="mt-1 block text-[12px] text-[#8A3B34]">{errors.purchase_price}</span>}</Field>
              <Field label="Purchase date"><input type="date" className="input" value={form.purchase_date ?? ''} onChange={(e) => set('purchase_date', e.target.value || null)} /></Field>
              <Field label="Times worn" hint="Used for cost per wear."><input className="input" inputMode="numeric" value={form.wear_count ?? 0} onChange={(e) => set('wear_count', Math.max(0, parseInt(e.target.value || '0', 10)) as number)} /></Field>
              <Field label="Purchase link"><input className={cx('input', errors.purchase_url && 'border-[#8A3B34]')} value={form.purchase_url ?? ''} onChange={(e) => set('purchase_url', e.target.value)} placeholder="https://" />{errors.purchase_url && <span className="mt-1 block text-[12px] text-[#8A3B34]">{errors.purchase_url}</span>}</Field>
            </div>
            <div><p className="mb-2 text-[13px] font-medium text-ink/80">Seasons</p><div className="flex flex-wrap gap-2">{SEASONS.map((s) => <Chip key={s} active={form.seasons?.includes(s)} onClick={() => toggle('seasons', s)}>{s}</Chip>)}</div></div>
            <div><p className="mb-2 text-[13px] font-medium text-ink/80">Occasions</p><div className="flex flex-wrap gap-2">{OCCASION_TAGS.map((s) => <Chip key={s} active={form.occasions?.includes(s)} onClick={() => toggle('occasions', s)}>{s}</Chip>)}</div></div>
            <Field label="Notes"><textarea className="input min-h-[80px]" value={form.notes ?? ''} onChange={(e) => set('notes', e.target.value)} /></Field>
          </div>
        </div>
      )}
    </Modal>
  );
}
