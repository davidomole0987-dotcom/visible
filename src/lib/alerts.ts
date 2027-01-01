import 'server-only';

// Emails Dee when something needs him (e.g. image searches running out). At most one email
// per alert per day: Resend's idempotency key drops repeats for 24 hours.
export async function alertFounder(key: string, subject: string, text: string) {
  const apiKey = process.env.RESEND_API_KEY, from = process.env.EMAIL_FROM;
  const to = process.env.FOUNDER_EMAIL || process.env.EMAIL_REPLY_TO;
  if (!apiKey || !from || !to) return;
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': `${key}-${new Date().toISOString().slice(0, 10)}` },
    body: JSON.stringify({ from, to: [to], subject: `[DVYZE] ${subject}`, text }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
}

/** Searches left on the SerpApi plan, or null if unknown. */
export async function serpSearchesLeft(): Promise<number | null> {
  const key = process.env.SERPAPI_API_KEY;
  if (!key) return null;
  const r = await fetch(`https://serpapi.com/account.json?api_key=${encodeURIComponent(key)}`, { signal: AbortSignal.timeout(8000), cache: 'no-store' }).catch(() => null);
  if (!r?.ok) return null;
  const j = (await r.json().catch(() => ({}))) as { total_searches_left?: number; plan_searches_left?: number };
  return j.total_searches_left ?? j.plan_searches_left ?? null;
}

const LOW = Number(process.env.SERPAPI_LOW_ALERT ?? 40);

/** Daily check: email Dee when searches are low (each breakdown uses one per piece). */
export async function checkSearchBudget() {
  const left = await serpSearchesLeft();
  if (left !== null && left <= LOW) {
    await alertFounder(left <= 0 ? 'serpapi-out' : 'serpapi-low', left <= 0 ? 'Image searches have run out' : `Only ${left} image searches left`,
      `${left <= 0 ? 'SerpApi has run out of searches, so new breakdowns can’t find shops.' : `SerpApi has ${left} searches left. Each breakdown uses one per piece, so that's roughly ${Math.floor(left / 4)} more breakdowns.`}\n\nUpgrade at https://serpapi.com/manage-api-key (plans and billing), no code changes needed.`);
  }
  return left;
}
