'use client';
import { Suspense, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, Plus, X } from 'lucide-react';
import { CATEGORIES, type Category } from '@/lib/types';
import { useData, useProfile, useStyle } from '@/lib/data/store';
import { Button, Chip, Field, Progress, cx } from '@/components/ui';
import { Wordmark } from '@/components/shell';
import { PlusOffer } from '@/components/plus-offer';

// The quick setup every new account goes through: vibe, sizes, 5 pieces, next event.
// It ends on the "your wardrobe already makes N outfits" moment.

const VIBES = ['Streetwear', 'Smart casual', 'Minimal', 'Classic', 'Old money', 'Sporty', 'Rugged', 'Directional'];
const TOPS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const WAISTS = ['28', '30', '32', '34', '36', '38', '40'];
const SHOES = ['6', '7', '8', '9', '10', '11', '12', '13'];
const QUICK: { name: string; category: Category; colour: string }[] = [
  { name: 'White tee', category: 'T-shirts', colour: 'White' },
  { name: 'Black hoodie', category: 'Hoodies & sweatshirts', colour: 'Black' },
  { name: 'Grey knit jumper', category: 'Knitwear', colour: 'Grey' },
  { name: 'Overshirt', category: 'Shirts', colour: 'Olive' },
  { name: 'Blue jeans', category: 'Jeans', colour: 'Blue' },
  { name: 'Black trousers', category: 'Trousers', colour: 'Black' },
  { name: 'Cargos', category: 'Trousers', colour: 'Khaki' },
  { name: 'White trainers', category: 'Trainers', colour: 'White' },
  { name: 'Black boots', category: 'Shoes & boots', colour: 'Black' },
  { name: 'Puffer jacket', category: 'Jackets', colour: 'Black' },
  { name: 'Wool coat', category: 'Coats', colour: 'Camel' },
  { name: 'Leather jacket', category: 'Jackets', colour: 'Black' },
];
const EVENTS = ['Birthday', 'Date', 'Night out', 'Wedding', 'Holiday', 'Work do', 'Festival'];

const TOP_CATS: Category[] = ['T-shirts', 'Shirts', 'Knitwear', 'Hoodies & sweatshirts'];
const BOTTOM_CATS: Category[] = ['Trousers', 'Jeans', 'Shorts'];
const SHOE_CATS: Category[] = ['Trainers', 'Shoes & boots'];
const OUTER_CATS: Category[] = ['Jackets', 'Coats'];

interface Piece { name: string; category: Category; colour: string | null }

/** Every top × bottom × shoe, with or without each jacket or coat. */
function outfitCount(pieces: Piece[]) {
  const n = (cats: Category[]) => pieces.filter((p) => cats.includes(p.category)).length;
  const tops = n(TOP_CATS), bottoms = n(BOTTOM_CATS), shoes = n(SHOE_CATS), outer = n(OUTER_CATS);
  return { total: tops * bottoms * shoes * (outer + 1), missing: [!tops && 'a top', !bottoms && 'some trousers or jeans', !shoes && 'trainers or shoes'].filter(Boolean) as string[] };
}

export default function Page() { return <Suspense><Start /></Suspense>; }

