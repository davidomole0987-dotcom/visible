import 'server-only';
import Anthropic from '@anthropic-ai/sdk';
import type { BreakdownItem } from './types';

export const visionConfigured = () => Boolean(process.env.ANTHROPIC_API_KEY);

type Raw = Omit<BreakdownItem, 'n' | 'matches' | 'cheaper' | 'verified'>;

const SYSTEM = `You are DVYZE's fit reader: a menswear expert who breaks down outfits piece by piece.
Rules:
- Only the main person's clothes, shoes and visible accessories (glasses, bags, jewellery, hats, watches). Ignore backgrounds and other people.
- Name each piece the way a good menswear shop would list it: specific cut, fabric and details you can actually see.
- brand: only if a logo is clearly visible or the caption tags it. Otherwise null. Never guess a brand from style alone.
- query: a short shopping search (max 8 words) that would find this exact piece, e.g. "men's charcoal wool funnel neck jumper". Include the brand if known.
- box: where the piece sits in the image, as fractions of width and height (x, y = top-left corner).
- British English. No em dashes.
Return only JSON: {"items": [{"name", "category", "colour", "details", "brand", "brand_evidence", "box": {"x","y","w","h"}, "query"}]}. Most visible pieces first, at most 6. If no outfit is visible, return {"items": []}.`;

export async function readFit(image: { data: string; type: string }, caption: string | null): Promise<Raw[]> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const res = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
    max_tokens: 1800,
    system: SYSTEM,
    messages: [{ role: 'user', content: [
      { type: 'image', source: { type: 'base64', media_type: image.type as 'image/jpeg', data: image.data } },
      { type: 'text', text: `Caption or title: ${caption?.slice(0, 500) || '(none)'}\n\nBreak this fit down.` },
    ] }],
  });
  const text = res.content.map((c) => (c.type === 'text' ? c.text : '')).join('');
  const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
  const parsed = JSON.parse(json) as { items?: Raw[] };
  const clamp = (v: unknown) => Math.max(0, Math.min(1, Number(v) || 0));
  return (parsed.items ?? []).slice(0, 6).map((i) => ({
    name: String(i.name ?? '').replace(/—/g, ','),
    category: String(i.category ?? ''),
    colour: String(i.colour ?? ''),
    details: String(i.details ?? '').replace(/—/g, ','),
    brand: i.brand ? String(i.brand) : null,
    brand_evidence: i.brand_evidence ? String(i.brand_evidence) : null,
    box: { x: clamp(i.box?.x), y: clamp(i.box?.y), w: clamp(i.box?.w), h: clamp(i.box?.h) },
    query: String(i.query ?? i.name ?? '').slice(0, 120),
  })).filter((i) => i.name);
}
