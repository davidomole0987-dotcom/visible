import type { TrendStory } from '@/lib/types';
import { SmartImage, cx } from '@/components/ui';

/** A story's picture, or a designed tile with the outlet's name when the story has none. */
export function StoryImage({ story, className, imgClassName }: { story: Pick<TrendStory, 'image' | 'source_name' | 'kind' | 'lane' | 'trend'>; className?: string; imgClassName?: string }) {
  if (story.image) return <SmartImage src={story.image} alt="" className={className} imgClassName={imgClassName} />;
  return (
    <div className={cx('relative flex flex-col justify-between overflow-hidden rounded-[12px] bg-[linear-gradient(150deg,#2b2b29_0%,#151514_60%,#3a3b3f_100%)] p-3 text-white', className)} aria-hidden="true">
      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">{story.lane ?? story.kind}</span>
      <span className="text-[clamp(13px,1.6vw,17px)] font-bold leading-tight tracking-[-0.02em]">{story.source_name}</span>
      <span className="pointer-events-none absolute -bottom-6 -right-3 text-[72px] font-black leading-none tracking-[-0.06em] text-white/[0.06]">DVYZE</span>
    </div>
  );
}
