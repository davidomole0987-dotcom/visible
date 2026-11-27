import { NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/supabase/server';
import { ADAPTERS } from '@/lib/integrations/retailers';

export const runtime = 'nodejs';
export const maxDuration = 300;

// Run on a schedule (e.g. Vercel Cron every 6h) with Authorization: Bearer $CRON_SECRET.
// Pulls feeds, records price history, and raises price-drop / back-in-stock
// notifications for users who saved the product. Only real feed data is used.
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) return NextResponse.json({ error: 'unauthorised' }, { status: 401 });
  const sb = getAdminSupabase();
  if (!sb) return NextResponse.json({ error: 'SUPABASE_SERVICE_ROLE_KEY not set' }, { status: 501 });

  const report: Record<string, number | string> = {};
  for (const adapter of ADAPTERS.filter((a) => a.isConfigured())) {
    for (const retailerId of adapter.retailers) {
      try {
        const products = await adapter.fetchProducts(retailerId);
        for (const p of products) {
          const external_id = p.id.replace(`${retailerId}-`, '');
          const { data: existing } = await sb.from('retailer_products').select('id, price, sale_price, availability').eq('retailer_id', retailerId).eq('external_id', external_id).maybeSingle();
          const now = p.sale_price ?? p.price;
          const { data: row } = await sb.from('retailer_products').upsert({
            retailer_id: retailerId, external_id, name: p.name, brand: p.brand, category: p.category, colour: p.colour, price: p.price, sale_price: p.sale_price,
            image_url: p.image_url, product_url: p.product_url, sizes_verified: p.sizes_verified, availability: p.availability, is_sample: false, updated_at: new Date().toISOString(),
          }, { onConflict: 'retailer_id,external_id' }).select('id').single();
          if (!row) continue;
          const before = existing ? Number(existing.sale_price ?? existing.price) : null;
          if (before === null || before !== now) await sb.from('product_price_history').insert({ product_id: row.id, price: now });
          const dropped = before !== null && now < before;
          const restocked = existing?.availability === 'out_of_stock' && p.availability === 'in_stock';
          if (dropped || restocked) {
            const { data: watchers } = await sb.from('wishlist_items').select('user_id, target_price, alert_price_drop, alert_back_in_stock').eq('product_id', row.id);
            for (const w of watchers ?? []) {
              if (dropped && w.alert_price_drop && (!w.target_price || now <= w.target_price))
                await sb.from('notifications').insert({ user_id: w.user_id, kind: 'price_drop', title: `${p.name} dropped to £${now.toFixed(2)}`, body: `Was £${before!.toFixed(2)} at ${retailerId}.`, link: '/saved' });
              if (restocked && w.alert_back_in_stock)
                await sb.from('notifications').insert({ user_id: w.user_id, kind: 'restock', title: `${p.name} is back in stock`, body: null, link: '/saved' });
              await sb.from('wishlist_items').update({ current_price: now }).eq('product_id', row.id).eq('user_id', w.user_id);
            }
          }
        }
        await sb.from('retailers').update({ last_synced_at: new Date().toISOString(), integration_status: 'live' }).eq('id', retailerId);
        report[retailerId] = products.length;
      } catch (e) {
        report[retailerId] = e instanceof Error ? e.message : 'failed';
      }
    }
  }
  return NextResponse.json({ ok: true, report });
}
