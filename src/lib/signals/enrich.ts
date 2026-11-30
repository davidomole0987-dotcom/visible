import 'server-only';
import Anthropic from '@anthropic-ai/sdk';
import { unstable_cache } from 'next/cache';
import type { FeedItem } from './rss';
import type { FigurePost } from './social';
import { WATCH_TERMS } from './terms';

// Claude adds the "what this means for you" line to news and describes what
// style figures are wearing. Everything is cached, so each story or post is
// only ever sent once. Without ANTHROPIC_API_KEY these steps are skipped.

const key = () => process.env.ANTHROPIC_API_KEY ?? '';
const FAST = () => process.env.ANTHROPIC_FAST_MODEL || 'claude-haiku-5-5';
const RULES = 'Write in plain, down-to-earth British English, like a friend who knows clothes. No hype words, no em dashes, no emojis. Never invent facts, prices, numbers or names that are not in the input.';

const parseJson = <T,>(text: string, fallback: T): T => {
  try {
    const start = text.search(/[[{]/);
    const end = Math.max(text.lastIndexOf(']'), text.lastIndexOf('}'));
    return JSON.parse(text.slice(start, end + 1)) as T;
  } catch { return fallback; }
};

const explainBatch = unstable_cache(async (batch: { id: string; title: string; summary: string; source: string }[]) => {
  const client = new Anthropic({ apiKey: key() });
  const res = await client.messages.create({
    model: FAST(), max_tokens: 1500,
    system: `You write the "What it means for you" line in DVYZE, a fashion app for style-conscious UK men who mix streetwear, smart casual and some high fashion. ${RULES}`,
    messages: [{ role: 'user', content: `For each story, write one sentence (max 28 words) on what it means for the reader's wardrobe or shopping, based only on the headline and summary. If it has no practical meaning for him, return an empty string.\nReturn JSON: [{"id": "...", "why": "..."}]\n\n${JSON.stringify(batch)}` }],
  });
  const text = res.content.map((c) => (c.type === 'text' ? c.text : '')).join('');
  return Object.fromEntries(parseJson<{ id: string; why: string }[]>(text, []).map((r) => [r.id, String(r.why ?? '').replace(/—/g, ',')]));
}, ['dvyze-news-why-v1'], { revalidate: 60 * 60 * 24 * 7 });

/** Adds a one-line "what it means for you" to the newest stories. */
export async function explainNews(items: FeedItem[], max = 18): Promise<Record<string, string>> {
  if (!key() || !items.length) return {};
  const batch = items.slice(0, max).map((i) => ({ id: i.url, title: i.title, summary: i.summary, source: i.source }));
  try { return await explainBatch(batch); } catch { return {}; }
}

export interface OutfitRead { look: string; terms: string[] }

const describeOne = unstable_cache(async (id: string, image: string, caption: string): Promise<OutfitRead | null> => {
  const img = await fetch(image, { signal: AbortSignal.timeout(12000) });
  if (!img.ok) return null;
  const type = (img.headers.get('content-type') ?? 'image/jpeg').split(';')[0];
  if (!/^image\/(jpeg|png|webp|gif)$/.test(type)) return null;
  const buf = Buffer.from(await img.arrayBuffer());
  if (buf.length > 4.5 * 1024 * 1024) return null;
  const client = new Anthropic({ apiKey: key() });
  const res = await client.messages.create({
    model: FAST(), max_tokens: 300,
    system: `You describe men's outfits for a fashion app. ${RULES}`,
    messages: [{ role: 'user', content: [
      { type: 'image', source: { type: 'base64', media_type: type as 'image/jpeg', data: buf.toString('base64') } },
      { type: 'text', text: `Caption: ${caption || '(none)'}\n\nDescribe the outfit in one line (max 22 words): garments, colours and fit, e.g. "Grey funnel-neck knit, wide black pleated trousers, burgundy loafers". Only name a brand if it is tagged in the caption or a logo is clearly visible. Then pick which of these the outfit includes: ${WATCH_TERMS.map((w) => w.label).join(', ')}.\nReturn JSON: {"look": "...", "terms": ["..."]}. If no outfit is visible, return {"look": "", "terms": []}.` },
    ] }],
  });
  const text = res.content.map((c) => (c.type === 'text' ? c.text : '')).join('');
  const out = parseJson<OutfitRead>(text, { look: '', terms: [] });
  const valid = new Set(WATCH_TERMS.map((w) => w.label));
  return out.look ? { look: out.look.replace(/—/g, ','), terms: (out.terms ?? []).filter((t) => valid.has(t)) } : null;
}, ['dvyze-outfit-v1'], { revalidate: 60 * 60 * 24 * 30 });

/** Describes what each style figure is wearing in their latest posts. */
export async function describeOutfits(posts: FigurePost[], max = 16): Promise<Record<string, OutfitRead>> {
  if (!key()) return {};
  const out: Record<string, OutfitRead> = {};
  await Promise.all(posts.slice(0, max).map(async (p) => {
    try { const r = await describeOne(p.id, p.image, p.caption); if (r) out[p.id] = r; } catch { /* skip this post */ }
  }));
  return out;
}
