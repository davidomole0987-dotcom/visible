import { NextResponse } from 'next/server';
import { startDailyRuns, apifyConfigured } from '@/lib/signals/apify';

export const runtime = 'nodejs';
export const maxDuration = 60;

// Daily (vercel.json). Starts today's TikTok and style-figure runs on Apify.
// Results are read by /api/signals once the runs finish, usually within minutes.
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) return NextResponse.json({ error: 'unauthorised' }, { status: 401 });
  if (!apifyConfigured()) return NextResponse.json({ error: 'APIFY_TOKEN not set' }, { status: 501 });
  try {
    return NextResponse.json({ ok: true, runs: await startDailyRuns() });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'failed' }, { status: 502 });
  }
}
