'use client';
import { useEffect, useState } from 'react';
import { Copy, LogOut, RotateCcw, CheckCircle2, CircleDashed } from 'lucide-react';
import { DEFAULT_WEIGHTS, type Weights } from '@/lib/types';
import { useData, useProfile } from '@/lib/data/store';
import { RETAILERS } from '@/lib/catalogue/retailers';
import { Button, Field, PageHeader, cx } from '@/components/ui';
import { PremiumGate } from '@/components/commerce';

interface Status { supabase: boolean; supabaseServiceRole: boolean; claude: boolean; stripe: boolean; stripeWebhook: boolean; news: string | null; weather: string; retailers: Record<string, string> }

const WEIGHT_LABELS: Record<keyof Weights, string> = { style: 'Personal style', wardrobe: 'Wardrobe fit & gaps', budget: 'Budget suitability', trend: 'Trend relevance', versatility: 'Versatility' };

export default function SettingsPage() {
  const { data, mode, upsertSingleton, resetDemo, signOut, toast } = useData();
  const profile = useProfile();
  const [w, setW] = useState<Weights>(profile.recommendation_weights ?? DEFAULT_WEIGHTS);
  const [name, setName] = useState(profile.display_name ?? '');
  const [status, setStatus] = useState<Status | null>(null);
  const [statusErr, setStatusErr] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  useEffect(() => { fetch('/api/integrations').then((r) => (r.ok ? r.json() : Promise.reject())).then(setStatus).catch(() => setStatusErr(true)); }, []);
  const total = Object.values(w).reduce((a, b) => a + b, 0);

  const exportData = async () => {
    const json = JSON.stringify(data, null, 2);
    try { await navigator.clipboard.writeText(json); toast('Your data was copied as JSON'); }
    catch { const blob = new Blob([json], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'form-export.json'; a.click(); }
  };

  const rows: { label: string; ok: boolean; detail: string; env: string }[] = status ? [
    { label: 'Database, auth & storage', ok: status.supabase, detail: status.supabase ? 'Supabase connected' : 'Demo mode — data lives in this browser', env: 'NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY' },
    { label: 'Server jobs (webhooks, sync)', ok: status.supabaseServiceRole, detail: status.supabaseServiceRole ? 'Service role key present' : 'Needed for Stripe webhook and retailer sync', env: 'SUPABASE_SERVICE_ROLE_KEY' },
    { label: 'AI stylist', ok: status.claude, detail: status.claude ? 'Claude API connected' : 'Using DVYZE’s built-in outfit engine', env: 'ANTHROPIC_API_KEY' },
    { label: 'Payments', ok: status.stripe && status.stripeWebhook, detail: status.stripe ? (status.stripeWebhook ? 'Stripe connected' : 'Webhook secret missing') : 'Demo membership toggle only', env: 'STRIPE_SECRET_KEY, STRIPE_PRICE_MONTHLY, STRIPE_PRICE_ANNUAL, STRIPE_WEBHOOK_SECRET' },
    { label: 'Fashion news', ok: !!status.news, detail: status.news ? `Live via ${status.news}` : 'Researched snapshot (27 Nov 2026)', env: 'NEWSAPI_KEY or GNEWS_API_KEY' },
    { label: 'Weather', ok: true, detail: 'Open-Meteo — live, no key needed', env: '—' },
  ] : [];

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader kicker="Settings" title="Settings" />
      <div className="space-y-10">
        <section>
          <h2 className="h-serif mb-4 text-[26px]">Profile</h2>
          <div className="glass flex flex-col gap-3 p-6 sm:flex-row sm:items-end">
            <Field label="Display name" className="flex-1"><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Button onClick={() => { upsertSingleton('profiles', { display_name: name || null }); toast('Saved'); }}>Save</Button>
          </div>
        </section>

        <section>
          <h2 className="h-serif mb-1 text-[26px]">Recommendation weights</h2>
          <p className="mb-4 text-[13px] text-ink/55">How DVYZE ranks products. Affiliate commission is never a factor, and sponsored items are labelled.</p>
          <PremiumGate feature="weightTuning" compact>
            <div className="glass space-y-5 p-6">
              {(Object.keys(WEIGHT_LABELS) as (keyof Weights)[]).map((k) => (
                <label key={k} className="grid grid-cols-[150px_1fr_44px] items-center gap-4 text-[13.5px]"><span>{WEIGHT_LABELS[k]}</span><input type="range" min={0} max={50} value={w[k]} onChange={(e) => setW({ ...w, [k]: Number(e.target.value) })} className="accent-ink" /><span className="text-right font-medium tabular-nums">{Math.round((w[k] / Math.max(total, 1)) * 100)}%</span></label>
              ))}
              <div className="flex justify-between pt-2"><Button variant="ghost" size="sm" onClick={() => setW(DEFAULT_WEIGHTS)}><RotateCcw className="h-4 w-4" /> Default (25/25/20/15/15)</Button><Button size="sm" onClick={() => { upsertSingleton('profiles', { recommendation_weights: w }); toast('Weights saved'); }}>Save weights</Button></div>
            </div>
          </PremiumGate>
        </section>

        <section id="integrations">
          <h2 className="h-serif mb-1 text-[26px]">Integrations</h2>
          <p className="mb-4 text-[13px] text-ink/55">What’s genuinely live right now. Keys are set as server environment variables — never in the browser.</p>
          {statusErr && <p className="rounded-xl bg-stone px-4 py-3 text-[13.5px]">Couldn’t reach the server status endpoint (static preview?). Every service is in demo mode.</p>}
          <div className="glass divide-y divide-ink/[0.06] px-5">
            {rows.map((r) => (
              <div key={r.label} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:gap-4">
                <span className="flex items-center gap-2 font-medium sm:w-60">{r.ok ? <CheckCircle2 className="h-4 w-4 text-[#3F5A2B]" /> : <CircleDashed className="h-4 w-4 text-ink/35" />}{r.label}</span>
                <span className="flex-1 text-[13px] text-ink/60">{r.detail}</span>
                {!r.ok && <code className="text-[11px] text-ink/45">{r.env}</code>}
              </div>
            ))}
          </div>
          <div className="mt-4 card p-4">
            <p className="mb-3 text-[13.5px] font-medium">Retailer feeds</p>
            <div className="grid gap-x-6 gap-y-1.5 text-[13px] sm:grid-cols-2">{RETAILERS.map((r) => {
              const st = status?.retailers[r.id] ?? r.integration_status;
              return <div key={r.id} className="flex justify-between"><span>{r.name}</span><span className={cx(st === 'live' ? 'font-medium text-[#3F5A2B]' : 'text-ink/45')}>{st === 'live' ? 'Live' : st === 'awaiting_credentials' ? `${r.integration === 'affiliate_awin' ? 'Awin' : r.integration === 'affiliate_rakuten' ? 'Rakuten' : r.shopify_domain ? 'Brand feed' : 'Feed'}${r.shopify_domain ? ' — connects on deploy' : ' — needs credentials'}` : 'No integration yet'}</span></div>;
            })}</div>
          </div>
        </section>

        <section>
          <h2 className="h-serif mb-4 text-[26px]">Your data</h2>
          <div className="glass flex flex-wrap gap-2 p-6">
            <Button variant="secondary" onClick={exportData}><Copy className="h-4 w-4" /> Export as JSON</Button>
            {mode === 'demo' && (confirmReset
              ? <><Button variant="danger" onClick={() => { resetDemo(); setConfirmReset(false); }}>Yes, reset everything</Button><Button variant="ghost" onClick={() => setConfirmReset(false)}>Cancel</Button></>
              : <Button variant="ghost" onClick={() => setConfirmReset(true)}><RotateCcw className="h-4 w-4" /> Reset demo data</Button>)}
            {mode === 'supabase' && <Button variant="ghost" onClick={signOut}><LogOut className="h-4 w-4" /> Sign out</Button>}
          </div>
          <p className="mt-2 text-[12px] text-ink/45">To delete your account and all data, contact support. DVYZE never stores card details — payments are handled by Stripe.</p>
        </section>
      </div>
    </div>
  );
}
