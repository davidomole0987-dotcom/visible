import { NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { ensureTrial } from '@/lib/membership';

// Where sign-in and confirmation emails land. Swaps the code for a session, then into the app.
export async function GET(req: Request) {
  const u = new URL(req.url);
  const next = u.searchParams.get('next') ?? '/dashboard';
  const safe = next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';
  const sb = await getServerSupabase();
  if (sb) {
    const code = u.searchParams.get('code');
    const tokenHash = u.searchParams.get('token_hash');
    const type = u.searchParams.get('type') as EmailOtpType | null;
    const { error } = code ? await sb.auth.exchangeCodeForSession(code)
      : tokenHash && type ? await sb.auth.verifyOtp({ token_hash: tokenHash, type })
      : { error: new Error('missing code') };
    if (!error) {
      // New account: start the 7-day Plus trial straight away.
      const { data } = await sb.auth.getUser();
      if (data.user) await ensureTrial(data.user.id).catch(() => null);
      return NextResponse.redirect(new URL(safe, u.origin));
    }
    console.error('auth callback failed:', error?.message);
    // Already signed in (e.g. the link was opened twice): carry on instead of showing an error.
    const { data } = await sb.auth.getUser();
    if (data.user) { await ensureTrial(data.user.id).catch(() => null); return NextResponse.redirect(new URL(safe, u.origin)); }
  }
  return NextResponse.redirect(new URL(`/login?error=link&next=${encodeURIComponent(safe)}`, u.origin));
}
