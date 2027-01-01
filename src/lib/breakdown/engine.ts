import 'server-only';
import { createHash } from 'node:crypto';
import { readFit } from './vision';
import { findPiece, splitMatches } from './search';
import type { BreakdownItem } from './types';

/** Reads the fit, then searches for every piece in parallel. */
export async function breakDown(image: { data: string; type: string }, imageUrl: string, caption: string | null): Promise<BreakdownItem[]> {
  const pieces = await readFit(image, caption);
  return Promise.all(pieces.map(async (p, i): Promise<BreakdownItem> => {
    const found = imageUrl ? await findPiece(imageUrl, p.query).catch((e) => { console.error('[breakdown] search', e); return []; }) : [];
    return { ...p, n: i + 1, ...splitMatches(found), verified: null };
  }));
}

export async function fetchImage(url: string): Promise<{ data: string; type: string; bytes: Buffer }> {
  const r = await fetch(url, { signal: AbortSignal.timeout(15000), cache: 'no-store' });
  if (!r.ok) throw new Error('Couldn’t load the picture.');
  const type = (r.headers.get('content-type') ?? 'image/jpeg').split(';')[0];
  const bytes = Buffer.from(await r.arrayBuffer());
  return { data: bytes.toString('base64'), type: /^image\/(jpeg|png|webp|gif)$/.test(type) ? type : 'image/jpeg', bytes };
}

export const shortId = (s: string) => createHash('sha256').update(s).digest('base64url').replace(/[-_]/g, '').slice(0, 8);
export const ipHash = (ip: string) => createHash('sha256').update(`${ip}:${process.env.WAITLIST_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || ''}`).digest('hex').slice(0, 32);

/** The founder's preview cookie doubles as admin access for verifying and hiding breakdowns. */
export function isAdmin(cookieHeader: string | null): boolean {
  const key = process.env.PREVIEW_KEY;
  if (!key || !cookieHeader) return false;
  return cookieHeader.split(/;\s*/).some((c) => c === `dvyze_preview=${key}`);
}
