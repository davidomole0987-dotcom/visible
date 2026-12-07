import { NextResponse } from 'next/server';
import { getSignalsCached } from '@/lib/signals/cached';

export const revalidate = 1800;
export const maxDuration = 60;

// Heat board, style-figure looks and feed health. News itself is served by /api/news.
export async function GET() {
  const s = await getSignalsCached();
  return NextResponse.json({ heat: s.heat, figures: s.figures, viral: s.viral, status: s.status, updated_at: s.updated_at });
}
