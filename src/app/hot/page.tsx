'use client';
import { useMemo, useState } from 'react';
import { ArrowUpRight, Info } from 'lucide-react';
import type { TrendStory } from '@/lib/types';
import { useRecommendations, useStories } from '@/lib/hooks';
import { SNAPSHOT_COMPILED } from '@/lib/catalogue/trend-stories';
import { Badge, Chip, SampleBadge, SmartImage, cx, fmtDate, gbp } from '@/components/ui';

const STAGES: TrendStory['trend_stage'][] = ['emerging', 'viral', 'established', 'seasonal', 'declining'];
const STAGE_COPY: Record<string, string> = { emerging: 'Early signals across collections and press', viral: 'Rapid spread on social platforms', established: 'Widely adopted, safe to invest in', seasonal: 'Tied to this time of year', declining: 'Peaked — fading from coverage' };
const KINDS = ['All', 'Trend', 'Celebrity', 'Runway', 'Collaboration', 'Release', 'Culture'] as const;

export default function HotPage() {
  const { stories, live, loading } = useStories();
  const { scored } = useRecommendations();
  const [kind, setKind] = useState<(typeof KINDS)[number]>('All');
  const [stage, setStage] = useState<string | null>(null);
  const list = useMemo(() => stories.filter((s) => (kind === 'All' || s.kind === kind) && (!stage || s.trend_stage === stage)), [stories, kind, stage]);
  const [lead, ...rest] = list;
  const trends = useMemo(() => {
    const m = new Map<string, { trend: string; stage: TrendStory['trend_stage']; n: number }>();
    stories.forEach((s) => { const e = m.get(s.trend); m.set(s.trend, { trend: s.trend, stage: e?.stage ?? s.trend_stage, n: (e?.n ?? 0) + 1 }); });
    return [...m.values()];
  }, [stories]);

  const related = (s: TrendStory) => scored.filter((r) => r.product.trend_tags.includes(s.trend) || s.related_categories.includes(r.product.category)).slice(0, 3);

  return (
    <div>
      <header className="mb-8 border-b border-ink pb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label mb-2">The FORM feed</p>
            <h1 className="h-serif text-[clamp(3.4rem,9vw,8rem)] leading-[0.86] tracking-tight">What’s Hot?</h1>
          </div>
          <p className="max-w-xs text-[13px] leading-relaxed text-ink/55">
            {live ? 'Live stories from connected news sources, refreshed hourly, alongside FORM’s researched edit.' : `Researched edit compiled ${fmtDate(SNAPSHOT_COMPILED)} from the publications linked on each story.`} Trend stages are editorial judgements, not measured popularity.
          </p>
        </div>
        <div className="scroller mt-6 !gap-2 !pb-0">
          {KINDS.map((k) => <Chip key={k} active={kind === k} onClick={() => setKind(k)}>{k}</Chip>)}
          <span className="mx-1 w-px shrink-0 bg-mist" />
          {STAGES.map((s) => <Chip key={s} active={stage === s} onClick={() => setStage(stage === s ? null : s)}><span className="capitalize">{s}</span></Chip>)}
        </div>
      </header>

      {loading && !stories.length ? <div className="shimmer h-[500px] rounded-xl2" /> : !lead ? <p className="h-serif py-20 text-center text-3xl text-ink/50">No stories in this filter.</p> : (
        <>
          <a href={lead.source_url} target="_blank" rel="noopener noreferrer" className="group grid overflow-hidden rounded-xl2 bg-ink text-paper lg:grid-cols-[1.35fr_1fr]">
            <SmartImage src={lead.image} alt="" className="aspect-[4/3] lg:aspect-auto lg:min-h-[560px]" imgClassName="group-hover:scale-[1.02]" />
            <div className="flex flex-col p-7 sm:p-10">
              <div className="flex flex-wrap gap-2"><Badge className="!bg-paper !text-ink">{lead.kind}</Badge><Badge className="!bg-paper/15 !text-paper capitalize">{lead.trend_stage}</Badge></div>
              <h2 className="h-serif mt-5 text-[clamp(2.2rem,4vw,3.6rem)] leading-[1]">{lead.headline}</h2>
              <p className="mt-5 text-[15px] leading-relaxed text-paper/75">{lead.summary}</p>
              {lead.why_it_matters && <div className="mt-6 border-l-2 border-olive pl-4"><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-olive-soft">Why it matters to you</p><p className="mt-1.5 text-[14px] text-paper/85">{lead.why_it_matters}</p></div>}
              <div className="mt-auto flex items-center justify-between pt-8 text-[12px] text-paper/50"><span>{lead.source_name} · {fmtDate(lead.published_at)}</span><span className="inline-flex items-center gap-1 font-semibold text-paper">Read <ArrowUpRight className="h-3.5 w-3.5" /></span></div>
              <p className="mt-2 text-[11px] text-paper/35">{lead.image_credit}</p>
            </div>
          </a>

          <div className="mt-10 grid gap-x-6 gap-y-12 lg:grid-cols-12">
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:col-span-8">
              {rest.map((s, i) => (
                <article key={s.id} className={cx(i % 5 === 0 && 'sm:col-span-2')}>
                  <a href={s.source_url} target="_blank" rel="noopener noreferrer" className="group block">
                    <SmartImage src={s.image} alt="" className={cx('rounded-xl2', i % 5 === 0 ? 'aspect-[16/9]' : 'aspect-[4/3]')} imgClassName="group-hover:scale-[1.03]" />
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-olive-deep"><span>{s.kind}</span><span className="text-ink/25">/</span><span>{s.trend}</span><Badge className="!normal-case !tracking-normal capitalize">{s.trend_stage}</Badge></div>
                    <h3 className={cx('h-serif mt-2 leading-[1.04] group-hover:underline decoration-1 underline-offset-4', i % 5 === 0 ? 'text-[clamp(2rem,3.4vw,2.8rem)]' : 'text-[28px]')}>{s.headline}</h3>
                  </a>
                  <p className="mt-3 text-[14px] leading-relaxed text-ink/70">{s.summary}</p>
                  {s.why_it_matters && <p className="mt-3 text-[13.5px] leading-relaxed"><b className="font-semibold">Why it matters:</b> <span className="text-ink/70">{s.why_it_matters}</span></p>}
                  <p className="mt-3 text-[12px] text-ink/45"><a href={s.source_url} target="_blank" rel="noopener noreferrer" className="link-underline font-semibold text-ink/70">{s.source_name}</a> · {fmtDate(s.published_at)} · {s.image_credit}</p>
                  {related(s).length > 0 && (
                    <div className="mt-4 flex gap-2.5">
                      {related(s).map((r) => (
                        <a key={r.product.id} href={r.product.product_url} target="_blank" rel="noopener noreferrer sponsored" className="relative w-[30%] max-w-[120px]">
                          <SmartImage src={r.product.image_url} alt={r.product.name} className="aspect-[3/4] rounded-lg" />
                          {r.product.is_sample && <SampleBadge className="absolute left-1 top-1 !text-[9px]" />}
                          <p className="mt-1 line-clamp-1 text-[11px]">{r.product.name}</p>
                          <p className="text-[11px] font-semibold">{gbp(r.product.sale_price ?? r.product.price)}</p>
                        </a>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>

            <aside className="lg:col-span-4">
              <div className="sticky top-6 space-y-6">
                <section className="card-solid p-6">
                  <h2 className="h-serif text-3xl">Trend board</h2>
                  <p className="mt-1 text-[12px] text-ink/50">Where each movement sits right now.</p>
                  <div className="mt-5 space-y-5">
                    {STAGES.map((st) => {
                      const ts = trends.filter((t) => t.stage === st);
                      if (!ts.length) return null;
                      return (
                        <div key={st}>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-olive-deep capitalize">{st}</p>
                          <p className="text-[11px] text-ink/45">{STAGE_COPY[st]}</p>
                          <div className="mt-2 flex flex-wrap gap-1.5">{ts.map((t) => <Badge key={t.trend} tone={st === 'declining' ? 'neutral' : 'olive'}>{t.trend}</Badge>)}</div>
                        </div>
                      );
                    })}
                  </div>
                </section>
                <section className="flex gap-3 rounded-xl2 bg-stone/60 p-5 text-[12.5px] leading-relaxed text-ink/65">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>FORM summarises each story in its own words and links to the original. Photography is licensed mood imagery, not the event itself. Viral statistics are only shown when a verified source provides them — currently none are connected, so social signals here are qualitative.</p>
                </section>
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
