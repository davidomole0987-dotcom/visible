import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

// Waitlist confirmation email, sent through Resend (resend.com).
// Needs RESEND_API_KEY and EMAIL_FROM (e.g. "DVYZE <hello@yourdomain.com>", on a domain verified in Resend).

const DISCORD = 'https://discord.gg/Nhv77BUKth';
const secret = () => process.env.WAITLIST_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export function unsubToken(email: string): string {
  return createHmac('sha256', secret()).update(`unsub:${email}`).digest('base64url').slice(0, 32);
}
export function checkUnsubToken(email: string, token: string): boolean {
  const a = Buffer.from(unsubToken(email)), b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
const unsubQuery = (email: string) => `e=${Buffer.from(email).toString('base64url')}&t=${unsubToken(email)}`;
/** The page people click through to. */
export function unsubUrl(site: string, email: string): string { return `${site}/unsubscribe?${unsubQuery(email)}`; }
/** One-click unsubscribe endpoint for mail apps (RFC 8058). */
export function unsubApiUrl(site: string, email: string): string { return `${site}/api/waitlist/unsubscribe?${unsubQuery(email)}`; }

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const PILLARS = [
  ['Your wardrobe, handled', 'Add what you own. DVYZE shows what’s missing, builds outfits from your pieces and plans what to wear for every event.'],
  ['Trend intelligence', 'What’s actually moving, from TikTok to the runway, in plain English. Every trend checked against your wardrobe.'],
  ['Recommendations that fit', 'Pieces picked to fill your gaps, match your style and stay in budget. Ranked for you, never for commission.'],
  ['Shop smarter', 'Restock alerts in your size, price drops, a monthly budget and a straight Buy, Wait or Skip.'],
];

export function confirmationEmail(opts: { site: string; email: string; lane: string | null }) {
  const { site, email, lane } = opts;
  const host = site.replace(/^https?:\/\//, '');
  const unsub = unsubUrl(site, email);
  const font = `-apple-system, BlinkMacSystemFont, 'Inter Tight', 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif`;
  const laneLine = lane && lane !== 'Bit of everything'
    ? `You said you’re mostly ${lane.toLowerCase()}, so we’ll keep that in mind.`
    : lane ? 'A bit of everything. Good. So are we.' : '';
  const products = [
    ['denim-clip-jacket.jpg', 'Denim clip-fastening jacket'],
    ['buckle-collar-coat.jpg', 'Buckle-collar coat'],
    ['burgundy-loafers.jpg', 'Burgundy loafers'],
  ];

  const html = `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light">
<title>You’re on the DVYZE list</title></head>
<body style="margin:0;padding:0;background:#E7E8EB;-webkit-font-smoothing:antialiased">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">You’re in. Here’s what’s coming, and how to get in first.&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#E7E8EB">
<tr><td align="center" style="padding:32px 14px">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#FFFFFF;border-radius:26px;overflow:hidden;border:1px solid #DCDDE1">
    <tr><td style="padding:0"><img src="${site}/brand/email-header.png" width="600" alt="DVYZE by The Vision Club" style="display:block;width:100%;height:auto;border:0"></td></tr>
    <tr><td style="padding:40px 40px 8px;font-family:${font};color:#1C1C1A">
      <span style="display:inline-block;padding:6px 12px;border-radius:999px;background:#F1F1F3;font-size:12px;font-weight:600;letter-spacing:.02em">&#10003;&nbsp; You’re on the list</span>
      <h1 style="margin:20px 0 0;font-size:32px;line-height:1.08;font-weight:800;letter-spacing:-1px">You’re in.<br><span style="color:#5A5B61">Welcome to DVYZE.</span></h1>
      <p style="margin:18px 0 0;font-size:16px;line-height:1.6;color:#4A4B50">Thanks for joining. DVYZE is your personal fashion dashboard: give it your wardrobe and it handles the rest. What’s missing, what to wear, what’s trending and what’s actually worth buying.</p>
      ${laneLine ? `<p style="margin:12px 0 0;font-size:16px;line-height:1.6;color:#4A4B50">${esc(laneLine)}</p>` : ''}
    </td></tr>
    <tr><td style="padding:26px 40px 6px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        ${products.map(([f, alt]) => `<td width="33%" style="padding:0 5px"><img src="${site}/brand/products/${f}" alt="${esc(alt)}" width="166" style="display:block;width:100%;height:auto;border-radius:16px;border:0"></td>`).join('')}
      </tr></table>
    </td></tr>
    <tr><td style="padding:26px 40px 0;font-family:${font};color:#1C1C1A">
      <p style="margin:0 0 6px;font-size:13px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#8A8B90">What you’re getting</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        ${PILLARS.map(([t, d], i) => `<tr><td valign="top" width="40" style="padding:16px 0 0"><div style="width:28px;height:28px;border-radius:999px;background:#1C1C1A;color:#FFFFFF;font-size:13px;font-weight:700;line-height:28px;text-align:center">${i + 1}</div></td><td style="padding:16px 0 0"><p style="margin:0;font-size:16px;font-weight:700;letter-spacing:-.2px">${t}</p><p style="margin:3px 0 0;font-size:14.5px;line-height:1.55;color:#5A5B61">${d}</p></td></tr>`).join('')}
      </table>
    </td></tr>
    <tr><td style="padding:32px 40px 0">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F3F3F5;border-radius:20px"><tr><td style="padding:26px 26px 28px;font-family:${font};color:#1C1C1A">
        <p style="margin:0;font-size:19px;font-weight:800;letter-spacing:-.4px">The Vision Club gets in first.</p>
        <p style="margin:6px 0 18px;font-size:14.5px;line-height:1.55;color:#5A5B61">Members skip the waitlist: the access code drops in the Discord first. Plus fit checks from real people and drops we rate.</p>
        <a href="${DISCORD}" style="display:inline-block;padding:13px 22px;border-radius:12px;background:#1C1C1A;color:#FFFFFF;font-size:14.5px;font-weight:700;text-decoration:none">Join the Discord &rarr;</a>
      </td></tr></table>
    </td></tr>
    <tr><td style="padding:30px 40px 40px;font-family:${font};color:#1C1C1A">
      <p style="margin:0;font-size:15px;line-height:1.6;color:#4A4B50">Speak soon,</p>
      <p style="margin:2px 0 0;font-size:15px;font-weight:700">Dee</p>
      <p style="margin:0;font-size:13px;color:#8A8B90">Founder, DVYZE</p>
    </td></tr>
  </table>
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px"><tr><td style="padding:22px 24px;font-family:${font};font-size:12px;line-height:1.6;color:#7C7D82;text-align:center">
    You’re getting this because you joined the DVYZE waitlist at ${esc(host)}.<br>
    <a href="${unsub}" style="color:#4A4B50;text-decoration:underline">Unsubscribe</a> &nbsp;·&nbsp; <a href="${site}/privacy" style="color:#4A4B50;text-decoration:underline">Privacy</a><br>
    DVYZE by The Vision Club, United Kingdom
  </td></tr></table>
</td></tr></table>
</body></html>`;

  const text = [
    'You’re in. Welcome to DVYZE.',
    '',
    'Thanks for joining. DVYZE is your personal fashion dashboard: give it your wardrobe and it handles the rest. What’s missing, what to wear, what’s trending and what’s actually worth buying.',
    laneLine,
    '',
    'What you’re getting:',
    ...PILLARS.map(([t, d], i) => `${i + 1}. ${t}: ${d}`),
    '',
    `The Vision Club gets in first: members skip the waitlist with the access code from the Discord. Join: ${DISCORD}`,
    '',
    'Speak soon,',
    'Dee, Founder, DVYZE',
    '',
    `Unsubscribe: ${unsub}`,
    `Privacy: ${site}/privacy`,
  ].filter((l) => l !== undefined).join('\n');

  return { subject: 'You’re on the DVYZE list', html, text, unsub };
}

export async function sendConfirmation(opts: { site: string; email: string; lane: string | null }): Promise<'sent' | 'not_configured' | 'failed'> {
  const key = process.env.RESEND_API_KEY, from = process.env.EMAIL_FROM;
  if (!key || !from) return 'not_configured';
  const m = confirmationEmail(opts);
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from, to: [opts.email], subject: m.subject, html: m.html, text: m.text,
      reply_to: process.env.EMAIL_REPLY_TO || undefined,
      headers: { 'List-Unsubscribe': `<${unsubApiUrl(opts.site, opts.email)}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
    }),
    signal: AbortSignal.timeout(10000),
  }).catch(() => null);
  if (!r?.ok) { console.error('[waitlist] email failed', r?.status, r ? (await r.text()).slice(0, 300) : 'network'); return 'failed'; }
  return 'sent';
}
