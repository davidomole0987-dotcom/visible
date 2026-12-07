import 'server-only';
import { createHmac } from 'node:crypto';

// Publisher and TikTok images often refuse to show on other sites. DVYZE fetches them
// server-side instead. Only URLs signed by our own server are served, so the proxy can't be abused.
const secret = () => process.env.WAITLIST_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || 'dvyze-img';
export const imgSig = (u: string) => createHmac('sha256', secret()).update(`img:${u}`).digest('base64url').slice(0, 16);
export function proxied(url: string | null | undefined): string {
  if (!url || !/^https?:\/\//i.test(url)) return url ?? '';
  return `/api/img?u=${Buffer.from(url).toString('base64url')}&s=${imgSig(url)}`;
}
