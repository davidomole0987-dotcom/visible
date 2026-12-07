import { NextResponse } from 'next/server';
import { CLUB_COOKIE, clubToken } from '@/lib/club/token';

const tries = new Map<string, number[]>();

// POST { code } -> sets the access cookie when the Vision Club code is right.
export async function POST(req: Request) {
  const real = process.env.CLUB_CODE?.trim();
  if (!real) return NextResponse.json({ error: 'Access codes aren’t open yet. Join the waitlist for now.' }, { status: 503 });
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'x';
  const now = Date.now();
  const recent = (tries.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  if (recent.length >= 8) return NextResponse.json({ error: 'Too many tries. Give it ten minutes.' }, { status: 429 });
  tries.set(ip, [...recent, now]);
  const { code } = (await req.json().catch(() => ({}))) as { code?: string };
  if (!code || code.trim().toUpperCase() !== real.toUpperCase()) return NextResponse.json({ error: 'That code isn’t right. Grab the latest one in the Discord.' }, { status: 400 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(CLUB_COOKIE, await clubToken(real), { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 120, path: '/' });
  res.cookies.set('dvyze_club_ok', '1', { secure: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 120, path: '/' });
  return res;
}
