import { NextResponse } from 'next/server';
import { checkUnsubToken } from '@/lib/waitlist/email';

export const runtime = 'nodejs';

// Removes an email from the waitlist. Used by the unsubscribe page and by mail apps' one-click unsubscribe.
export async function POST(req: Request) {
  const u = new URL(req.url);
  let e = u.searchParams.get('e') ?? '', t = u.searchParams.get('t') ?? '';
  if (!e || !t) {
    const body = await req.json().catch(() => ({} as { e?: string; t?: string }));
    e = body.e ?? ''; t = body.t ?? '';
  }
  let email = '';
  try { email = Buffer.from(e, 'base64url').toString('utf8').toLowerCase(); } catch { /* invalid */ }
  if (!email || !t || !checkUnsubToken(email, t)) return NextResponse.json({ error: 'This unsubscribe link isn’t valid.' }, { status: 400 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, ''), key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return NextResponse.json({ error: 'Not available right now.' }, { status: 503 });
  const headers: Record<string, string> = { apikey: key, Prefer: 'return=minimal' };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;
  const r = await fetch(`${url}/rest/v1/waitlist?email=eq.${encodeURIComponent(email)}`, { method: 'DELETE', headers });
  if (!r.ok) {
    console.error('[waitlist] unsubscribe failed', r.status, (await r.text()).slice(0, 300));
    return NextResponse.json({ error: 'Something went wrong. Email us and we’ll remove you.' }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
