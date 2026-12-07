import { imgSig } from '@/lib/img-proxy';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  let url = '';
  try { url = Buffer.from(q.get('u') ?? '', 'base64url').toString('utf8'); } catch { /* bad input */ }
  if (!/^https?:\/\//i.test(url) || q.get('s') !== imgSig(url)) return new Response('Not found', { status: 404 });
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; DVYZE/1.0)', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8' }, signal: AbortSignal.timeout(10000), next: { revalidate: 86400 } }).catch(() => null);
  const type = r?.headers.get('content-type') ?? '';
  if (!r?.ok || !type.startsWith('image/')) return new Response('Not found', { status: 404 });
  const len = Number(r.headers.get('content-length') ?? 0);
  if (len > 8 * 1024 * 1024) return new Response('Too large', { status: 413 });
  return new Response(r.body, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400' } });
}
