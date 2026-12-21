'use client';
import Link from 'next/link';
import { Wordmark } from '@/components/shell';
import { usePlusLinks, useShowPlus } from '@/components/plus-offer';

function HeaderCTA() {
  const show = useShowPlus();
  const { plus } = usePlusLinks();
  return <Link href={show ? plus : '/'} className="rounded-[12px] bg-ink px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-ink/85">{show ? 'Get DVYZE Plus' : 'Join the waitlist'}</Link>;
}

/** Header and footer shared by the public "Where's that from?" pages. */
export function BreakdownHeader() {
  return (
    <header className="relative z-10 mx-auto flex max-w-[1240px] items-center justify-between px-5 pt-6 sm:px-10 sm:pt-8">
      <Link href="/" aria-label="DVYZE home"><Wordmark sub className="text-[24px] sm:text-[28px]" /></Link>
      <nav className="flex items-center gap-2">
        <Link href="/wheres-that-from" className="hidden rounded-[12px] px-3.5 py-2.5 text-[14px] font-medium text-ink/70 hover:text-ink sm:block">Where’s that from?</Link>
        <HeaderCTA />
      </nav>
    </header>
  );
}

export function BreakdownFooter({ removal }: { removal?: string }) {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'deevisionzz@outlook.com';
  return (
    <footer className="relative z-10 mx-auto mb-8 mt-16 max-w-[900px] rounded-[18px] bg-white/70 px-5 py-5 text-center text-[12px] leading-relaxed text-ink/60 backdrop-blur">
      <p>Matches are found automatically and may not be the exact piece unless marked verified. Some links may earn DVYZE a commission. It never changes what we show you.</p>
      <p className="mt-1">Posts are embedded from TikTok and belong to their creators, who are not affiliated with DVYZE.{' '}
        <a href={`mailto:${contact}?subject=${encodeURIComponent(`Removal request${removal ? `: ${removal}` : ''}`)}`} className="underline underline-offset-2 hover:text-ink">Request removal</a> · <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">Privacy</Link>
      </p>
      <p className="mt-3">DVYZE by The Vision Club</p>
    </footer>
  );
}
