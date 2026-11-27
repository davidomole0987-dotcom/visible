import { NextResponse } from 'next/server';
import type { Product } from '@/lib/types';
import { getAdminSupabase } from '@/lib/supabase/server';
import { SAMPLE_PRODUCTS } from '@/lib/catalogue/sample-products';
import { RETAILERS } from '@/lib/catalogue/retailers';
import { fetchBrandFeed, BRAND_AESTHETIC } from '@/lib/integrations/retailers/shopify';

// Regenerated at most every 6 hours on Vercel, so the catalogue updates itself.
export const revalidate = 21600;

export async function GET() {
  const sources: Record<string, { status: 'live' | 'unavailable'; count: number; error?: string }> = {};
  const live: Product[] = [];

  // 1. Brand storefront feeds (no credentials needed)
  const brands = RETAILERS.filter((r) => r.shopify_domain);
  const results = await Promise.allSettled(brands.map((b) => fetchBrandFeed(b, BRAND_AESTHETIC[b.id] ?? [])));
  results.forEach((res, i) => {
    const id = brands[i].id;
    if (res.status === 'fulfilled' && res.value.length) { live.push(...res.value); sources[id] = { status: 'live', count: res.value.length }; }
    else sources[id] = { status: 'unavailable', count: 0, error: res.status === 'rejected' ? String(res.reason?.message ?? res.reason) : 'No products returned' };
  });

  // 2. Affiliate catalogue synced into Supabase by /api/cron/sync-retailers
  const sb = getAdminSupabase();
  if (sb) {
    const { data } = await sb.from('retailer_products').select('*').eq('is_sample', false).order('discovered_at', { ascending: false }).limit(400);
    for (const p of (data ?? []) as Product[]) { live.push({ ...p, source: 'affiliate', currency: (p as Product).currency ?? 'GBP' }); sources[p.retailer_id] = { status: 'live', count: (sources[p.retailer_id]?.count ?? 0) + 1 }; }
  }

  // 3. Retailers without a live source keep labelled samples, so the page is never empty.
  const liveRetailers = new Set(live.map((p) => p.retailer_id));
  const samples = SAMPLE_PRODUCTS.filter((p) => !liveRetailers.has(p.retailer_id));

  return NextResponse.json({ products: [...live, ...samples], live: live.length > 0, sources, refreshed_at: new Date().toISOString() });
}
