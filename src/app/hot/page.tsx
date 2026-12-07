'use client';
import { useMemo, useState } from 'react';
import { StoryImage } from '@/components/story-image';
import { ViralRow } from '@/components/viral-row';
import { ArrowDown, ArrowUp, ArrowUpRight, Flame, Minus, Play } from 'lucide-react';
import type { TrendStory } from '@/lib/types';
import { useRecommendations, useSignals, useStories, type SignalsPayload } from '@/lib/hooks';
import { SNAPSHOT_COMPILED } from '@/lib/catalogue/trend-stories';
import { Chip, SampleBadge, Segmented, SmartImage, cx, fmtDate, gbp } from '@/components/ui';

const LANES = ['All', 'Streetwear', 'Smart casual', 'High fashion'] as const;
type LaneFilter = (typeof LANES)[number];
const KINDS = ['All', 'Drop', 'Industry', 'Runway', 'Collaboration', 'Spotted', 'Trend', 'Guide'] as const;
const KIND_LABEL: Record<string, string> = { Drop: 'Drops', Industry: 'Industry moves', Runway: 'Runway', Collaboration: 'Collabs', Spotted: 'Spotted', Trend: 'Trends', Guide: 'Guides' };

type HeatRow = SignalsPayload['heat'][number];
const STATUS_ICON = { 'Heating up': ArrowUp, Hot: Flame, Steady: Minus, Cooling: ArrowDown } as const;
const views = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n));

function StatusPill({ status }: { status: HeatRow['status'] }) {
  const Icon = STATUS_ICON[status];
  return (
    <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold', status === 'Cooling' ? 'bg-white/70 text-ink/50' : status === 'Hot' ? 'bg-ink text-white' : 'bg-white/95 text-ink shadow-[0_0_0_0.5px_rgba(20,20,30,0.08)]')}>
      <Icon className="h-3 w-3" strokeWidth={2.2} />{status}
    </span>
  );
}

