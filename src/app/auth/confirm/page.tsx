'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Wordmark } from '@/components/shell';

// Where sign-in and confirmation emails land. Email apps (Outlook especially) open or scan links before
// you tap them, which uses up a one-time link. This page waits for a real tap before signing you in.
function Confirm() {
  const q = useSearchParams();
  const tokenHash = q.get('token_hash'), type = q.get('type') ?? 'email';
  const next = q.get('next') ?? '/start';
  const go = tokenHash ? `/auth/callback?token_hash=${encodeURIComponent(tokenHash)}&type=${encodeURIComponent(type)}&next=${encodeURIComponent(next)}` : '/login?error=link';
  return (
    <main className="relative min-h-dvh overflow-hidden">
      <div className="hero-bg app-bg" aria-hidden="true"><i className="s1" /><i className="s2" /><i className="s3" /></div>
      <div className="relative z-10 mx-auto flex min-h-dvh max-w-[460px] flex-col items-center justify-center px-6 text-center">
        <Wordmark sub className="text-[30px]" />
        <div className="glass mt-10 w-full p-8">
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.035em]">You’re one tap away.</h1>
          <p className="mt-3 text-[15px] text-ink/60">Tap below to sign in to DVYZE on this device.</p>
          <a href={go} className="mt-7 flex h-[54px] w-full items-center justify-center gap-2 rounded-[16px] bg-ink text-[16px] font-semibold text-white hover:bg-ink/85">Sign in to DVYZE <ArrowRight className="h-4 w-4" /></a>
        </div>
      </div>
    </main>
  );
}

export default function Page() { return <Suspense><Confirm /></Suspense>; }
