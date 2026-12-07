import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/breakdown/engine';
import { dbConfigured, rest } from '@/lib/breakdown/db';
import type { Breakdown } from '@/lib/breakdown/types';

export const runtime = 'nodejs';

// Founder-only edits: confirm exact pieces, mark verified, or hide a page (takedowns).
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdmin(req.headers.get('cookie'))) return NextResponse.json({ error: 'Not allowed' }, { status: 403 });
  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as Partial<Pick<Breakdown, 'items' | 'verified' | 'hidden'>>;
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (Array.isArray(body.items)) patch.items = body.items;
  if (typeof body.verified === 'boolean') patch.verified = body.verified;
  if (typeof body.hidden === 'boolean') patch.hidden = body.hidden;
  await rest(`breakdowns?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', prefer: 'return=minimal', body: JSON.stringify(patch) });
  return NextResponse.json({ ok: true });
}

// Public read of one breakdown, used by the in-app finder to show TikTok results without leaving the app.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!dbConfigured() || !/^[A-Za-z0-9]{4,16}$/.test(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const rows = await rest<Breakdown[]>(`breakdowns?id=eq.${id}&hidden=eq.false&select=*&limit=1`).catch(() => []);
  return rows[0] ? NextResponse.json(rows[0]) : NextResponse.json({ error: 'Not found' }, { status: 404 });
}