function HeatBoard({ rows, data, loading }: { rows: HeatRow[]; data: SignalsPayload | null; loading: boolean }) {
  const tiktokLive = data?.status.tiktok === 'live';
  return (
    <section className="glass p-5 sm:p-6" aria-label="Heat right now">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[14px] font-semibold">Heat right now</p>
          <p className="mt-0.5 text-[12.5px] text-ink/50">{tiktokLive ? 'TikTok views, news coverage and what style figures are wearing.' : 'Based on news coverage across the outlets we read.'}</p>
        </div>
        {data?.updated_at && <span className="shrink-0 text-[11.5px] text-ink/40">Updated {new Date(data.updated_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>}
      </div>
      {loading && !data ? <div className="shimmer mt-5 h-72 rounded-[16px]" /> : !rows.length ? (
        <p className="mt-6 text-[13.5px] leading-relaxed text-ink/55">Nothing measurable in this lane yet. Heat only shows when we have real counts behind it.</p>
      ) : (
        <ol className="mt-4 divide-y divide-ink/[0.07]">
          {rows.slice(0, 8).map((h, i) => (
            <li key={h.label} className="grid grid-cols-[22px_1fr_auto] gap-x-3 py-3.5">
              <span className="pt-0.5 text-[13px] font-semibold tabular-nums text-ink/35">{i + 1}</span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[15.5px] font-bold tracking-[-0.015em]">{h.label}</span>
                  <StatusPill status={h.status} />
                  <span className="text-[11.5px] text-ink/40">{h.lane}</span>
                </div>
                <ul className="mt-1.5 space-y-0.5">{h.evidence.slice(0, 3).map((e) => <li key={e} className="text-[12.5px] leading-snug text-ink/60">{e}</li>)}</ul>
                {h.top?.url && <a href={h.top.url} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-semibold text-ink/70 hover:text-ink"><Play className="h-3 w-3" strokeWidth={2.2} />Top video{h.top.author ? ` by @${h.top.author}` : ''}, {views(h.top.views)} views</a>}
              </div>
              <div className="w-[64px] pt-1 text-right">
                <span className="text-[18px] font-bold tabular-nums tracking-[-0.03em]">{h.score}</span>
                <div className="mt-1 h-1 rounded-full bg-ink/[0.07]"><div className="h-full rounded-full bg-ink" style={{ width: `${h.score}%` }} /></div>
              </div>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-4 text-[11.5px] leading-relaxed text-ink/40">The score is built only from the counts listed. {tiktokLive ? `TikTok measured ${fmtDate(data?.status.tiktok_measured_at ?? null)}.` : 'TikTok numbers appear here once it is connected.'}</p>
    </section>
  );
}

function Figures({ data, lane }: { data: SignalsPayload | null; lane: LaneFilter }) {
  const list = (data?.figures ?? []).filter((f) => f.look && (lane === 'All' || f.figure.lane === lane));
  const state = data?.status.figures;
  return (
    <section className="glass p-5 sm:p-6" aria-label="Style figures">
      <p className="text-[14px] font-semibold">What they’re wearing</p>
      <p className="mt-0.5 text-[12.5px] text-ink/50">The latest fits from the style figures we watch. Brands are only named when tagged.</p>
      {list.length ? (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {list.slice(0, 6).map((f) => (
            <a key={f.id} href={f.url} target="_blank" rel="noopener noreferrer" className="group block">
              <SmartImage src={f.image} alt={`${f.figure.name}'s outfit`} className="aspect-[4/5] !rounded-[14px]" imgClassName="group-hover:scale-[1.03]" />
              <p className="mt-2 text-[13px] font-semibold">{f.figure.name}</p>
              <p className="mt-0.5 line-clamp-3 text-[12px] leading-snug text-ink/60">{f.look}</p>
              <p className="mt-1 text-[11px] text-ink/40">{f.platform}, {fmtDate(f.posted_at)}</p>
            </a>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-[16px] bg-white/60 p-4 text-[13px] leading-relaxed text-ink/60">
          {state === 'waiting_first_run' ? 'The first pull is running. Looks appear here within a day.' : state === 'live' ? 'No new looks in this lane in the last few days.' : 'Coming soon. We’re lining up the style figures worth watching, from streetwear to tailoring.'}
        </div>
      )}
    </section>
  );
}

export default function HotPage() {
  const { stories, live, loading } = useStories();
  const { data, loading: sLoading } = useSignals();
  const { scored } = useRecommendations();
  const [lane, setLane] = useState<LaneFilter>('All');
  const [kind, setKind] = useState<(typeof KINDS)[number]>('All');

  const heat = useMemo(() => (data?.heat ?? []).filter((h) => lane === 'All' || h.lane === lane), [data, lane]);
  const list = useMemo(() => stories.filter((s) => (lane === 'All' || s.lane === lane) && (kind === 'All' || s.kind === kind)), [stories, lane, kind]);
  const [lead, ...rest] = list;
  const outlets = data?.status.feeds.filter((f) => f.ok).length ?? 0;
  const related = (s: TrendStory) => scored.filter((r) => r.product.trend_tags.includes(s.trend) || s.related_categories.includes(r.product.category)).slice(0, 3);

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-2xl">
          <p className="label mb-2">Trend Intelligence</p>
          <h1 className="text-display font-bold">What’s actually moving.</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-ink/60">
            {live ? `Live from ${outlets || 'our'} fashion outlets across streetwear, smart casual and high fashion${data?.status.tiktok === 'live' ? ', plus TikTok' : ''}. Refreshed every 30 minutes.` : `DVYZE’s researched edit, compiled ${fmtDate(SNAPSHOT_COMPILED)}. Live feeds load when the server can reach them.`}
          </p>
        </div>
        <Segmented value={lane} onChange={setLane} options={LANES.map((l) => ({ value: l, label: l }))} />
      </header>

      <div className="mb-8"><ViralRow /></div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr] lg:items-start">
        <HeatBoard rows={heat} data={data} loading={sLoading} />
        <Figures data={data} lane={lane} />
      </div>

      <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-[22px] font-bold tracking-[-0.03em]">The feed</h2>
        <div className="scroller !gap-1.5 !pb-0">{KINDS.map((k) => <Chip key={k} active={kind === k} onClick={() => setKind(k)}>{k === 'All' ? 'All' : KIND_LABEL[k]}</Chip>)}</div>
      </div>

      {loading && !stories.length ? <div className="shimmer mt-5 h-[420px] rounded-[20px]" /> : !lead ? <p className="py-20 text-center text-[17px] text-ink/50">No stories in this filter right now.</p> : (
        <>
          <a href={lead.source_url} target="_blank" rel="noopener noreferrer" className="glass group mt-5 grid gap-6 overflow-hidden p-4 sm:p-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-8">
            <StoryImage story={lead} className="aspect-[4/3] !rounded-[16px] lg:aspect-[5/4]" imgClassName="group-hover:scale-[1.015]" />
            <div className="flex flex-col lg:py-3 lg:pr-3">
              <p className="label">{KIND_LABEL[lead.kind] ?? lead.kind}{lead.lane ? `, ${lead.lane}` : ''}</p>
              <h2 className="mt-3 text-[clamp(1.7rem,2.8vw,2.5rem)] font-bold leading-[1.06] tracking-[-0.035em] group-hover:underline decoration-2 underline-offset-[6px]">{lead.headline}</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-ink/65">{lead.summary}</p>
              {lead.why_it_matters && <div className="mt-5 rounded-[14px] bg-white/70 p-4"><p className="text-[13px] font-semibold">What it means for you</p><p className="mt-1 text-[14px] leading-relaxed text-ink/75">{lead.why_it_matters}</p></div>}
              <div className="mt-auto flex items-center justify-between pt-6 text-[12px] text-ink/45"><span>{lead.source_name}, {fmtDate(lead.published_at)}</span><span className="inline-flex items-center gap-1 font-semibold text-ink">Read <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} /></span></div>
            </div>
          </a>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rest.slice(0, 30).map((s) => (
              <article key={s.id} className="glass flex flex-col p-3.5">
                <a href={s.source_url} target="_blank" rel="noopener noreferrer" className="group block">
                  <StoryImage story={s} className="aspect-[16/10] !rounded-[14px]" imgClassName="group-hover:scale-[1.02]" />
                  <p className="mt-3 px-1 text-[12px] font-semibold text-ink/50">{KIND_LABEL[s.kind] ?? s.kind}{s.lane ? `, ${s.lane}` : ''}</p>
                  <h3 className="mt-1 px-1 text-[17px] font-bold leading-snug tracking-[-0.02em] group-hover:underline decoration-1 underline-offset-4">{s.headline}</h3>
                </a>
                {s.why_it_matters ? <p className="mt-2 px-1 text-[13px] leading-relaxed text-ink/70"><span className="font-semibold text-ink">For you: </span>{s.why_it_matters}</p> : <p className="mt-2 line-clamp-3 px-1 text-[13px] leading-relaxed text-ink/60">{s.summary}</p>}
                {related(s).length > 0 && (
                  <div className="mt-3 flex gap-2 px-1">
                    {related(s).map((r) => (
                      <a key={r.product.id} href={r.product.product_url} target="_blank" rel="noopener noreferrer sponsored" className="relative w-1/3">
                        <SmartImage src={r.product.image_url} alt={r.product.name} className="aspect-[3/4] !rounded-[10px]" />
                        {r.product.is_sample && <SampleBadge className="absolute left-1 top-1 !text-[9.5px]" />}
                        <p className="mt-1 line-clamp-1 text-[11px]">{r.product.name}</p>
                        <p className="text-[11px] font-semibold">{gbp(r.product.sale_price ?? r.product.price)}</p>
                      </a>
                    ))}
                  </div>
                )}
                <p className="mt-auto px-1 pt-3 text-[11.5px] text-ink/45">{s.source_name}, {fmtDate(s.published_at)}{s.live ? '' : ', DVYZE edit'}</p>
              </article>
            ))}
          </div>
          <p className="mt-6 text-center text-[12px] text-ink/40">Every story links to the original. Summaries and “for you” lines are written by DVYZE. Images belong to the publications credited.</p>
        </>
      )}
    </div>
  );
}