function Start() {
  const router = useRouter();
  const params = useSearchParams();
  const next = (() => { const n = params.get('next'); return n && n.startsWith('/') && !n.startsWith('//') ? n : '/dashboard'; })();
  const { add, upsertSingleton, toast } = useData();
  const profile = useProfile();
  const style = useStyle();

  const [step, setStep] = useState(0);
  const [name, setName] = useState(profile.display_name ?? '');
  const [vibes, setVibes] = useState<string[]>(style.aesthetics ?? []);
  const [sizes, setSizes] = useState<Record<string, string>>(style.sizes ?? {});
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [custom, setCustom] = useState('');
  const [customCat, setCustomCat] = useState<Category>('T-shirts');
  const [eventKind, setEventKind] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [busy, setBusy] = useState(false);

  const count = useMemo(() => outfitCount(pieces), [pieces]);
  const toggleVibe = (v: string) => setVibes((x) => (x.includes(v) ? x.filter((y) => y !== v) : [...x, v]));
  const addPiece = (p: Piece) => setPieces((x) => (x.some((y) => y.name.toLowerCase() === p.name.toLowerCase()) ? x : [...x, p]));
  const addCustom = () => { const n = custom.trim(); if (n) { addPiece({ name: n, category: customCat, colour: null }); setCustom(''); } };

  const save = async () => {
    setBusy(true);
    try {
      await upsertSingleton('style_preferences', { aesthetics: vibes, sizes });
      for (const p of pieces) {
        await add('wardrobe_items', { name: p.name, brand: null, category: p.category, colour: p.colour, size: null, fit: null, purchase_price: null, purchase_date: null, seasons: [], occasions: [], notes: null, purchase_url: null, wear_count: 0, last_worn: null });
      }
      if (eventKind && eventDate) {
        await add('occasions', { name: eventKind, kind: eventKind, date: eventDate, location: null, dress_code: null, notes: null, outfit_id: null, shopping_needs: null });
      }
      await upsertSingleton('profiles', { display_name: name.trim() || null, onboarded: true });
      setStep(4);
    } catch {
      toast('Couldn’t save that. Try again.', 'error');
    } finally { setBusy(false); }
  };

  const STEPS = ['Your vibe', 'Your sizes', 'What you wear', 'What’s coming up'];
  const canNext = step === 0 ? vibes.length > 0 : step === 2 ? pieces.length > 0 : true;

  return (
    <main className="relative min-h-dvh overflow-hidden">
      <div className="hero-bg app-bg" aria-hidden="true"><i className="s1" /><i className="s2" /><i className="s3" /><i className="s4" /><i className="s5" /></div>
      <div className="relative z-10 mx-auto flex min-h-dvh max-w-[620px] flex-col px-5 pb-10 pt-8 sm:px-8">
        <Wordmark sub className="text-[26px]" />

        {step < 4 && (
          <div className="mt-10">
            <p className="text-[13px] font-semibold text-ink/55">Step {step + 1} of 4 · {STEPS[step]}</p>
            <div className="mt-3"><Progress value={(step + 1) / 4} /></div>
          </div>
        )}

        <div className="glass mt-6 flex-1 p-6 sm:p-8">
          {step === 0 && (
            <>
              <h1 className="text-[30px] font-bold leading-[1.05] tracking-[-0.04em]">What’s your vibe?</h1>
              <p className="mt-2 text-[15px] text-ink/60">Pick as many as fit. DVYZE styles you around these.</p>
              <Field label="First name" className="mt-6"><input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" placeholder="What should we call you?" /></Field>
              <div className="mt-6 flex flex-wrap gap-2">{VIBES.map((v) => <Chip key={v} active={vibes.includes(v)} onClick={() => toggleVibe(v)}>{vibes.includes(v) && <Check className="h-3.5 w-3.5" />}{v}</Chip>)}</div>
            </>
          )}

          {step === 1 && (
            <>
              <h1 className="text-[30px] font-bold leading-[1.05] tracking-[-0.04em]">Your sizes</h1>
              <p className="mt-2 text-[15px] text-ink/60">So cheaper versions and price alerts come back in your size. Skip any you’re not sure of.</p>
              {([['Tops', 'top', TOPS], ['Waist', 'waist', WAISTS], ['Shoes (UK)', 'shoe', SHOES]] as const).map(([label, key, opts]) => (
                <div key={key} className="mt-6">
                  <p className="mb-2 text-[13px] font-semibold text-ink/70">{label}</p>
                  <div className="flex flex-wrap gap-2">{opts.map((o) => <Chip key={o} active={sizes[key] === o} onClick={() => setSizes((s) => ({ ...s, [key]: s[key] === o ? '' : o }))}>{o}</Chip>)}</div>
                </div>
              ))}
            </>
          )}

          {step === 2 && (
            <>
              <h1 className="text-[30px] font-bold leading-[1.05] tracking-[-0.04em]">5 pieces you wear most</h1>
              <p className="mt-2 text-[15px] text-ink/60">Tap to add. You can add photos and the rest of your wardrobe later.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {QUICK.map((q) => { const on = pieces.some((p) => p.name === q.name); return <Chip key={q.name} active={on} onClick={() => (on ? setPieces((x) => x.filter((p) => p.name !== q.name)) : addPiece(q))}>{on ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}{q.name}</Chip>; })}
              </div>
              <div className="mt-6 flex gap-2">
                <input className="input min-w-0 flex-1" value={custom} onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } }} placeholder="Something else, e.g. Navy polo" />
                <select className="input w-[150px]" value={customCat} onChange={(e) => setCustomCat(e.target.value as Category)} aria-label="Type">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
                <Button type="button" variant="secondary" onClick={addCustom} aria-label="Add"><Plus className="h-4 w-4" /></Button>
              </div>
              {pieces.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {pieces.map((p) => <li key={p.name} className="inline-flex h-9 items-center gap-2 rounded-full bg-ink px-3.5 text-[13px] font-semibold text-white">{p.name}<button type="button" onClick={() => setPieces((x) => x.filter((y) => y.name !== p.name))} aria-label={`Remove ${p.name}`}><X className="h-3.5 w-3.5" /></button></li>)}
                </ul>
              )}
              <p className="mt-5 text-[14px] font-semibold">{pieces.length} of 5 added{count.total > 0 ? ` · already ${count.total} outfit${count.total === 1 ? '' : 's'}` : ''}</p>
            </>
          )}

          {step === 3 && (
            <>
              <h1 className="text-[30px] font-bold leading-[1.05] tracking-[-0.04em]">Got anything coming up?</h1>
              <p className="mt-2 text-[15px] text-ink/60">DVYZE plans the fit and checks in before the day.</p>
              <div className="mt-6 flex flex-wrap gap-2">{EVENTS.map((e) => <Chip key={e} active={eventKind === e} onClick={() => setEventKind(eventKind === e ? '' : e)}>{e}</Chip>)}</div>
              <Field label="When is it?" className="mt-6"><input className="input" type="date" value={eventDate} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setEventDate(e.target.value)} /></Field>
            </>
          )}

          {step === 4 && (
            <div className="text-center">
              <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-ink/50">You’re in{name ? `, ${name.trim()}` : ''}</p>
              {count.total > 0 ? (
                <h1 className="mt-4 text-[34px] font-bold leading-[1.04] tracking-[-0.045em]">Your wardrobe already makes <span className="whitespace-nowrap">{count.total} outfit{count.total === 1 ? '' : 's'}.</span></h1>
              ) : (
                <h1 className="mt-4 text-[34px] font-bold leading-[1.04] tracking-[-0.045em]">Your wardrobe is set up.</h1>
              )}
              {count.missing.length > 0 && <p className="mt-3 text-[15px] text-ink/60">Add {count.missing.join(' and ')} and DVYZE builds full outfits around them.</p>}
              <p className="mt-4 text-[15px] text-ink/65">Your 7 days of DVYZE Plus have started: unlimited breakdowns, Fashion AI and planning. No card needed.</p>
              <Button size="lg" className="mt-7 w-full" onClick={() => router.replace(next)}>See my dashboard <ArrowRight className="h-4 w-4" /></Button>
              <div className="mt-8 border-t border-ink/[0.07] pt-6 text-left">
                <p className="mb-3 text-center text-[14px] font-semibold">Already sold? Get Plus now and keep everything.</p>
                <PlusOffer variant="inline" need="plus" />
              </div>
            </div>
          )}
        </div>

        {step < 4 && (
          <div className="mt-5 flex items-center justify-between">
            <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}><ArrowLeft className="h-4 w-4" /> Back</Button>
            <div className="flex items-center gap-3">
              {step >= 1 && step < 3 && <button type="button" onClick={() => setStep((s) => s + 1)} className={cx('text-[13.5px] font-semibold text-ink/55 hover:text-ink')}>Skip</button>}
              {step < 3
                ? <Button onClick={() => setStep((s) => s + 1)} disabled={!canNext}>Next <ArrowRight className="h-4 w-4" /></Button>
                : <Button onClick={save} loading={busy}>Finish <ArrowRight className="h-4 w-4" /></Button>}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
