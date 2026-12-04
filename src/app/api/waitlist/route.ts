import { NextResponse } from 'next/server';
import { sendConfirmation } from '@/lib/waitlist/email';

export const runtime = 'nodejs';

const LANES = ['Streetwear', 'Smart casual', 'High fashion', 'Bit of everything'];
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;
const hits = new Map<string, number[]>();

// Works with both Supabase key styles: legacy JWT keys (eyJ...) and new secret keys (sb_secret_...).
function headersFor(key: string): Record<string, string> {
  const h: Record<string, string> = { apikey: key, 'Content-Type': 'application/json' };
  if (key.startsWith('eyJ')) h.Authorization = `Bearer ${key}`;
  return h;
}
function keyKind(key: string): string {
  if (key.startsWith('sb_secret_')) return 'secret key (good)';
  if (key.startsWith('sb_publishable_')) return 'publishable key (WRONG: use the secret / service_role key)';
  if (key.startsWith('eyJ')) {
    try {
      const role = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role;
      return role === 'service_role' ? 'service_role key (good)' : `${role} key (WRONG: use the service_role key)`;
    } catch { return 'unreadable JWT'; }
  }
  return 'unrecognised key';
}

// Self-check: /api/waitlist?check=<PREVIEW_KEY>. Says what is configured and whether the table can be reached.
export async function GET(req: Request) {
  const check = new URL(req.url).searchParams.get('check');
  if (!process.env.PREVIEW_KEY || check !== process.env.PREVIEW_KEY) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '', key = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();
  const out: Record<string, unknown> = { supabase_url: url ? url.replace(/^(https:\/\/[^.]{4})[^.]*/, '$1…') : 'MISSING', key: key ? keyKind(key) : 'MISSING' };
  if (url && key) {
    const r = await fetch(`${url.replace(/\/+$/, '')}/rest/v1/waitlist?select=*&limit=1`, { headers: headersFor(key) });
    out.table_status = r.status;
    out.table = r.ok ? 'reachable' : (await r.text()).slice(0, 300);
    if (r.ok) { const rows = await r.json(); out.columns = rows[0] ? Object.keys(rows[0]) : 'table empty'; }
  }
  return NextResponse.json(out);
}

// Adds an email to the waitlist table in Supabase (supabase/migrations/0002_waitlist.sql).
export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, ''), key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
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
    headers: { ...headersFor(key), Prefer: 'resolution=ignore-duplicates,return=representation' },
    body: JSON.stringify({ email, lane, source }),
  });
  if (!r.ok) {
    const text = (await r.text()).slice(0, 300);
    console.error('[waitlist] insert failed', r.status, text);
    const code = text.match(/"code":"([^"]+)"/)?.[1] ?? String(r.status);
    return NextResponse.json({ error: `Something went wrong. Try again. (code ${code})` }, { status: 502 });
  }
  // Only brand-new sign-ups come back (duplicates are ignored), so each person gets one email.
  const inserted = (await r.json().catch(() => [])) as unknown[];
  if (inserted.length) {
    const site = (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/+$/, '');
    await sendConfirmation({ site, email, lane: lane ?? null }).catch(() => 'failed');
  }
  return NextResponse.json({ ok: true });
}
