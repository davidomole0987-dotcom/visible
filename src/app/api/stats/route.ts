import { NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/supabase/server';
import { isAdmin } from '@/lib/breakdown/engine';
import { FOUNDING_LIMIT } from '@/lib/config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Founder numbers: open dvyze.com/api/stats?key=<CRON_SECRET> (or with the preview cookie).
export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get('key');
  const ok = isAdmin(req.headers.get('cookie')) || (!!process.env.CRON_SECRET && key === process.env.CRON_SECRET);
  if (!ok) return NextResponse.json({ error: 'unauthorised' }, { status: 401 });
  const db = getAdminSupabase();
  if (!db) return NextResponse.json({ error: 'not configured' }, { status: 501 });

  const now = new Date().toISOString();
  const day = new Date(Date.now() - 864e5).toISOString();
  const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;
  const subs = () => db.from('subscriptions').select('user_id', { count: 'exact', head: true });

  const [accounts, newToday, trials, paid, founding, waitlist, breakdowns24h] = await Promise.all([
    count(subs()),
    count(subs().gte('created_at', day)),
    count(subs().eq('plan', 'trial').eq('status', 'trialing').gt('current_period_end', now)),
    count(subs().neq('plan', 'trial').in('status', ['active', 'past_due'])),
    count(subs().eq('plan', 'founding').in('status', ['active', 'past_due'])),
    count(db.from('waitlist').select('email', { count: 'exact', head: true })),
    count(db.from('breakdown_log').select('ip_hash', { count: 'exact', head: true }).gte('created_at', day)),
  ]);
  return NextResponse.json({ accounts, new_accounts_24h: newToday, trials_running: trials, paying_members: paid, founding_taken: founding, founding_left: Math.max(0, FOUNDING_LIMIT - founding), waitlist, breakdowns_24h: breakdowns24h, at: now });
}
