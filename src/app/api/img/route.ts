import { imgSig } from '@/lib/img-proxy';

export const runtime = 'nodejs';

const HEADERS = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8' };

async function grab(url: string) {
  const headers: Record<string, string> = { ...HEADERS };
  if (/tiktokcdn|tiktok\.com/i.test(url)) headers.Referer = 'https://www.tiktok.com/';
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(10000), next: { revalidate: 86400 } }).catch(() => null);
  const type = r?.headers.get('content-type') ?? '';
  return r?.ok && type.startsWith('image/') ? { r, type } : null;
}

// TikTok preview links expire after a few hours: ask TikTok for a fresh one for the same post.
async function freshTikTokCover(page: string) {
  const o = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(page)}`, { signal: AbortSignal.timeout(8000), next: { revalidate: 3600 } }).catch(() => null);
  const j = o?.ok ? ((await o.json().catch(() => null)) as { thumbnail_url?: string } | null) : null;
  return j?.thumbnail_url ? grab(j.thumbnail_url) : null;
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  let url = '', page = '';
  try { url = Buffer.from(q.get('u') ?? '', 'base64url').toString('utf8'); page = q.get('p') ? Buffer.from(q.get('p')!, 'base64url').toString('utf8') : ''; } catch { /* bad input */ }
  if (!/^https?:\/\//i.test(url) || q.get('s') !== imgSig(url, page)) return new Response('Not found', { status: 404 });
  const got = (await grab(url)) ?? (page ? await freshTikTokCover(page) : null);
  if (!got) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  const len = Number(got.r.headers.get('content-length') ?? 0);
  if (len > 8 * 1024 * 1024) return new Response('Too large', { status: 413 });
  return new Response(got.r.body, { headers: { 'Content-Type': got.type, 'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400' } });
}
