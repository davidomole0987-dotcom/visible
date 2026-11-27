'use client';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Upload, X, Check } from 'lucide-react';
import { FITS, OCCASION_TAGS } from '@/lib/types';
import { useData, useProfile, useStyle } from '@/lib/data/store';
import { RETAILERS } from '@/lib/catalogue/retailers';
import { learnSignals } from '@/lib/engine/recommend';
import { useProducts } from '@/lib/hooks';
import { FAMILY_SWATCH } from '@/lib/engine/colour';
import { img } from '@/lib/images';
import { Button, Chip, Field, Progress, SmartImage, cx } from '@/components/ui';
import { Wordmark } from '@/components/shell';

const AESTHETICS = [
  { name: 'Minimal', image: img.againstWall }, { name: 'Classic', image: img.blueSuit }, { name: 'Smart casual', image: img.tanJacketWall },
  { name: 'Streetwear', image: img.hoodiePost }, { name: 'Rugged', image: img.brownBoots }, { name: 'Directional', image: img.blackJacketWalk },
  { name: 'Preppy', image: img.tieStreet }, { name: 'Sporty', image: img.stadium },
];
const COLOURS = ['White', 'Black', 'Grey', 'Navy', 'Blue', 'Brown', 'Camel', 'Olive', 'Green', 'Burgundy', 'Aubergine', 'Mustard', 'Orange', 'Pink', 'Neon'];
const swatch = (c: string) => FAMILY_SWATCH[{ White: 'white', Black: 'black', Grey: 'grey', Navy: 'navy', Blue: 'blue', Brown: 'brown', Camel: 'beige', Olive: 'green', Green: 'green', Burgundy: 'red', Aubergine: 'purple', Mustard: 'yellow', Orange: 'orange', Pink: 'pink', Neon: 'orange' }[c] ?? 'other'];
const STEPS = ['You', 'Aesthetic', 'Colours', 'Fit & sizes', 'Brands', 'Lifestyle', 'Budget', 'Inspiration'];

export default function Page() { return <Suspense><StylePage /></Suspense>; }

