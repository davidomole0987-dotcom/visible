import 'server-only';

// TikTok's public oEmbed endpoint: title, author and cover image for a post. No key needed.
export interface TikTokPost { video_id: string; url: string; author: string | null; author_url: string | null; title: string | null; thumbnail: string }

export const isTikTok = (u: string) => /^https?:\/\/([a-z]+\.)?tiktok\.com\//i.test(u.trim());

export async function tiktokPost(url: string): Promise<TikTokPost> {
  const r = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(url.trim())}`, { signal: AbortSignal.timeout(12000), cache: 'no-store' });
  if (!r.ok) throw new Error('We couldn’t open that TikTok. Check the link is public.');
  const j = (await r.json()) as { title?: string; author_name?: string; author_unique_id?: string; author_url?: string; thumbnail_url?: string; embed_product_id?: string; html?: string };
  const id = j.embed_product_id || j.html?.match(/data-video-id="(\d+)"/)?.[1] || url.match(/\/(?:video|photo)\/(\d+)/)?.[1];
  if (!id || !j.thumbnail_url) throw new Error('That TikTok doesn’t have a picture we can read.');
  const handle = j.author_unique_id || j.author_url?.split('/@')[1] || null;
  return {
    video_id: id,
    url: handle ? `https://www.tiktok.com/@${handle}/video/${id}` : url.trim(),
    author: handle ? `@${handle}` : j.author_name ?? null,
    author_url: j.author_url ?? (handle ? `https://www.tiktok.com/@${handle}` : null),
    title: j.title ?? null,
    thumbnail: j.thumbnail_url,
  };
}
