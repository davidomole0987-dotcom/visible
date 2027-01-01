import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { isAdmin } from '@/lib/breakdown/engine';
import { dropUpload, rest, stashUpload } from '@/lib/breakdown/db';
import { serpSearchesLeft } from '@/lib/alerts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const msg = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 300);
// A 1×1 pixel PNG, to test picture storage without a real photo.
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==', 'base64');

// Founder check of every part "Where's that from?" needs: dvyze.com/api/breakdown/health?key=<CRON_SECRET>
export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get('key');
  if (!isAdmin(req.headers.get('cookie')) && !(process.env.CRON_SECRET && key === process.env.CRON_SECRET)) return NextResponse.json({ error: 'unauthorised' }, { status: 401 });
  const out: Record<string, string> = {};

  // 1. Reading the fit (Anthropic)
  if (!process.env.ANTHROPIC_API_KEY) out['1_reading_the_fit'] = 'FAIL: ANTHROPIC_API_KEY is missing in Vercel';
  else {
    try {
      const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
      await new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY }).messages.create({ model, max_tokens: 5, messages: [{ role: 'user', content: 'Say ok' }] });
      out['1_reading_the_fit'] = `OK (${model})`;
    } catch (e) {
      const m = msg(e);
      out['1_reading_the_fit'] = `FAIL: ${m}` + (/credit|billing/i.test(m) ? ' → add credit at console.anthropic.com → Billing' : /401|auth|api.key/i.test(m) ? ' → the ANTHROPIC_API_KEY in Vercel is wrong; make a new key' : /model/i.test(m) ? ' → model name issue, tell Claude' : '');
    }
  }

  // 2. Holding the picture (Supabase Storage)
  try { const s = await stashUpload(PIXEL, 'image/png'); await dropUpload(s.path); out['2_holding_the_picture'] = 'OK'; }
  catch (e) { out['2_holding_the_picture'] = `FAIL: ${msg(e)}`; }

  // 3. Finding the shops (SerpApi)
  if (!process.env.SERPAPI_API_KEY) out['3_finding_shops'] = 'FAIL: SERPAPI_API_KEY is missing in Vercel';
  else { const left = await serpSearchesLeft().catch(() => null); out['3_finding_shops'] = left === null ? 'FAIL: SerpApi didn’t answer; check the key in Vercel' : left <= 0 ? 'FAIL: out of searches → upgrade at serpapi.com' : `OK (${left} searches left)`; }

  // 4. Saving breakdowns (database)
  try { await rest('breakdowns?select=id&limit=1'); out['4_saving_breakdowns'] = 'OK'; }
  catch (e) { out['4_saving_breakdowns'] = `FAIL: ${msg(e)}` + (/does not exist|relation/i.test(msg(e)) ? ' → run setup.sql in Supabase' : ''); }

  return NextResponse.json(out);
}
