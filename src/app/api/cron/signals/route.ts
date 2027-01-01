import { NextResponse } from 'next/server';
import { startDailyRuns, apifyConfigured } from '@/lib/signals/apify';
import { isAdmin } from '@/lib/breakdown/engine';
import { sendTrialRecaps } from '@/lib/trial/recap';
import { checkSearchBudget } from '@/lib/alerts';

export const runtime = 'nodejs';
export const maxDuration = 60;

// Daily (vercel.json). Starts today's TikTok and style-figure runs on Apify.
// Results are read by /api/signals once the runs finish, usually within minutes.
export async function GET(req: Request) {
  // The daily cron sends the secret; the founder can also open this URL in a browser with the preview cookie.
  const secret = process.env.CRON_SECRET;
  const cron = !!secret && (req.headers.get('authorization') === `Bearer ${secret}` || new URL(req.url).searchParams.get('key') === secret);
  if (!cron && !isAdmin(req.headers.get('cookie'))) return NextResponse.json({ error: 'unauthorised' }, { status: 401 });
  // The same daily job sends "your free week ends tomorrow" recaps.
  const recaps = await sendTrialRecaps().catch((e) => ({ error: e instanceof Error ? e.message : 'failed' }));
  const searchesLeft = await checkSearchBudget().catch(() => null);
  if (!apifyConfigured()) return NextResponse.json({ recaps, error: 'APIFY_TOKEN not set (add it in Vercel, then redeploy)' }, { status: 501 });
  try {
    return NextResponse.json({ ok: true, recaps, searchesLeft, runs: await startDailyRuns() });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'failed' }, { status: 502 });
  }
}
