'use client';
import { useMemo, useState } from 'react';
import { StoryImage } from '@/components/story-image';
import { ViralRow } from '@/components/viral-row';
import { ArrowUpRight } from 'lucide-react';
import { useStories } from '@/lib/hooks';
import { SNAPSHOT_COMPILED } from '@/lib/catalogue/trend-stories';
import { Chip, PageHeader, Segmented, SmartImage, fmtDate } from '@/components/ui';

const LANES = ['All', 'Streetwear', 'Smart casual', 'High fashion'] as const;
const KINDS = ['All', 'Drop', 'Industry', 'Runway', 'Collaboration', 'Spotted', 'Trend', 'Guide'] as const;
const KIND_LABEL: Record<string, string> = { Drop: 'Drops', Industry: 'Industry moves', Runway: 'Runway', Collaboration: 'Collabs', Spotted: 'Spotted', Trend: 'Trends', Guide: 'Guides' };

export default function NewsPage() {
  const { stories, live, loading } = useStories();
  const [lane, setLane] = useState<(typeof LANES)[number]>('All');
  const [kind, setKind] = useState<(typeof KINDS)[number]>('All');
  const list = useMemo(() => stories.filter((s) => (lane === 'All' || s.lane === lane) && (kind === 'All' || s.kind === kind)), [stories, lane, kind]);

  return (
    <div>
      <PageHeader kicker="Fashion News" title="The latest, summarised." intro={live ? 'Drops, industry moves, runway and the stories worth knowing, from streetwear to tailoring. Refreshed every 30 minutes, every story linked to the original.' : `Researched edit compiled ${fmtDate(SNAPSHOT_COMPILED)}. Every summary is written by DVYZE and links to the original source.`} />
      <div className="mb-10"><ViralRow /></div>
      <h2 className="mb-3 text-[20px] font-bold tracking-[-0.03em]">The latest</h2>
      <div className="mb-3"><Segmented value={lane} onChange={setLane} options={LANES.map((l) => ({ value: l, label: l }))} /></div>
      <div className="scroller mb-6 !gap-1.5">{KINDS.map((k) => <Chip key={k} active={kind === k} onClick={() => setKind(k)}>{k === 'All' ? 'All' : KIND_LABEL[k]}</Chip>)}</div>
      {loading && !stories.length ? <div className="shimmer h-64 rounded-[20px]" /> : !list.length ? <p className="py-16 text-center text-[15px] text-ink/50">No stories in this filter right now.</p> : (
        <div className="glass divide-y divide-ink/[0.06] p-1.5 sm:p-2">
          {list.slice(0, 60).map((s, i) => (
            <a key={s.id} href={s.source_url} target="_blank" rel="noopener noreferrer" className="reveal group grid gap-4 rounded-[16px] p-3.5 transition hover:bg-white/60 sm:grid-cols-[168px_1fr_auto] sm:items-center sm:gap-5 sm:p-4" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
              <StoryImage story={s} className="aspect-[16/10] !rounded-[12px] sm:aspect-[4/3]" imgClassName="group-hover:scale-[1.03]" />
              <div className="min-w-0">
                <p className="text-[12px] font-semibold text-ink/50">{KIND_LABEL[s.kind] ?? s.kind}{s.lane ? `, ${s.lane}` : ''}</p>
                <h2 className="mt-1 text-[18px] font-bold leading-snug tracking-[-0.02em] group-hover:underline decoration-1 underline-offset-4">{s.headline}</h2>
                {s.why_it_matters ? <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/70"><span className="font-semibold text-ink">For you: </span>{s.why_it_matters}</p> : <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-ink/60">{s.summary}</p>}
                <p className="mt-1.5 text-[12px] text-ink/40">{s.source_name}, {fmtDate(s.published_at)}{s.live ? '' : ', DVYZE edit'}</p>
              </div>
              <ArrowUpRight className="hidden h-5 w-5 text-ink/30 transition group-hover:text-ink sm:block" strokeWidth={1.5} />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
