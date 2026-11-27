import { NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/supabase/server';
import { SAMPLE_PRODUCTS } from '@/lib/catalogue/sample-products';

export const dynamic = 'force-dynamic';
// Live catalogue from retailer_products (filled by /api/cron/sync-retailers).
// Falls back to clearly-flagged sample data when nothing live exists.
export async function GET() {
  const sb = getAdminSupabase();
  if (sb) {
    const { data } = await sb.from('retailer_products').select('*').eq('is_sample', false).order('discovered_at', { ascending: false }).limit(400);
    if (data?.length) return NextResponse.json({ products: data, live: true });
  }
  return NextResponse.json({ products: SAMPLE_PRODUCTS, live: false });
}
