import { NextResponse } from 'next/server';
import { dbConfigured, rest } from '@/lib/breakdown/db';

export const dynamic = 'force-dynamic';

// dvyze.com/fit -> the founder's latest verified fit (FOUNDER_HANDLE, e.g. @dee), else the latest verified fit.
export async function GET(req: Request) {
  const home = new URL('/wheres-that-from', req.url);
  if (!dbConfigured()) return NextResponse.redirect(home);
  const handle = process.env.FOUNDER_HANDLE?.trim();
  const who = handle ? `&author=eq.${encodeURIComponent(handle.startsWith('@') ? handle : `@${handle}`)}` : '';
  const rows = await rest<{ id: string }[]>(`breakdowns?verified=eq.true&hidden=eq.false${who}&select=id&order=updated_at.desc&limit=1`).catch(() => []);
  const to = rows[0] ? new URL(`/b/${rows[0].id}`, req.url) : home;
  to.search = new URL(req.url).search;
  return NextResponse.redirect(to);
}
