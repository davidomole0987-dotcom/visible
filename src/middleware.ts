import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { CLUB_COOKIE, clubToken } from '@/lib/club/token';
import { isLaunched } from '@/lib/config';

// Waitlist cover. While WAITLIST_MODE is anything but "0", visitors only see the
// cover at "/". Everything else redirects there, and app APIs are closed.
// PREVIEW_KEY lets you in: visit /?preview=<key> once and a cookie keeps you in.
const OPEN_APIS = ['/api/waitlist', '/api/cron/', '/api/stripe/webhook', '/api/breakdown', '/api/club', '/api/img', '/api/stats'];
// Public pages that stay open while the rest of DVYZE is behind the waitlist.
const OPEN_PAGES = ['/waitlist', '/privacy', '/terms', '/unsubscribe', '/wheres-that-from', '/fit', '/club', '/login'];

async function cover(req: NextRequest): Promise<NextResponse | null> {
  // The cover comes down by itself at launch (noon, 1 January).
  if (process.env.WAITLIST_MODE === '0' || isLaunched()) return null;
  const key = process.env.PREVIEW_KEY;
  const path = req.nextUrl.pathname;
  if (key && req.nextUrl.searchParams.get('preview') === key) {
    const clean = req.nextUrl.clone();
    clean.searchParams.delete('preview');
    const res = NextResponse.redirect(clean);
    res.cookies.set('dvyze_preview', key, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 60, path: '/' });
    res.cookies.set('dvyze_club_ok', '1', { secure: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 60, path: '/' });
    return res;
  }
  if (key && req.cookies.get('dvyze_preview')?.value === key) return null;
  // Signed-in members and Vision Club code holders are past the waitlist.
  if (path.startsWith('/auth/')) return null;
  if (req.cookies.getAll().some((c) => /^sb-.+-auth-token/.test(c.name))) return null;
  const club = process.env.CLUB_CODE?.trim();
  if (club && req.cookies.get(CLUB_COOKIE)?.value === (await clubToken(club))) return null;
  if (path.startsWith('/api/')) return OPEN_APIS.some((a) => path.startsWith(a)) ? null : NextResponse.json({ error: 'Not open yet' }, { status: 404 });
  if (path === '/') return NextResponse.rewrite(new URL('/waitlist', req.url));
  if (OPEN_PAGES.includes(path) || path.startsWith('/b/')) return null;
  const home = req.nextUrl.clone();
  home.pathname = '/';
  home.search = req.nextUrl.search;
  return NextResponse.redirect(home);
}

// Keeps the Supabase session cookie fresh. No-op in demo mode.
export async function middleware(req: NextRequest) {
  // A sign-in or confirmation link that landed anywhere but /auth/callback (Supabase falls back to the
  // Site URL when the redirect isn't on its allow-list): finish signing in instead of showing the waitlist.
  const q = req.nextUrl.searchParams;
  if (!req.nextUrl.pathname.startsWith('/auth/') && (q.get('code') || (q.get('token_hash') && q.get('type')))) {
    const to = req.nextUrl.clone();
    to.pathname = q.get('code') ? '/auth/callback' : '/auth/confirm';
    if (!q.get('next')) to.searchParams.set('next', '/start');
    return NextResponse.redirect(to);
  }
  const gate = await cover(req);
  if (gate) return gate;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let res = NextResponse.next({ request: req });
  if (!url || !key) return res;
  const sb = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  await sb.auth.getUser();
  return res;
}
export const config = { matcher: ['/((?!_next/static|_next/image|favicon|api/stripe/webhook|.*\\.(?:png|jpg|jpeg|webp|svg|ico|woff2?|txt|xml)$).*)'] };
