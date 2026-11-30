'use client';
import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { OCCASION_TAGS } from '@/lib/types';
import { useData, useItemImages } from '@/lib/data/store';
import { Button, Field, Modal, SmartImage, cx } from './ui';

export function OutfitBuilder({ open, onClose, seed, defaultName }: { open: boolean; onClose: () => void; seed?: string[]; defaultName?: string }) {
  const { data, add, toast } = useData();
  const images = useItemImages();
  const [sel, setSel] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [occasion, setOccasion] = useState('');
  useEffect(() => { if (open) { setSel(seed ?? []); setName(defaultName ?? ''); setOccasion(''); } }, [open, seed, defaultName]);
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const save = async () => {
    if (sel.length < 2) { toast('Pick at least two pieces', 'error'); return; }
    await add('outfit_combinations', { name: name.trim() || 'Untitled outfit', item_ids: sel, occasion: occasion || null, notes: null, source: 'manual' });
    toast('Outfit saved'); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title="Build an outfit" wide footer={<div className="flex items-center justify-between gap-3"><span className="text-[13.5px] text-ink/55">{sel.length} selected</span><Button onClick={save}>Save outfit</Button></div>}>
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <Field label="Name"><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Friday drinks" /></Field>
        <Field label="Occasion"><select className="input" value={occasion} onChange={(e) => setOccasion(e.target.value)}><option value="">Select</option>{OCCASION_TAGS.map((o) => <option key={o}>{o}</option>)}</select></Field>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {data.wardrobe_items.map((i) => (
          <button key={i.id} onClick={() => toggle(i.id)} className="text-left">
            <div className={cx('relative overflow-hidden rounded-xl border-2 transition', sel.includes(i.id) ? 'border-ink' : 'border-transparent')}>
              <SmartImage src={images[i.id]?.[0]} alt={i.name} fallbackLabel={i.name} className="aspect-[3/4]" />
              {sel.includes(i.id) && <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-paper"><Check className="h-3.5 w-3.5" /></span>}
            </div>
            <p className="mt-1 line-clamp-1 text-[12px]">{i.name}</p>
          </button>
        ))}
      </div>
    </Modal>
  );
}

