import { NextResponse } from 'next/server';
import { ensureTrial, getViewer } from '@/lib/membership';

export const runtime = 'nodejs';

// Called once by the app when a signed-in account has no plan yet: starts 7 days of Plus, no card.
export async function POST() {
  const v = await getViewer();
  if (!v.userId) return NextResponse.json({ error: 'Sign in first' }, { status: 401 });
  const sub = await ensureTrial(v.userId);
  return NextResponse.json({ subscription: sub });
}
