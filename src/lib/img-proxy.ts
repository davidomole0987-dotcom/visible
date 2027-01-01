import 'server-only';
import { createHmac } from 'node:crypto';

// Publisher and TikTok images often refuse to show on other sites. DVYZE fetches them
// server-side instead. Only URLs signed by our own server are served, so the proxy can't be abused.
const secret = () => process.env.WAITLIST_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || 'dvyze-img';
export const imgSig = (u: string, page = '') => createHmac('sha256', secret()).update(page ? `img:${u}|${page}` : `img:${u}`).digest('base64url').slice(0, 16);
/** `page` is the post the image belongs to (a TikTok video URL): if the image link has expired,
 *  the proxy asks TikTok for a fresh preview of that post instead. */
export function proxied(url: string | null | undefined, page?: string | null): string {
  if (!url || !/^https?:\/\//i.test(url)) return url ?? '';
  const p = page && /^https:\/\/(www\.)?tiktok\.com\//i.test(page) ? page : '';
  return `/api/img?u=${Buffer.from(url).toString('base64url')}${p ? `&p=${Buffer.from(p).toString('base64url')}` : ''}&s=${imgSig(url, p)}`;
}
