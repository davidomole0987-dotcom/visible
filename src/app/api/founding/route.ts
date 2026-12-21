import { NextResponse } from 'next/server';
import { FOUNDING_LIMIT, PLANS } from '@/lib/config';
import { foundingTaken } from '@/lib/membership';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Public counter for the founding offer: "312 of 500 left".
export async function GET() {
  const taken = await foundingTaken().catch(() => 0);
  const left = Math.max(0, FOUNDING_LIMIT - taken);
  return NextResponse.json({ limit: FOUNDING_LIMIT, taken, left, price: PLANS.founding.price, open: left > 0 }, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } });
}
