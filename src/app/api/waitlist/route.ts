import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const LANES = ['Streetwear', 'Smart casual', 'High fashion', 'Bit of everything'];
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;
const hits = new Map<string, number[]>();

// Adds an email to the waitlist table in Supabase (supabase/migrations/0002_waitlist.sql).
export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('[waitlist] Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
    return NextResponse.json({ error: 'The waitlist is not switched on yet. Try again in a bit.' }, { status: 503 });
  }

  // Light rate limit: 5 tries a minute per IP.
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 5) return NextResponse.json({ error: 'Too many tries. Give it a minute.' }, { status: 429 });
  hits.set(ip, [...recent, now]);

  let body: { email?: string; lane?: string; company?: string; source?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }); }
  if (body.company) return NextResponse.json({ ok: true }); // honeypot: bots fill hidden fields
  const email = String(body.email ?? '').trim().toLowerCase();
  if (!EMAIL.test(email)) return NextResponse.json({ error: 'That email doesn’t look right.' }, { status: 400 });
  const lane = LANES.includes(String(body.lane)) ? body.lane : null;
  const source = String(body.source ?? '').slice(0, 80) || null;

  const r = await fetch(`${url}/rest/v1/waitlist?on_conflict=email`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates,return=minimal' },
    body: JSON.stringify({ email, lane, source }),
  });
  if (!r.ok) {
    console.error('[waitlist] insert failed', r.status, (await r.text()).slice(0, 300));
    return NextResponse.json({ error: 'Something went wrong. Try again.' }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
