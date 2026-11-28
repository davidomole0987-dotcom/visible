'use client';
import Link from 'next/link';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowUp, Bookmark, CalendarPlus, ShoppingBag, Sparkles, RotateCcw } from 'lucide-react';
import { useData, useItemImages, useStyle } from '@/lib/data/store';
import { useSpend, useStylistAllowance, useWeather } from '@/lib/hooks';
import { localStylist, type StylistReply } from '@/lib/engine/stylist';
import { FREE_STYLIST_MESSAGES_PER_DAY } from '@/lib/config';
import { img } from '@/lib/images';
import { Badge, Button, SmartImage, cx } from '@/components/ui';

interface Msg { role: 'user' | 'assistant'; content: string; result?: StylistReply }

const PROMPTS = ['What should I wear today?', 'Build me an outfit for a date', 'What should I wear to a wedding?', 'How can I style my pleated wool trousers?', 'What goes with my suede jacket?', 'What outfits can I create with my wardrobe?', 'What am I missing?', 'Help me build a capsule wardrobe', 'Find alternatives to my Saturday outfit'];

export default function Page() { return <Suspense><Styled /></Suspense>; }

function Styled() {
  const params = useSearchParams();
  const { data, add, toast } = useData();
  const style = useStyle();
  const images = useItemImages();
  const { weather } = useWeather();
  const { remaining } = useSpend();
  const allowance = useStylistAllowance(FREE_STYLIST_MESSAGES_PER_DAY);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const sentInitial = useRef(false);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, busy]);

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    if (allowance.left <= 0) { toast('You’ve used today’s free styling sessions', 'error'); return; }
    const next: Msg[] = [...msgs, { role: 'user', content: t }];
    setMsgs(next); setInput(''); setBusy(true); allowance.consume();
    const ctx = { wardrobe: data.wardrobe_items, style, weather: weather ? { temp: weather.temp, summary: weather.summary } : null, budgetRemaining: remaining };
    let result: StylistReply | null = null;
    try {
      const r = await fetch('/api/stylist', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: next.map((m) => ({ role: m.role, content: m.content })).slice(-12),
          wardrobe: data.wardrobe_items.map(({ id, name, brand, category, colour, fit, seasons, occasions, wear_count }) => ({ id, name, brand, category, colour, fit, seasons, occasions, wear_count })),
          style: { aesthetics: style.aesthetics, favourite_colours: style.favourite_colours, disliked_colours: style.disliked_colours, preferred_fits: style.preferred_fits, lifestyle: style.lifestyle, inspiration: style.inspiration },
          weather: ctx.weather, budgetRemaining: remaining,
          occasions: data.occasions.map((o) => ({ name: o.name, date: o.date, dress_code: o.dress_code })),
        }),
      });
      if (r.ok) result = await r.json();
    } catch { /* fall through to local */ }
    if (!result) { await new Promise((res) => setTimeout(res, 450)); result = localStylist(t, ctx); }
    setMsgs((m) => [...m, { role: 'assistant', content: result!.reply, result: result! }]);
    setBusy(false);
  };

  useEffect(() => {
    const q = params.get('q');
    if (q && !sentInitial.current) { sentInitial.current = true; send(q); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const saveOutfit = async (name: string, ids: string[], why: string) => {
    await add('outfit_combinations', { name, item_ids: ids, occasion: null, notes: why, source: 'stylist' });
    toast('Saved to your outfits');
  };
  const schedule = async (name: string, ids: string[], why: string) => {
    const o = await add('outfit_combinations', { name, item_ids: ids, occasion: null, notes: why, source: 'stylist' });
    const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
    if (o) { await add('outfit_calendar', { date: tomorrow, outfit_id: o.id, item_ids: [], occasion_id: null, packing_list: null, notes: null, worn: false }); toast('Planned for tomorrow — change it in Outfit Calendar'); }
  };

  return (
    <div className="mx-auto max-w-4xl">
      {!msgs.length ? (
        <div className="mb-12 grid items-end gap-8 border-b border-mist pb-10 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <p className="label">Get Styled</p>
            <h1 className="h-serif mt-4 text-display">Your stylist knows your wardrobe.</h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink/60">Every outfit is built from the {data.wardrobe_items.length} pieces you own, the weather{weather ? ` (${Math.round(weather.temp)}° in ${weather.place})` : ''} and your style. Purchase ideas are always labelled.</p>
          </div>
          <SmartImage src={img.hallway} alt="" className="hidden aspect-[4/5] sm:block" />
        </div>
      ) : (
        <div className="mb-10 flex items-center justify-between border-b border-mist pb-6">
          <h1 className="h-serif text-[32px]">Get Styled</h1>
          <Button variant="ghost" size="sm" onClick={() => setMsgs([])}><RotateCcw className="h-4 w-4" /> New conversation</Button>
        </div>
      )}

      <div className="space-y-6">
        {msgs.map((m, i) => m.role === 'user' ? (
          <div key={i} className="flex justify-end"><p className="max-w-[85%] bg-stone px-5 py-3.5 text-[15px] text-ink">{m.content}</p></div>
        ) : (
          <div key={i} className="animate-rise">
            <div className="flex items-start gap-3">
              <span className="mt-1 font-serif text-[13px] uppercase tracking-[0.2em] text-ink/40">D</span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] leading-relaxed text-ink/85">{m.content}</p>
                <div className="mt-4 space-y-4">
                  {m.result?.outfits.map((o, j) => {
                    const its = o.item_ids.map((id) => data.wardrobe_items.find((w) => w.id === id)).filter(Boolean) as typeof data.wardrobe_items;
                    return (
                      <article key={j} className="border-t border-mist pt-5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="h-serif text-[24px]">{o.name}</h3><span className="label">From your wardrobe</span></div>
                        <div className="scroller mt-3 !gap-2.5">
                          {its.map((it) => (
                            <Link href={`/wardrobe?item=${it.id}`} key={it.id} className="w-[104px] sm:w-[120px]">
                              <SmartImage src={images[it.id]?.[0]} alt={it.name} fallbackLabel={it.name} className="aspect-[3/4]" />
                              <p className="mt-1.5 line-clamp-1 text-[12px] font-medium">{it.name}</p>
                              <p className="text-[11px] text-ink/45">{it.category}</p>
                            </Link>
                          ))}
                        </div>
                        <p className="mt-3 text-[13.5px] leading-relaxed text-ink/70"><span className="text-ink">Why it works — </span>{o.why}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Button size="sm" variant="secondary" onClick={() => saveOutfit(o.name, o.item_ids, o.why)}><Bookmark className="h-4 w-4" /> Save outfit</Button>
                          <Button size="sm" variant="ghost" onClick={() => schedule(o.name, o.item_ids, o.why)}><CalendarPlus className="h-4 w-4" /> Plan for tomorrow</Button>
                        </div>
                      </article>
                    );
                  })}
                  {!!m.result?.suggestions.length && (
                    <div className="border-t border-mist pt-5">
                      <p className="label mb-2">Purchase ideas — you don’t own these</p>
                      <ul className="space-y-2">{m.result.suggestions.map((s, k) => (
                        <li key={k} className="flex items-center justify-between gap-3 text-[13.5px]"><span>{s.idea}</span><Link href={`/discover?category=${encodeURIComponent(s.category)}`} className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium link-underline"><ShoppingBag className="h-3.5 w-3.5" /> Browse</Link></li>
                      ))}</ul>
                    </div>
                  )}
                </div>
                <p className="mt-2 text-[11px] text-ink/35">{m.result?.engine === 'claude' ? 'Styled by Claude with your wardrobe data' : 'Styled by DVYZE’s outfit engine (add ANTHROPIC_API_KEY for conversational AI)'}</p>
              </div>
            </div>
          </div>
        ))}
        {busy && <div className="flex items-center gap-3 text-[13.5px] text-ink/50"><Sparkles className="h-4 w-4 animate-pulse text-ink/40" strokeWidth={1.4} /> Looking through your wardrobe…</div>}
        <div ref={endRef} />
      </div>

      <div className={cx('sticky bottom-20 z-20 mt-8 lg:bottom-6')}>
        {!msgs.length && <div className="scroller mb-3 !gap-2">{PROMPTS.map((p) => <button key={p} onClick={() => send(p)} className="h-9 whitespace-nowrap bg-ivory px-3.5 text-[13px] text-ink/65 hover:text-ink">{p}</button>)}</div>}
        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-end gap-2 border border-mist bg-white p-2">
          <textarea rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }} placeholder="Ask anything — “what goes with my camel coat?”" className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[16px] outline-none placeholder:text-ink/35" aria-label="Message your stylist" />
          <Button type="submit" className="!h-10 !w-10 !px-0" disabled={!input.trim() || busy} aria-label="Send"><ArrowUp className="h-5 w-5" /></Button>
        </form>
        <p className="mt-2 text-center text-[11px] text-ink/40">{allowance.isMember ? 'DVYZE Intelligence: unlimited styling' : <>{allowance.left} of {FREE_STYLIST_MESSAGES_PER_DAY} free messages left today · <Link href="/membership" className="link-underline">Unlimited with Intelligence</Link></>}</p>
      </div>
    </div>
  );
}
