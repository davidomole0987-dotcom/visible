import { ArrowRight, KeyRound, Users } from 'lucide-react';
import { DISCORD_URL } from '@/components/landing-hero';

/** "Skip the queue" block: the Discord is where the access code drops. */
export function SkipQueue() {
  return (
    <div className="rounded-[18px] bg-ink p-5 text-white">
      <p className="flex items-center gap-2 text-[15px] font-bold tracking-[-0.015em]"><KeyRound className="h-4 w-4" strokeWidth={1.8} />Skip the queue</p>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/70">The Vision Club gets in first. Members get the access code in our Discord, plus fit checks and drops before anyone else. It’s free.</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-[12px] bg-white px-4 text-[13.5px] font-semibold text-ink hover:bg-white/90">Join The Vision Club <ArrowRight className="h-4 w-4" strokeWidth={2} /></a>
        <a href="/club" className="inline-flex h-10 items-center rounded-[12px] px-3 text-[13.5px] font-semibold text-white/80 underline underline-offset-4 hover:text-white">Have a code?</a>
      </div>
    </div>
  );
}

/** After a breakdown: the human second opinion. */
export function AskTheClub() {
  return (
    <div className="mx-auto mt-12 flex max-w-[900px] flex-col items-start gap-4 rounded-[22px] border border-white/90 bg-white/70 p-6 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
      <div className="flex gap-3.5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-ink text-white"><Users className="h-5 w-5" strokeWidth={1.8} /></span>
        <div>
          <p className="text-[17px] font-bold tracking-[-0.02em]">Not sure it’ll work on you? Ask The Vision Club.</p>
          <p className="mt-0.5 text-[14px] text-ink/60">Real people, honest fit checks, and drops posted first. Members also skip the DVYZE waitlist.</p>
        </div>
      </div>
      <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-[13px] bg-ink px-5 text-[14px] font-semibold text-white hover:bg-ink/85">Join free <ArrowRight className="h-4 w-4" strokeWidth={2} /></a>
    </div>
  );
}
