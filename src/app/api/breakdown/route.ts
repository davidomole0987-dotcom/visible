import { NextResponse } from 'next/server';
import { breakDown, fetchImage, ipHash, isAdmin, shortId } from '@/lib/breakdown/engine';
import { dbConfigured, dropUpload, rest, stashUpload } from '@/lib/breakdown/db';
import { visionConfigured } from '@/lib/breakdown/vision';
import { searchConfigured } from '@/lib/breakdown/search';
import { isTikTok, tiktokPost } from '@/lib/breakdown/tiktok';
import type { Breakdown } from '@/lib/breakdown/types';
import { getViewer } from '@/lib/membership';
import { FREE_BREAKDOWNS, FREE_BREAKDOWN_WINDOW_DAYS, isLaunched } from '@/lib/config';

export const runtime = 'nodejs';
export const maxDuration = 60;

// Plus members get unlimited breakdowns; this daily cap only stops runaway use of the search budget.
const PLUS_DAILY_CAP = Number(process.env.BREAKDOWNS_PLUS_DAILY_CAP ?? 40);

// POST { url: "https://www.tiktok.com/..." }  -> public breakdown page (cached per post)
// POST { image: "data:image/jpeg;base64,..." } -> private breakdown, nothing stored
export async function POST(req: Request) {
  if (!visionConfigured() || !searchConfigured() || !dbConfigured()) {
    return NextResponse.json({ error: 'Breakdowns are being switched on. Try again soon.' }, { status: 503 });
  }
  let body: { url?: string; image?: string; caption?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }); }

  // TikTok links that were already broken down come straight back, free.
  let post: Awaited<ReturnType<typeof tiktokPost>> | null = null;
  if (body.url) {
    if (!isTikTok(body.url)) return NextResponse.json({ error: 'Paste a TikTok link, or upload a screenshot for anything else.' }, { status: 400 });
    try { post = await tiktokPost(body.url); } catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 400 }); }
    const existing = await rest<Breakdown[]>(`breakdowns?video_id=eq.${post.video_id}&select=id,hidden&limit=1`).catch(() => []);
    if (existing[0]) {
      if (existing[0].hidden) return NextResponse.json({ error: 'This post has been removed at the creator’s request.' }, { status: 410 });
      return NextResponse.json({ id: existing[0].id });
    }
  }

  // Limits: no account = 1 free try, Plus (paid or 7-day trial) = unlimited, signed in without Plus = 1 a week.
  // The founder's preview cookie skips it.
  const admin = isAdmin(req.headers.get('cookie'));
  const viewer = await getViewer().catch(() => ({ userId: null, member: false }));
  const ip = ipHash(viewer.userId ? `user:${viewer.userId}` : (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown');
  if (!admin) {
    const windowMs = viewer.member ? 864e5 : FREE_BREAKDOWN_WINDOW_DAYS * 864e5;
    const allowed = viewer.member ? PLUS_DAILY_CAP : FREE_BREAKDOWNS;
    const since = new Date(Date.now() - windowMs).toISOString();
    const used = await rest<{ ip_hash: string }[]>(`breakdown_log?ip_hash=eq.${ip}&created_at=gte.${since}&select=ip_hash`).catch(() => []);
    if (used.length >= allowed) {
      const error = viewer.member ? 'That’s a lot of breakdowns for one day. Give it a rest and go again tomorrow.'
        : viewer.userId ? 'You’ve had your free breakdown this week. Get DVYZE Plus for unlimited breakdowns.'
        : isLaunched() ? 'That was your free breakdown. Start 7 days of DVYZE free, or get Plus, for unlimited breakdowns.' : 'That was your free breakdown. Join the waitlist: DVYZE opens on 1 January.';
      return NextResponse.json({ error, limit: true, need: viewer.member ? 'wait' : viewer.userId ? 'plus' : 'trial' }, { status: 429 });
    }
  }

  try {
    if (post) {
      const img = await fetchImage(post.thumbnail);
      const items = await breakDown(img, post.thumbnail, post.title);
      if (!items.length) return NextResponse.json({ error: 'We couldn’t spot an outfit in that post. Try a screenshot of the fit instead.' }, { status: 422 });
      const id = shortId(post.video_id);
      await rest('breakdowns', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: JSON.stringify({ id, source_url: post.url, platform: 'tiktok', video_id: post.video_id, author: post.author, author_url: post.author_url, title: post.title, items }) });
      await rest('breakdown_log', { method: 'POST', prefer: 'return=minimal', body: JSON.stringify({ ip_hash: ip }) }).catch(() => null);
      return NextResponse.json({ id });
    }

    const m = body.image?.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
    if (!m) return NextResponse.json({ error: 'Upload a JPG, PNG or WebP screenshot.' }, { status: 400 });
    const bytes = Buffer.from(m[2], 'base64');
    if (bytes.length > 6 * 1024 * 1024) return NextResponse.json({ error: 'That picture is too big. Try a screenshot.' }, { status: 413 });
    // The picture is held privately for a few minutes so the shop search can see it. If that fails,
    // still name every piece (without shops) rather than failing the whole breakdown.
    const stash = await stashUpload(bytes, m[1]).catch((e) => { console.error('[breakdown] storage', e); return { path: '', url: '' }; });
    try {
      const items = await breakDown({ data: m[2], type: m[1] }, stash.url, body.caption ?? null);
      await rest('breakdown_log', { method: 'POST', prefer: 'return=minimal', body: JSON.stringify({ ip_hash: ip }) }).catch(() => null);
      if (!items.length) return NextResponse.json({ error: 'We couldn’t spot an outfit in that picture.' }, { status: 422 });
      return NextResponse.json({ items });
    } finally {
      await dropUpload(stash.path);
    }
  } catch (e) {
    console.error('[breakdown]', e);
    // The founder (preview cookie) sees what actually broke.
    const detail = admin ? ` (founder view: ${e instanceof Error ? e.message : String(e)})`.slice(0, 300) : '';
    return NextResponse.json({ error: `Something went wrong reading that fit. Try again.${detail}` }, { status: 502 });
  }
}

// Recent public breakdowns for the tool page.
export async function GET() {
  if (!dbConfigured()) return NextResponse.json({ items: [] });
  const rows = await rest<Breakdown[]>('breakdowns?hidden=eq.false&select=id,author,title,verified,created_at,items&order=created_at.desc&limit=12').catch(() => []);
  return NextResponse.json({ items: rows.map((r) => ({ id: r.id, author: r.author, title: r.title, verified: r.verified, pieces: r.items.map((i) => i.name).slice(0, 4) })) });
}
