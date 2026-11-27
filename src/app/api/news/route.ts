import { NextResponse } from 'next/server';
import { getStories } from '@/lib/integrations/news';

export const revalidate = 3600; // refresh hourly
export async function GET() {
  const data = await getStories();
  return NextResponse.json({ ...data, fetched_at: new Date().toISOString() });
}
