'use client';
import Link from 'next/link';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowUp, Bookmark, CalendarPlus, ShoppingBag, Sparkles, RotateCcw, Users } from 'lucide-react';
import { DISCORD_URL } from '@/components/landing-hero';
import { PlusOffer } from '@/components/plus-offer';
import { useData, useItemImages, useStyle } from '@/lib/data/store';
import { useSpend, useStylistAllowance, useWeather } from '@/lib/hooks';
import { localStylist, type StylistReply } from '@/lib/engine/stylist';
import { FREE_STYLIST_MESSAGES_PER_DAY } from '@/lib/config';
import { img } from '@/lib/images';
import { Badge, Button, SmartImage, cx } from '@/components/ui';

interface Msg { role: 'user' | 'assistant'; content: string; result?: StylistReply }

const CHAT_KEY = 'dvyze_stylist_chat';
const PROMPTS = ['What goes with a trench coat?', 'What should I wear today?', 'Build me an outfit for a date', 'What should I wear to a wedding?', 'How can I style my pleated wool trousers?', 'What goes with my suede jacket?', 'What outfits can I create with my wardrobe?', 'What am I missing?', 'Help me build a capsule wardrobe', 'Find alternatives to my Saturday outfit'];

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
  // The conversation is kept on this device, so it picks up where you left off.
  const loaded = useRef(false);
  useEffect(() => { try { const raw = localStorage.getItem(CHAT_KEY); if (raw) setMsgs(JSON.parse(raw)); } catch { /* ignore */ } loaded.current = true; }, []);
  useEffect(() => { if (!loaded.current) return; try { localStorage.setItem(CHAT_KEY, JSON.stringify(msgs.slice(-30))); } catch { /* full */ } }, [msgs]);

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    if (allowance.left <= 0) { toast('Fashion AI is part of DVYZE Plus', 'error'); return; }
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
    if (o) { await add('outfit_calendar', { date: tomorrow, outfit_id: o.id, item_ids: [], occasion_id: null, packing_list: null, notes: null, worn: false }); toast('Planned for tomorrow. Change it in Outfit Calendar'); }
  };

  return (
    <div className="mx-auto max-w-4xl">
      {!msgs.length ? (
        <div className="mb-12 grid items-end gap-8 border-b border-mist pb-10 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <p className="label">Fashion AI</p>
            <h1 className="mt-2 text-display font-bold">Ask it like you’d ask a mate.</h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink/60">What goes with what, what to wear tonight, what to pack, what to do when an order doesn’t show. It knows your {data.wardrobe_items.length} pieces{weather ? `, the weather (${Math.round(weather.temp)}° in ${weather.place})` : ''} and your style.</p>
          </div>
          <SmartImage src={img.hallway} alt="" className="hidden aspect-[4/5] sm:block" />
        </div>
      ) : (
        <div className="mb-10 flex items-center justify-between border-b border-mist pb-6">
          <h1 className="text-[28px] font-bold tracking-[-0.03em]">Fashion AI</h1>
          <Button variant="ghost" size="sm" onClick={() => { setMsgs([]); try { localStorage.removeItem(CHAT_KEY); } catch { /* ignore */ } }}><RotateCcw className="h-4 w-4" /> New conversation</Button>
        </div>
      )}

      <div className="space-y-6">
        {msgs.map((m, i) => m.role === 'user' ? (
          <div key={i} className="flex justify-end"><p className="max-w-[85%] rounded-[18px] rounded-br-[6px] bg-ink px-4 py-3 text-[15px] text-white">{m.content}</p></div>
        ) : (
          <div key={i} className="animate-rise">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-[12px] font-extrabold text-white">D</span>
              <div className="min-w-0 flex-1">
                <p className="rounded-[18px] rounded-tl-[6px] bg-white/80 px-4 py-3 text-[15px] leading-relaxed text-ink/85">{m.content}</p>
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
                        <p className="mt-3 text-[13.5px] leading-relaxed text-ink/70"><span className="text-ink">Why it works: </span>{o.why}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Button size="sm" variant="secondary" onClick={() => saveOutfit(o.name, o.item_ids, o.why)}><Bookmark className="h-4 w-4" /> Save outfit</Button>
                          <Button size="sm" variant="ghost" onClick={() => schedule(o.name, o.item_ids, o.why)}><CalendarPlus className="h-4 w-4" /> Plan for tomorrow</Button>
                        </div>
                      </article>
                    );
                  })}
                  {!!m.result?.suggestions.length && (
                    <div className="border-t border-mist pt-5">
                      <p className="label mb-2">Purchase ideas (you don’t own these)</p>
                      <ul className="space-y-2">{m.result.suggestions.map((s, k) => (
                        <li key={k} className="flex items-center justify-between gap-3 text-[13.5px]"><span>{s.idea}</span><Link href={`/discover?category=${encodeURIComponent(s.category)}`} className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium link-underline"><ShoppingBag className="h-3.5 w-3.5" /> Browse</Link></li>
                      ))}</ul>
                    </div>
                  )}
                </div>
                {m.result?.club_nudge && (
                  <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center gap-3 rounded-[16px] border border-white/90 bg-white/60 p-3.5 transition hover:bg-white/90">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-ink text-white"><Users className="h-4 w-4" strokeWidth={1.8} /></span>
                    <span className="text-[13.5px] leading-snug"><b className="font-semibold">Want real eyes on it?</b> <span className="text-ink/60">Post the fit in The Vision Club and see what the community says.</span></span>
                  </a>
                )}
                {i === msgs.length - 1 && !busy && !!m.result?.quick_replies?.length && (
                  <div className="mt-3 flex flex-wrap gap-2">{m.result.quick_replies.map((q) => <button key={q} onClick={() => send(q)} className="h-9 rounded-full bg-white/85 px-3.5 text-[13px] font-semibold text-ink shadow-[0_0_0_0.5px_rgba(20,20,30,0.1)] hover:bg-ink hover:text-white">{q}</button>)}</div>
                )}
              </div>
            </div>
          </div>
        ))}
        {busy && <div className="flex items-center gap-3 text-[13.5px] text-ink/50"><Sparkles className="h-4 w-4 animate-pulse text-ink/40" strokeWidth={1.4} /> Looking through your wardrobe…</div>}
        <div ref={endRef} className="scroll-mb-56 lg:scroll-mb-40" />
      </div>

      <div className={cx('sticky bottom-[68px] z-20 -mx-3 mt-8 rounded-[24px] bg-[#e7e8ec]/80 p-3 pb-2 backdrop-blur-xl lg:bottom-6')}>
        {!msgs.length && <div className="scroller mb-3 !gap-2">{PROMPTS.map((p) => <button key={p} onClick={() => send(p)} className="h-9 whitespace-nowrap rounded-full bg-white/70 px-3.5 text-[13px] text-ink/70 shadow-[0_0_0_0.5px_rgba(20,20,30,0.08)] hover:bg-white hover:text-ink">{p}</button>)}</div>}
        {!allowance.isMember && allowance.left <= 0 ? (
          <div className="rounded-[20px] border border-white/90 bg-white/85 p-5 backdrop-blur-xl">
            <p className="mb-4 text-center text-[14.5px] font-semibold">Fashion AI is part of DVYZE Plus. It knows your wardrobe, plans your fits and checks in before the day.</p>
            <PlusOffer variant="inline" need="plus" />
          </div>
        ) : (
        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-end gap-2 rounded-[20px] border border-white/90 bg-white/85 p-2 shadow-[0_20px_40px_-30px_rgba(20,22,30,0.5)] backdrop-blur-xl">
            <textarea rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }} placeholder="Ask your stylist anything" className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[16px] outline-none placeholder:text-ink/35" aria-label="Message your stylist" />
            <Button type="submit" className="!h-10 !w-10 !px-0" disabled={!input.trim() || busy} aria-label="Send"><ArrowUp className="h-5 w-5" /></Button>
          </form>
        )}
        <p className="mt-2 text-center text-[11px] text-ink/40">{allowance.isMember ? 'DVYZE Plus: unlimited styling' : allowance.left > 0 ? <>{allowance.left} of {FREE_STYLIST_MESSAGES_PER_DAY} free messages left today · <Link href="/membership" className="link-underline">Unlimited with Plus</Link></> : null}</p>
      </div>
    </div>
  );
}
