import { NextResponse } from 'next/server';
import { getStories } from '@/lib/integrations/news';

export const revalidate = 1800; // refresh every 30 minutes
export const maxDuration = 60;
export async function GET() {
  const data = await getStories();
  return NextResponse.json({ ...data, fetched_at: new Date().toISOString() });
}
