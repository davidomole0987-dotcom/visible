'use client';
import { useRouter } from 'next/navigation';
import { Flame, MessageCircle, Play, ScanSearch } from 'lucide-react';
import { useSignals } from '@/lib/hooks';
import { PENDING_KEY } from '@/components/finder';
import { SmartImage, cx } from '@/components/ui';

const n = (v: number) => (v >= 1e6 ? `${(v / 1e6).toFixed(v >= 1e7 ? 0 : 1)}M` : v >= 1e3 ? `${Math.round(v / 1e3)}K` : String(v));
const age = (h: number) => (h < 24 ? `${Math.round(h)}h` : `${Math.round(h / 24)}d`);

/** The fits blowing up on TikTok this week, fastest first. */
export function ViralRow({ title = 'Viral right now', compact }: { title?: string; compact?: boolean }) {
  const router = useRouter();
  const { data, loading } = useSignals();
  const posts = data?.viral ?? [];
  const state = data?.status.viral;

  const findIt = (url: string) => {
    try { sessionStorage.setItem(PENDING_KEY, JSON.stringify({ url })); } catch { /* ignore */ }
    router.push('/from');
  };

  if (loading && !data) return <div className="shimmer h-[340px] rounded-[20px]" />;
  if (!posts.length) {
    if (compact) return null;
    return (
      <section className="glass flex items-center gap-4 p-5" aria-label={title}>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-ink text-white"><Flame className="h-5 w-5" strokeWidth={1.8} /></span>
        <div>
          <p className="text-[15px] font-bold tracking-[-0.015em]">{title}</p>
          <p className="mt-0.5 text-[13px] text-ink/55">{state === 'waiting_first_run' ? 'The first TikTok pull is running. The fits blowing up this week land here shortly.' : 'Switches on when TikTok is connected: the fits blowing up this week, with what they’re wearing and where it’s from.'}</p>
        </div>
      </section>
    );
  }

  return (
    <section aria-label={title}>
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-[20px] font-bold tracking-[-0.03em] sm:text-[22px]"><Flame className="h-5 w-5" strokeWidth={2} />{title}</h2>
          <p className="mt-0.5 text-[12.5px] text-ink/50">Fashion TikToks from the past week, ranked by how fast they’re taking off.</p>
        </div>
      </div>
      <div className="scroller !gap-3">
        {posts.map((p) => (
          <article key={p.id} className="glass w-[230px] shrink-0 overflow-hidden p-2.5 sm:w-[250px]">
            <a href={p.url} target="_blank" rel="noopener noreferrer" className="group relative block">
              <SmartImage src={p.cover} alt={p.look || `TikTok by @${p.author}`} className="aspect-[9/14] !rounded-[14px]" imgClassName="group-hover:scale-[1.03]" />
              <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur"><Play className="h-3 w-3 fill-white" />{n(p.plays)} in {age(p.hours)}</span>
              {p.talked_about && <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-[11px] font-semibold text-ink"><MessageCircle className="h-3 w-3" strokeWidth={2} />Comments going off</span>}
            </a>
            <div className="px-1 pb-1 pt-2.5">
              <p className="text-[12.5px] font-semibold">@{p.author}{p.followers ? <span className="font-normal text-ink/45"> · {n(p.followers)} followers</span> : null}</p>
              <p className={cx('mt-1 line-clamp-3 text-[12.5px] leading-snug', p.look ? 'text-ink/75' : 'text-ink/55')}>{p.look || p.caption || 'Fit on TikTok'}</p>
              <p className="mt-1.5 text-[11px] text-ink/45">{n(p.likes)} likes · {n(p.comments)} comments · {n(p.shares)} shares</p>
              <button onClick={() => findIt(p.url)} className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[11px] bg-ink text-[12.5px] font-semibold text-white hover:bg-ink/85"><ScanSearch className="h-4 w-4" strokeWidth={1.8} />Where’s that from?</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
