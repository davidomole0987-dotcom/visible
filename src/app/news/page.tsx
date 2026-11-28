'use client';
import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useStories } from '@/lib/hooks';
import { SNAPSHOT_COMPILED } from '@/lib/catalogue/trend-stories';
import { Chip, PageHeader, SmartImage, fmtDate } from '@/components/ui';

const KINDS = ['All', 'Collaboration', 'Celebrity', 'Runway', 'Release', 'Trend', 'Culture'] as const;

export default function NewsPage() {
  const { stories, live, loading } = useStories();
  const [kind, setKind] = useState<(typeof KINDS)[number]>('All');
  const list = useMemo(() => [...stories].filter((s) => kind === 'All' || s.kind === kind)
    .sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? '')), [stories, kind]);

  return (
    <div>
      <PageHeader kicker="Fashion News" title="The latest, summarised." intro={live ? 'Live stories from connected news sources, refreshed hourly. Every summary links to the original.' : `Researched edit compiled ${fmtDate(SNAPSHOT_COMPILED)}. Every summary is written by DVYZE and links to the original source.`} />
      <div className="mb-8 flex flex-wrap gap-1">{KINDS.map((k) => <Chip key={k} active={kind === k} onClick={() => setKind(k)}>{k}</Chip>)}</div>
      {loading && !stories.length ? <div className="shimmer h-64 rounded-[10px]" /> : (
        <div className="glass divide-y divide-ink/[0.06]">
          {list.map((s, i) => (
            <a key={s.id} href={s.source_url} target="_blank" rel="noopener noreferrer" className="reveal group grid gap-5 p-5 transition hover:bg-white/40 sm:grid-cols-[180px_1fr_auto] sm:items-center sm:p-6" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
              <SmartImage src={s.image} alt="" className="aspect-[16/10] sm:aspect-[4/3]" imgClassName="group-hover:scale-[1.03]" />
              <div className="min-w-0">
                <p className="label">{s.kind} · {s.trend}</p>
                <h2 className="mt-2 text-[20px] font-semibold leading-snug tracking-[-0.015em] group-hover:underline decoration-1 underline-offset-4">{s.headline}</h2>
                <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-ink/60">{s.summary}</p>
                <p className="mt-2 text-[12px] text-ink/40">{s.source_name} · {fmtDate(s.published_at)} · {s.image_credit}</p>
              </div>
              <ArrowUpRight className="hidden h-5 w-5 text-ink/30 transition group-hover:text-ink sm:block" strokeWidth={1.4} />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
