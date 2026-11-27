'use client';
import { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, PiggyBank, Scale } from 'lucide-react';
import { CATEGORIES, type Category, type Transaction } from '@/lib/types';
import { useBudget, useData, useStyle } from '@/lib/data/store';
import { useSpend } from '@/lib/hooks';
import { analyseWardrobe } from '@/lib/engine/wardrobe';
import { advise, type Advice } from '@/lib/engine/adviser';
import { occasionInsights } from '@/components/widgets';
import { Badge, Button, Field, Modal, PageHeader, Progress, cx, fmtDate, gbp } from '@/components/ui';
import { PremiumGate } from '@/components/commerce';

export default function BudgetPage() {
  const { data, add, remove, upsertSingleton, toast } = useData();
  const budget = useBudget();
  const style = useStyle();
  const spend = useSpend();
  const report = useMemo(() => analyseWardrobe(data.wardrobe_items), [data.wardrobe_items]);
  const [txOpen, setTxOpen] = useState(false);
  const [limitOpen, setLimitOpen] = useState(false);
  const [goalOpen, setGoalOpen] = useState(false);

  const year = String(new Date().getFullYear());
  const byCat = useMemo(() => {
    const m = new Map<string, number>();
    data.transactions.filter((t) => !t.planned && t.date.startsWith(year)).forEach((t) => m.set(t.category, (m.get(t.category) ?? 0) + Number(t.amount)));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [data.transactions, year]);
  const maxCat = byCat[0]?.[1] ?? 1;
  const history = [...data.transactions].filter((t) => !t.planned).sort((a, b) => b.date.localeCompare(a.date));
  const planned = data.transactions.filter((t) => t.planned).sort((a, b) => a.date.localeCompare(b.date));
  const months = useMemo(() => {
    const out: { label: string; total: number }[] = [];
    for (let k = 5; k >= 0; k--) {
      const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - k);
      const ym = d.toISOString().slice(0, 7);
      out.push({ label: d.toLocaleDateString('en-GB', { month: 'short' }), total: data.transactions.filter((t) => !t.planned && t.date.startsWith(ym)).reduce((s, t) => s + Number(t.amount), 0) });
    }
    return out;
  }, [data.transactions]);
  const maxMonth = Math.max(spend.limit, ...months.map((m) => m.total), 1);
  const goalPct = budget.savings_goal_amount ? budget.savings_goal_saved / budget.savings_goal_amount : 0;

  return (
    <div>
      <PageHeader kicker="My Budget" title={<>Spend with<br /><em className="text-ink/45">intention.</em></>} intro="Track what goes out, plan what’s next, and see what your wardrobe is really costing per wear. Figures are guidance for your own planning, not financial advice."
        actions={<><Button variant="secondary" onClick={() => setLimitOpen(true)}><Pencil className="h-4 w-4" /> Set budget</Button><Button onClick={() => setTxOpen(true)}><Plus className="h-4 w-4" /> Log purchase</Button></>} />

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
        <section className="relative overflow-hidden rounded-xl2 bg-ink p-7 text-paper lg:col-span-7">
          <p className="text-[11px] font-semibold wide uppercase tracking-[0.16em] text-paper/50">{new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</p>
          <div className="mt-4 flex flex-wrap items-end gap-x-10 gap-y-4">
            <div><p className="h-serif text-[88px] leading-[0.85] tabular-nums">{gbp(spend.remaining)}</p><p className="mt-2 text-sm text-paper/60">remaining of {gbp(spend.limit)}</p></div>
            <div className="space-y-1 pb-2 text-sm"><p><span className="text-paper/50">Spent</span> <b className="tabular-nums">{gbp(spend.month, 2)}</b></p><p><span className="text-paper/50">Planned</span> <b className="tabular-nums">{gbp(spend.planned)}</b></p></div>
          </div>
          <div className="mt-6 h-2.5 overflow-hidden rounded-full bg-paper/15"><div className={cx('h-full rounded-full', spend.pct > 1 ? 'bg-[#D58A80]' : 'bg-olive-soft')} style={{ width: `${Math.min(100, spend.pct * 100)}%` }} /></div>
          <div className="mt-8 flex h-36 items-end gap-3" aria-label="Spending over the last six months">
            {months.map((m, i) => (
              <div key={m.label} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-[11px] tabular-nums text-paper/55">{m.total ? gbp(m.total) : ''}</span>
                <div className="relative w-full rounded-t-md bg-paper/10" style={{ height: `${(spend.limit / maxMonth) * 100}%` }}>
                  <div className={cx('absolute inset-x-0 bottom-0 rounded-t-md', i === 5 ? 'bg-olive-soft' : 'bg-paper/45', m.total > spend.limit && 'bg-[#D58A80]')} style={{ height: `${Math.min(100, (m.total / Math.max(spend.limit, 1)) * 100)}%` }} />
                </div>
                <span className="text-[11px] text-paper/55">{m.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-paper/35">Bar height = monthly budget · fill = spent</p>
        </section>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-2 lg:gap-6">
          {[['This year', gbp(spend.year), `of ${gbp(spend.annualLimit)} annual`], ['Wardrobe value', gbp(report.value), `${report.total} pieces`], ['Avg cost per wear', report.avgCostPerWear ? gbp(report.avgCostPerWear, 2) : '—', 'lower is better'], ['Annual left', gbp(Math.max(0, spend.annualLimit - spend.year)), `${Math.round((spend.year / Math.max(spend.annualLimit, 1)) * 100)}% used`]].map(([l, v, s]) => (
            <div key={l} className="card-solid p-5"><p className="label">{l}</p><p className="h-serif mt-3 text-[40px] leading-none tabular-nums">{v}</p><p className="mt-1.5 text-[12px] text-ink/50">{s}</p></div>
          ))}
        </div>

        <section className="card p-6 lg:col-span-5">
          <p className="label mb-4">Where it went · {year}</p>
          {byCat.length ? <div className="space-y-3">{byCat.map(([c, v]) => <div key={c}><div className="mb-1 flex justify-between text-[13px]"><span>{c}</span><span className="font-semibold tabular-nums">{gbp(v)}</span></div><Progress value={v / maxCat} /></div>)}</div> : <p className="text-sm text-ink/55">No purchases logged this year.</p>}
        </section>

        <section className="card-solid p-6 lg:col-span-7">
          <div className="flex items-start justify-between gap-4">
            <div><p className="label">Savings goal</p><h3 className="h-serif mt-2 text-3xl">{budget.savings_goal_name ?? 'No goal set'}</h3></div>
            <Button size="sm" variant="secondary" onClick={() => setGoalOpen(true)}><PiggyBank className="h-4 w-4" /> {budget.savings_goal_name ? 'Update' : 'Set goal'}</Button>
          </div>
          {budget.savings_goal_amount ? (<>
            <div className="mt-4 flex items-baseline gap-2"><span className="h-serif text-5xl tabular-nums">{gbp(budget.savings_goal_saved)}</span><span className="text-sm text-ink/50">of {gbp(budget.savings_goal_amount)}</span></div>
            <div className="mt-3"><Progress value={goalPct} tone="olive" /></div>
            <div className="mt-3 flex gap-2">{[10, 25, 50].map((n) => <Button key={n} size="sm" variant="quiet" onClick={() => upsertSingleton('budgets', { savings_goal_saved: Number(budget.savings_goal_saved) + n })}>+ £{n}</Button>)}</div>
          </>) : <p className="mt-3 text-sm text-ink/55">Saving for a specific piece? Set a goal and track it here.</p>}
          {planned.length > 0 && (
            <div className="mt-6 border-t border-mist/70 pt-4">
              <p className="mb-2 text-[13px] font-semibold">Planned purchases</p>
              <ul className="space-y-2 text-sm">{planned.map((t) => <li key={t.id} className="flex items-center justify-between gap-3"><span>{t.description} <span className="text-ink/45">· {fmtDate(t.date, { day: 'numeric', month: 'short' })}</span></span><span className="flex items-center gap-2"><b className="tabular-nums">{gbp(t.amount)}</b><button aria-label="Mark as bought" title="Mark as bought" onClick={() => { remove('transactions', t.id); add('transactions', { ...t, id: undefined, planned: false, date: new Date().toISOString().slice(0, 10) } as Partial<Transaction>); toast('Moved to purchases'); }} className="rounded-full px-2 py-1 text-[11px] font-semibold hover:bg-stone">Bought</button></span></li>)}</ul>
            </div>
          )}
        </section>

        <section className="lg:col-span-7"><Adviser /></section>

        <section className="card p-6 lg:col-span-5">
          <p className="label mb-4">Purchase history</p>
          {history.length ? (
            <ul className="divide-y divide-mist/70">{history.slice(0, 12).map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0"><p className="truncate font-medium">{t.description}</p><p className="text-[12px] text-ink/45">{t.retailer ?? '—'} · {t.category} · {fmtDate(t.date, { day: 'numeric', month: 'short' })}</p></div>
                <div className="flex items-center gap-1"><b className="tabular-nums">{gbp(t.amount, 2)}</b><button aria-label="Delete" onClick={() => remove('transactions', t.id)} className="rounded-full p-2 text-ink/30 hover:bg-stone hover:text-ink"><Trash2 className="h-3.5 w-3.5" /></button></div>
              </li>
            ))}</ul>
          ) : <p className="text-sm text-ink/55">Nothing logged yet.</p>}
        </section>
      </div>

      <TxModal open={txOpen} onClose={() => setTxOpen(false)} />
      <Modal open={limitOpen} onClose={() => setLimitOpen(false)} title="Your budget" footer={<div className="flex justify-end"><Button form="limit-form" type="submit">Save</Button></div>}>
        <form id="limit-form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const m = Number(f.get('m')); const a = f.get('a') ? Number(f.get('a')) : null; if (!(m >= 0)) { toast('Enter a valid amount', 'error'); return; } upsertSingleton('budgets', { monthly_limit: m, annual_limit: a }); upsertSingleton('style_preferences', { monthly_budget: m }); setLimitOpen(false); toast('Budget updated'); }} className="space-y-4">
          <Field label="Monthly allowance (£)"><input name="m" className="input" inputMode="decimal" defaultValue={budget.monthly_limit} required /></Field>
          <Field label="Annual allowance (£)" hint="Optional. Defaults to 12 × monthly."><input name="a" className="input" inputMode="decimal" defaultValue={budget.annual_limit ?? ''} /></Field>
        </form>
      </Modal>
      <Modal open={goalOpen} onClose={() => setGoalOpen(false)} title="Savings goal" footer={<div className="flex justify-end"><Button form="goal-form" type="submit">Save</Button></div>}>
        <form id="goal-form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); upsertSingleton('budgets', { savings_goal_name: String(f.get('n') || '') || null, savings_goal_amount: Number(f.get('a')) || null, savings_goal_saved: Number(f.get('s')) || 0 }); setGoalOpen(false); }} className="space-y-4">
          <Field label="Saving for"><input name="n" className="input" defaultValue={budget.savings_goal_name ?? ''} placeholder="e.g. Wedding suit" /></Field>
          <div className="grid grid-cols-2 gap-3"><Field label="Target (£)"><input name="a" className="input" inputMode="decimal" defaultValue={budget.savings_goal_amount ?? ''} /></Field><Field label="Saved so far (£)"><input name="s" className="input" inputMode="decimal" defaultValue={budget.savings_goal_saved} /></Field></div>
        </form>
      </Modal>
    </div>
  );
}

function TxModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { add, toast } = useData();
  const [planned, setPlanned] = useState(false);
  return (
    <Modal open={open} onClose={onClose} title={planned ? 'Plan a purchase' : 'Log a purchase'} footer={<div className="flex justify-end"><Button form="tx-form" type="submit">Save</Button></div>}>
      <form id="tx-form" className="space-y-4" onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const amount = Number(f.get('amount'));
        if (!String(f.get('desc')).trim() || !(amount > 0)) { toast('Add a description and an amount', 'error'); return; }
        await add('transactions', { description: String(f.get('desc')).trim(), amount, category: String(f.get('cat')), retailer: String(f.get('ret') || '') || null, date: String(f.get('date')), wardrobe_item_id: null, planned });
        toast(planned ? 'Added to planned purchases' : 'Purchase logged'); onClose();
      }}>
        <div className="flex gap-2"><button type="button" onClick={() => setPlanned(false)} className={cx('h-9 rounded-full px-4 text-[13px] font-semibold', !planned ? 'bg-ink text-paper' : 'bg-stone')}>Bought</button><button type="button" onClick={() => setPlanned(true)} className={cx('h-9 rounded-full px-4 text-[13px] font-semibold', planned ? 'bg-ink text-paper' : 'bg-stone')}>Planned</button></div>
        <Field label="What"><input name="desc" className="input" required /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Amount (£)"><input name="amount" className="input" inputMode="decimal" required /></Field><Field label="Date"><input name="date" type="date" className="input" defaultValue={new Date().toISOString().slice(0, 10)} /></Field></div>
        <div className="grid grid-cols-2 gap-3"><Field label="Category"><select name="cat" className="input">{[...CATEGORIES, 'Grooming', 'Other'].map((c) => <option key={c}>{c}</option>)}</select></Field><Field label="Retailer"><input name="ret" className="input" /></Field></div>
      </form>
    </Modal>
  );
}

