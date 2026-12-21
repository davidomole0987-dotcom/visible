import 'server-only';
import { getAdminSupabase } from '@/lib/supabase/server';
import { ipHash } from '@/lib/breakdown/engine';
import { FOUNDING_LIMIT, PLANS, SITE_URL } from '@/lib/config';
import { foundingLeft } from '@/lib/membership';

// The day before someone's free week ends: "Your week with DVYZE" + keep it all at the founding price.
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

interface Week { name: string | null; wardrobe: number; breakdowns: number; events: number; saved: number; left: number }

export function recapEmail(w: Week, site = SITE_URL) {
  const font = `-apple-system, BlinkMacSystemFont, 'Inter Tight', 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif`;
  const open = w.left > 0;
  const price = open ? PLANS.founding.price : PLANS.monthly.price;
  const link = `${site}/membership?plan=${open ? 'founding' : 'monthly'}&go=1`;
  const stats: [string, string][] = [
    [String(w.wardrobe), w.wardrobe === 1 ? 'piece in your wardrobe' : 'pieces in your wardrobe'],
    [String(w.breakdowns), w.breakdowns === 1 ? 'fit broken down' : 'fits broken down'],
    [String(w.events), w.events === 1 ? 'event planned' : 'events planned'],
    [String(w.saved), w.saved === 1 ? 'piece saved and tracked' : 'pieces saved and tracked'],
  ];
  const hi = w.name ? `${esc(w.name)}, your` : 'Your';
  const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>Your week with DVYZE</title></head>
<body style="margin:0;padding:0;background:#E7E8EB">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#E7E8EB"><tr><td align="center" style="padding:32px 14px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#FFFFFF;border-radius:26px;overflow:hidden;border:1px solid #DCDDE1">
  <tr><td><img src="${site}/brand/email-header.png" width="600" alt="DVYZE by The Vision Club" style="display:block;width:100%;height:auto;border:0"></td></tr>
  <tr><td style="padding:40px 40px 8px;font-family:${font};color:#1C1C1A">
    <h1 style="margin:0;font-size:32px;line-height:1.08;font-weight:800;letter-spacing:-1px">${hi} week with DVYZE.</h1>
    <p style="margin:14px 0 0;font-size:16px;line-height:1.6;color:#4A4B50">Your free week ends tomorrow. Here’s what you built:</p>
  </td></tr>
  <tr><td style="padding:18px 40px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    ${stats.map(([n, l]) => `<tr><td style="padding:10px 0;border-bottom:1px solid #EEEEF0;font-family:${font}"><span style="font-size:28px;font-weight:800;letter-spacing:-1px;color:#1C1C1A">${n}</span><span style="font-size:15px;color:#5A5B61">&nbsp; ${l}</span></td></tr>`).join('')}
  </table></td></tr>
  <tr><td style="padding:30px 40px 0;font-family:${font};color:#1C1C1A">
    <p style="margin:0;font-size:16px;line-height:1.6;color:#4A4B50">Keep it all: unlimited breakdowns, Fashion AI, planning and instant price alerts.${open ? ` The first ${FOUNDING_LIMIT} members lock in £${price} a month for life, and there are <b>${w.left} spots left</b>.` : ''}</p>
    <a href="${link}" style="display:inline-block;margin-top:22px;padding:15px 26px;border-radius:14px;background:#1C1C1A;color:#FFFFFF;font-size:15px;font-weight:700;text-decoration:none">Keep DVYZE Plus for £${price} a month &rarr;</a>
    <p style="margin:16px 0 0;font-size:13.5px;line-height:1.55;color:#7C7D82">If you don’t, nothing is charged. Your wardrobe stays, with one breakdown a week.</p>
  </td></tr>
  <tr><td style="padding:30px 40px 40px;font-family:${font}"><p style="margin:0;font-size:15px;color:#4A4B50">Dee</p><p style="margin:0;font-size:13px;color:#8A8B90">Founder, DVYZE</p></td></tr>
</table>
<p style="font-family:${font};font-size:12px;color:#7C7D82;text-align:center;padding:20px">You’re getting this because your DVYZE free trial is ending. <a href="${site}/terms" style="color:#4A4B50">Terms</a> · <a href="${site}/privacy" style="color:#4A4B50">Privacy</a></p>
</td></tr></table></body></html>`;
  const text = [`${hi} week with DVYZE.`, 'Your free week ends tomorrow. Here’s what you built:', ...stats.map(([n, l]) => `${n} ${l}`), '', `Keep DVYZE Plus for £${price} a month${open ? ` (founding price for life, ${w.left} spots left)` : ''}: ${link}`, 'If you don’t, nothing is charged. Your wardrobe stays, with one breakdown a week.', '', 'Dee, Founder, DVYZE'].join('\n');
  return { subject: open ? `Your free week ends tomorrow (${w.left} founding spots left)` : 'Your free week ends tomorrow', html, text };
}

/** Finds trials ending in the next 36 hours and sends each one recap, once. */
export async function sendTrialRecaps(): Promise<{ sent: number; skipped: number }> {
  const db = getAdminSupabase();
  const key = process.env.RESEND_API_KEY, from = process.env.EMAIL_FROM;
  if (!db || !key || !from) return { sent: 0, skipped: 0 };
  const now = Date.now();
  const { data: ending } = await db.from('subscriptions').select('user_id,current_period_end').eq('plan', 'trial').eq('status', 'trialing')
    .gt('current_period_end', new Date(now).toISOString()).lt('current_period_end', new Date(now + 36 * 36e5).toISOString());
  let sent = 0, skipped = 0;
  const left = await foundingLeft().catch(() => FOUNDING_LIMIT);
  for (const t of ending ?? []) {
    const uid = t.user_id as string;
    const { count: already } = await db.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', uid).eq('kind', 'trial_recap');
    if (already) { skipped++; continue; }
    const { data: u } = await db.auth.admin.getUserById(uid);
    const email = u.user?.email;
    if (!email) { skipped++; continue; }
    const c = async (table: string) => (await db.from(table).select('id', { count: 'exact', head: true }).eq('user_id', uid)).count ?? 0;
    const since = new Date(now - 8 * 864e5).toISOString();
    const [wardrobe, events, saved, profile, logs] = await Promise.all([
      c('wardrobe_items'), c('occasions'), c('wishlist_items'),
      db.from('profiles').select('display_name').eq('id', uid).maybeSingle(),
      db.from('breakdown_log').select('ip_hash', { count: 'exact', head: true }).eq('ip_hash', ipHash(`user:${uid}`)).gte('created_at', since),
    ]);
    const m = recapEmail({ name: (profile.data?.display_name as string | null) ?? null, wardrobe, breakdowns: logs.count ?? 0, events, saved, left });
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [email], subject: m.subject, html: m.html, text: m.text, reply_to: process.env.EMAIL_REPLY_TO || undefined }),
      signal: AbortSignal.timeout(10000),
    }).catch(() => null);
    if (!r?.ok) { skipped++; continue; }
    await db.from('notifications').insert({ user_id: uid, kind: 'trial_recap', title: 'Your free week ends tomorrow', body: 'Keep everything at the founding price.', link: '/membership?plan=founding&go=1', read: false });
    sent++;
  }
  return { sent, skipped };
}