function StylePage() {
  const params = useSearchParams();
  const router = useRouter();
  const onboarding = params.get('onboarding') === '1';
  const { data, upsertSingleton, add, remove, upload, toast } = useData();
  const style = useStyle();
  const profile = useProfile();
  const { products } = useProducts();
  const [step, setStep] = useState(0);
  const [s, setS] = useState(style);
  const [name, setName] = useState(profile.display_name ?? '');
  const [city, setCity] = useState(profile.city ?? '');
  const [brandInput, setBrandInput] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => setS(style), [style]);

  const toggle = (k: 'aesthetics' | 'favourite_colours' | 'disliked_colours' | 'preferred_fits' | 'favourite_retailers' | 'typical_occasions', v: string) =>
    setS((x) => ({ ...x, [k]: x[k].includes(v) ? x[k].filter((y) => y !== v) : [...x[k], v] }));

  const saveAll = async (msg = 'Style profile saved') => {
    const { id, created_at, updated_at, user_id, ...patch } = s; void id; void created_at; void updated_at; void user_id;
    await upsertSingleton('style_preferences', patch);
    await upsertSingleton('profiles', { display_name: name || null, city: city || profile.city, onboarded: true });
    toast(msg);
  };
  const finish = async () => { await saveAll('Welcome to FORM'); router.replace('/'); };

  const brands = data.user_favourite_brands;
  const addBrand = async () => { const b = brandInput.trim(); if (b && !brands.some((x) => x.brand.toLowerCase() === b.toLowerCase())) await add('user_favourite_brands', { brand: b }); setBrandInput(''); };

  const signals = useMemo(() => learnSignals(data.recommendation_feedback, products), [data.recommendation_feedback, products]);
  const learned = Object.entries(signals).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 8);

  const sections = [
    <div key="you" className="grid gap-4 sm:grid-cols-2">
      <Field label="What should we call you?"><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="City" hint="Used for weather. You can also share your location on Home."><input className="input" value={city} onChange={(e) => setCity(e.target.value)} /></Field>
    </div>,
    <div key="aes" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {AESTHETICS.map((a) => (
        <button key={a.name} onClick={() => toggle('aesthetics', a.name)} className={cx('group relative overflow-hidden rounded-xl2 border-2 text-left transition', s.aesthetics.includes(a.name) ? 'border-ink' : 'border-transparent')}>
          <SmartImage src={a.image} alt="" className="aspect-[3/4]" imgClassName="group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
          <span className="h-serif absolute bottom-3 left-3 text-2xl text-paper">{a.name}</span>
          {s.aesthetics.includes(a.name) && <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-paper"><Check className="h-4 w-4" /></span>}
        </button>
      ))}
    </div>,
    <div key="col" className="space-y-6">
      {(['favourite_colours', 'disliked_colours'] as const).map((k) => (
        <div key={k}><p className="mb-3 text-[13px] font-semibold">{k === 'favourite_colours' ? 'Colours you love wearing' : 'Colours you avoid'}</p>
          <div className="flex flex-wrap gap-2">{COLOURS.map((c) => <Chip key={c} active={s[k].includes(c)} onClick={() => toggle(k, c)}><span className="h-3.5 w-3.5 rounded-full border border-ink/10" style={{ background: swatch(c) }} />{c}</Chip>)}</div></div>
      ))}
    </div>,
    <div key="fit" className="space-y-6">
      <div><p className="mb-3 text-[13px] font-semibold">Preferred fits</p><div className="flex flex-wrap gap-2">{FITS.map((f) => <Chip key={f} active={s.preferred_fits.includes(f)} onClick={() => toggle('preferred_fits', f)}>{f}</Chip>)}</div></div>
      <div className="grid gap-3 sm:grid-cols-5">
        {[['tops', 'Tops'], ['shirt', 'Shirt collar'], ['trousers', 'Trousers'], ['shoes', 'Shoes'], ['suit', 'Suit jacket']].map(([k, l]) => <Field key={k} label={l}><input className="input" value={s.sizes[k] ?? ''} onChange={(e) => setS({ ...s, sizes: { ...s.sizes, [k]: e.target.value } })} /></Field>)}
      </div>
      <Field label="Height (cm, optional)" className="max-w-[200px]"><input className="input" inputMode="numeric" value={s.height_cm ?? ''} onChange={(e) => setS({ ...s, height_cm: e.target.value ? Number(e.target.value) : null })} /></Field>
    </div>,
    <div key="brands" className="space-y-6">
      <div><p className="mb-3 text-[13px] font-semibold">Favourite brands</p>
        <div className="flex gap-2"><input className="input" value={brandInput} onChange={(e) => setBrandInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addBrand()} placeholder="Type a brand and press enter" /><Button variant="secondary" onClick={addBrand}>Add</Button></div>
        <div className="mt-3 flex flex-wrap gap-2">{brands.map((b) => <span key={b.id} className="inline-flex h-9 items-center gap-1 rounded-full bg-ink pl-3.5 pr-1.5 text-[13px] text-paper">{b.brand}<button aria-label={`Remove ${b.brand}`} onClick={() => remove('user_favourite_brands', b.id)} className="rounded-full p-1 hover:bg-paper/20"><X className="h-3.5 w-3.5" /></button></span>)}</div>
      </div>
      <div><p className="mb-3 text-[13px] font-semibold">Favourite retailers</p><div className="flex flex-wrap gap-2">{RETAILERS.map((r) => <Chip key={r.id} active={s.favourite_retailers.includes(r.id)} onClick={() => toggle('favourite_retailers', r.id)}>{r.name}</Chip>)}</div></div>
    </div>,
    <div key="life" className="space-y-6">
      <Field label="Describe your week" hint="e.g. Office three days, gym, dinners out at weekends."><textarea className="input min-h-[90px]" value={s.lifestyle ?? ''} onChange={(e) => setS({ ...s, lifestyle: e.target.value })} /></Field>
      <div><p className="mb-3 text-[13px] font-semibold">What do you dress for most?</p><div className="flex flex-wrap gap-2">{OCCASION_TAGS.map((o) => <Chip key={o} active={s.typical_occasions.includes(o)} onClick={() => toggle('typical_occasions', o)}>{o}</Chip>)}</div></div>
    </div>,
    <div key="budget" className="grid gap-4 sm:grid-cols-3">
      <Field label="Monthly clothing budget (£)"><input className="input" inputMode="decimal" value={s.monthly_budget ?? ''} onChange={(e) => setS({ ...s, monthly_budget: e.target.value ? Number(e.target.value) : null })} /></Field>
      <Field label="Usual minimum per piece (£)"><input className="input" inputMode="decimal" value={s.price_min ?? ''} onChange={(e) => setS({ ...s, price_min: e.target.value ? Number(e.target.value) : null })} /></Field>
      <Field label="Usual maximum per piece (£)"><input className="input" inputMode="decimal" value={s.price_max ?? ''} onChange={(e) => setS({ ...s, price_max: e.target.value ? Number(e.target.value) : null })} /></Field>
    </div>,
    <div key="insp" className="space-y-5">
      <Field label="Style inspiration" hint="People, films, places, eras — anything."><textarea className="input min-h-[90px]" value={s.inspiration ?? ''} onChange={(e) => setS({ ...s, inspiration: e.target.value })} /></Field>
      <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={async (e) => { for (const f of Array.from(e.target.files ?? []).slice(0, 6)) { const r = await upload(f, 'inspiration'); if (r) setS((x) => ({ ...x, inspiration_images: [...x.inspiration_images, r.url] })); } e.target.value = ''; }} />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {s.inspiration_images.map((u, i) => <div key={u + i} className="relative"><SmartImage src={u} alt="" className="aspect-[3/4] rounded-xl" /><button aria-label="Remove" onClick={() => setS({ ...s, inspiration_images: s.inspiration_images.filter((_, j) => j !== i) })} className="absolute right-1 top-1 rounded-full bg-paper/90 p-1"><X className="h-3 w-3" /></button></div>)}
        <button onClick={() => fileRef.current?.click()} className="flex aspect-[3/4] flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-mist text-[12px] font-semibold text-ink/50"><Upload className="h-5 w-5" /> Upload</button>
      </div>
    </div>,
  ];

  if (onboarding) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between"><Wordmark className="text-4xl" /><span className="text-[13px] text-ink/50">Step {step + 1} of {STEPS.length}</span></div>
        <Progress value={(step + 1) / STEPS.length} />
        <h1 className="h-serif mt-8 text-headline">{['Let’s get to know you.', 'Which of these feels like you?', 'Your colours.', 'How you like things to fit.', 'Who you shop with.', 'Your week, in clothes.', 'What you like to spend.', 'What inspires you?'][step]}</h1>
        <p className="mt-2 mb-8 text-[15px] text-ink/60">Everything here can be changed later in My Style. Pick as many as you like.</p>
        {sections[step]}
        <div className="mt-10 flex items-center justify-between">
          <Button variant="ghost" onClick={() => setStep((x) => Math.max(0, x - 1))} disabled={step === 0}><ArrowLeft className="h-4 w-4" /> Back</Button>
          {step < STEPS.length - 1 ? <Button onClick={() => setStep((x) => x + 1)}>Continue <ArrowRight className="h-4 w-4" /></Button> : <Button onClick={finish}>Finish <Check className="h-4 w-4" /></Button>}
        </div>
      </div>
    );
  }

  return (
    <div>
      <header className="relative mb-10 overflow-hidden rounded-xl2 bg-ink text-paper">
        <div className="absolute inset-y-0 right-0 hidden w-1/2 grid-cols-3 gap-1 sm:grid">{(s.inspiration_images.length ? s.inspiration_images : [img.denimPlatform, img.coatShoulder, img.leatherJacket]).slice(0, 3).map((u, i) => <SmartImage key={i} src={u} alt="" className="h-full opacity-80" />)}</div>
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-transparent" />
        <div className="relative max-w-xl p-8 sm:p-12">
          <p className="text-[11px] font-semibold wide uppercase tracking-[0.18em] text-paper/55">My Style</p>
          <h1 className="h-serif mt-3 text-display">{s.aesthetics.length ? s.aesthetics.slice(0, 2).join(' & ') : 'Your style profile'}</h1>
          <p className="mt-4 text-[15px] text-paper/70">{s.favourite_colours.length ? `${s.favourite_colours.slice(0, 4).join(', ')}.` : ''} {s.preferred_fits.length ? `${s.preferred_fits.join(', ')} fits.` : ''} {s.inspiration ?? ''}</p>
          <div className="mt-6 flex gap-2"><Button variant="secondary" onClick={() => router.push('/style?onboarding=1')}>Retake quiz</Button></div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-8">
          {STEPS.map((t, i) => (
            <section key={t}>
              <div className="mb-4 flex items-baseline gap-3 border-b border-mist/70 pb-2"><span className="h-serif text-xl text-ink/35">{String(i + 1).padStart(2, '0')}</span><h2 className="h-serif text-3xl">{t}</h2></div>
              {sections[i]}
            </section>
          ))}
          <div className="sticky bottom-20 flex justify-end lg:bottom-6"><Button size="lg" onClick={() => saveAll()} className="shadow-lift">Save profile</Button></div>
        </div>
        <aside className="lg:col-span-4">
          <section className="card-solid sticky top-6 p-6">
            <h2 className="h-serif text-3xl">What FORM has learned</h2>
            <p className="mt-1 text-[13px] text-ink/55">From what you like, save, reject and hide. These nudge your recommendations.</p>
            {learned.length ? <ul className="mt-4 space-y-2.5">{learned.map(([k, v]) => {
              const [type, val] = k.split(':');
              const label = type === 'cat' ? val : type === 'col' ? `${val} colours` : RETAILERS.find((r) => r.id === val)?.name ?? val;
              return <li key={k} className="flex items-center justify-between text-sm"><span>{label}</span><span className={cx('rounded-full px-2.5 py-0.5 text-[12px] font-semibold', v > 0 ? 'bg-[#DCE3CF] text-[#3F5A2B]' : 'bg-[#EFD7D2] text-[#8A3B34]')}>{v > 0 ? 'More' : 'Less'}</span></li>;
            })}</ul> : <p className="mt-4 text-sm text-ink/50">Nothing yet — react to a few products in Discover.</p>}
            <p className="mt-5 text-[12px] text-ink/40">{data.recommendation_feedback.length} interactions · {data.outfit_combinations.filter((o) => o.source === 'stylist').length} stylist outfits saved</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