function Adviser() {
  const { data } = useData();
  const budget = useBudget();
  const style = useStyle();
  const spend = useSpend();
  const [form, setForm] = useState({ name: '', price: '', category: 'Shirts' as Category, colour: '', urgent: false });
  const [res, setRes] = useState<Advice | null>(null);
  const needs = occasionInsights(data.occasions, data.wardrobe_items).filter((o) => o.needsShopping).map((o) => `${o.occasion.name} (Suits & formalwear)`);
  const run = () => {
    const price = Number(form.price);
    if (!form.name || !(price > 0)) return;
    setRes(advise({ name: form.name, price, category: form.category, colour: form.colour, urgent: form.urgent }, { wardrobe: data.wardrobe_items, style, remaining: spend.remaining, monthly: Number(budget.monthly_limit), upcomingNeeds: needs }));
  };
  return (
    <PremiumGate feature="purchaseAdviser">
      <div className="card-solid p-6">
        <div className="flex items-center gap-2"><Scale className="h-5 w-5" strokeWidth={1.5} /><h3 className="h-serif text-3xl">Purchase Adviser</h3></div>
        <p className="mt-1 text-[13px] text-ink/55">Thinking about buying something? FORM checks it against your budget, wardrobe and plans.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Field label="Item"><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Navy overshirt" /></Field>
          <Field label="Price (£)"><input className="input" inputMode="decimal" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></Field>
          <Field label="Category"><select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Colour"><input className="input" value={form.colour} onChange={(e) => setForm({ ...form, colour: e.target.value })} placeholder="e.g. Navy" /></Field>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={form.urgent} onChange={(e) => setForm({ ...form, urgent: e.target.checked })} className="h-4 w-4 accent-ink" /> I need this soon</label>
          <Button onClick={run} disabled={!form.name || !form.price}>Evaluate</Button>
        </div>
        {data.wishlist_items.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5"><span className="text-[12px] text-ink/45">From Saved:</span>{data.wishlist_items.slice(0, 4).map((w) => <button key={w.id} onClick={() => setForm({ name: w.name, price: String(w.current_price ?? ''), category: (w.category as Category) ?? 'Shirts', colour: '', urgent: w.priority === 'high' })} className="rounded-full bg-stone px-2.5 py-1 text-[11px] font-medium hover:bg-mist">{w.name}</button>)}</div>}
        {res && (
          <div className="mt-6 animate-rise rounded-2xl border border-mist/70 bg-paper p-5">
            <div className="flex items-center gap-4">
              <span className={cx('h-serif rounded-2xl px-5 py-2 text-4xl', res.verdict === 'BUY' && 'bg-[#DCE3CF] text-[#3F5A2B]', res.verdict === 'WAIT' && 'bg-[#EADFC8] text-[#7A5A21]', res.verdict === 'SKIP' && 'bg-[#EFD7D2] text-[#8A3B34]')}>{res.verdict}</span>
              <p className="text-[14px] leading-snug">{res.summary}</p>
            </div>
            <ul className="mt-4 space-y-2">{res.points.map((p) => <li key={p.label} className="flex gap-3 text-[13px]"><Badge tone={p.tone === 'good' ? 'good' : p.tone === 'warn' ? 'warn' : 'bad'} className="w-24 justify-center">{p.label}</Badge><span className="text-ink/75">{p.text}</span></li>)}</ul>
            <p className="mt-4 text-[11px] text-ink/40">Guidance based on your own budget settings — not financial advice.</p>
          </div>
        )}
      </div>
    </PremiumGate>
  );
}
