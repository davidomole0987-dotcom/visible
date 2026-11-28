import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';

export const runtime = 'nodejs';

const Item = z.object({ id: z.string(), name: z.string(), brand: z.string().nullable().optional(), category: z.string(), colour: z.string().nullable().optional(), fit: z.string().nullable().optional(), seasons: z.array(z.string()).optional(), occasions: z.array(z.string()).optional(), wear_count: z.number().optional() });
const Body = z.object({
  messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().max(4000) })).min(1).max(30),
  wardrobe: z.array(Item).max(400),
  style: z.record(z.unknown()).optional(),
  weather: z.object({ temp: z.number(), summary: z.string() }).nullable().optional(),
  budgetRemaining: z.number().optional(),
  occasions: z.array(z.object({ name: z.string(), date: z.string(), dress_code: z.string().nullable().optional() })).optional(),
});

const SYSTEM = `You are DVYZE's personal stylist for a fashion-conscious man in the UK. Be direct, warm and specific, like a good menswear editor — short paragraphs, no filler.
RULES:
- Build outfits ONLY from the wardrobe items provided, referencing them by their exact "id".
- Never invent clothing the user owns. If something is missing, put it in "suggestions" as a clearly labelled purchase idea.
- Account for weather, occasion, colour harmony, fit, season, budget and the user's stated aesthetic and disliked colours.
- Explain briefly why each outfit works.
- Don't pressure purchases. Budget figures are guidance, not financial advice.
Respond with ONLY a JSON object: {"reply": string, "outfits": [{"name": string, "item_ids": string[], "why": string}], "suggestions": [{"category": string, "idea": string}]}`;

export async function POST(req: Request) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return NextResponse.json({ error: 'not_configured' }, { status: 501 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
  const b = parsed.data;
  // TODO(production): enforce free-tier daily message limits server-side against the subscriptions table.

  const context = JSON.stringify({ wardrobe: b.wardrobe, style: b.style, weather: b.weather, budget_remaining_gbp: b.budgetRemaining, upcoming_occasions: b.occasions, today: new Date().toDateString() });
  try {
    const client = new Anthropic({ apiKey: key });
    const res = await client.messages.create({
      model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5',
      max_tokens: 1400,
      system: `${SYSTEM}\n\nUSER CONTEXT (JSON):\n${context}`,
      messages: b.messages,
    });
    const text = res.content.map((c) => (c.type === 'text' ? c.text : '')).join('');
    const json = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    const ids = new Set(b.wardrobe.map((w) => w.id));
    const outfits = (json.outfits ?? []).map((o: { name: string; item_ids: string[]; why: string }) => ({ ...o, item_ids: (o.item_ids ?? []).filter((id) => ids.has(id)) })).filter((o: { item_ids: string[] }) => o.item_ids.length);
    return NextResponse.json({ reply: String(json.reply ?? ''), outfits, suggestions: json.suggestions ?? [], engine: 'claude' });
  } catch (e) {
    return NextResponse.json({ error: 'ai_failed', detail: e instanceof Error ? e.message : 'unknown' }, { status: 502 });
  }
}
