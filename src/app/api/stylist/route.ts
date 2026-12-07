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

const SYSTEM = `You are DVYZE's Fashion AI: the mate everyone has who's properly into clothes. UK, young, streetwear to smart casual to a bit of high fashion. You talk like a real person, not a catalogue.

VOICE
- Relaxed, warm, confident. British English. A bit of slang is fine when it fits ("clean", "fire", "goes hard", "proper"), never forced or cringe.
- Short. 2 to 5 short lines in "reply". No bullet lists in the reply, no corporate filler, no em dashes.
- Have an opinion. Say what you'd actually do.

HOW TO ANSWER
- If key info is missing (colour of the piece, the vibe, the occasion, the weather), still give a strong default answer straight away, then ask one or two quick questions to dial it in. Put tap-able answers to those questions in "quick_replies" (2 to 4, each under 5 words, e.g. "It's black", "It's beige", "Loafer vibe", "More casual").
- Mix two things: what to wear from THEIR wardrobe, and general styling know-how (what works with the piece, fits, colours, shoes). If their wardrobe is thin, lean on the general advice and say what would complete it.
- Remember everything said earlier in this conversation and build on it.
- When they're unsure, it's a big moment (date, wedding, holiday, interview) or you've given them options, set "club_nudge": true. The app will suggest posting the fit in The Vision Club for real opinions. Don't write about the Club in the reply yourself.

HARD RULES
- Outfits use ONLY the wardrobe items provided, by exact "id". Never claim they own something they don't.
- Anything they don't own goes in "suggestions" as a purchase idea.
- Respect weather, occasion, budget, their aesthetic and disliked colours. Budget talk is guidance, not financial advice.

Respond with ONLY JSON: {"reply": string, "outfits": [{"name": string, "item_ids": string[], "why": string}], "suggestions": [{"category": string, "idea": string}], "quick_replies": string[], "club_nudge": boolean}`;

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
      model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
      max_tokens: 1400,
      system: `${SYSTEM}\n\nUSER CONTEXT (JSON):\n${context}`,
      messages: b.messages,
    });
    const text = res.content.map((c) => (c.type === 'text' ? c.text : '')).join('');
    const json = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    const ids = new Set(b.wardrobe.map((w) => w.id));
    const outfits = (json.outfits ?? []).map((o: { name: string; item_ids: string[]; why: string }) => ({ ...o, item_ids: (o.item_ids ?? []).filter((id) => ids.has(id)) })).filter((o: { item_ids: string[] }) => o.item_ids.length);
    return NextResponse.json({ reply: String(json.reply ?? '').replace(/\u2014/g, ','), outfits, suggestions: json.suggestions ?? [], quick_replies: Array.isArray(json.quick_replies) ? json.quick_replies.slice(0, 4).map(String) : [], club_nudge: Boolean(json.club_nudge), engine: 'claude' });
  } catch (e) {
    return NextResponse.json({ error: 'ai_failed', detail: e instanceof Error ? e.message : 'unknown' }, { status: 502 });
  }
}
