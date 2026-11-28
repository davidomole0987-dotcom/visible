import { NextResponse } from 'next/server';
import { lookup } from 'node:dns/promises';
import net from 'node:net';
import { mapCategory } from '@/lib/integrations/retailers/awin';

export const runtime = 'nodejs';

// Product URL import using permitted public metadata only: schema.org
// JSON-LD and Open Graph tags that retailers publish for sharing/search.
// We fetch one public page like a link preview would. If the site blocks
// automated requests, we stop and the client shows the manual form.

function isPrivate(ip: string) {
  if (net.isIPv6(ip)) return ip === '::1' || ip.startsWith('fc') || ip.startsWith('fd') || ip.startsWith('fe80') || ip.startsWith('::ffff:127.') || ip.startsWith('::ffff:10.') || ip.startsWith('::ffff:192.168.');
  const [a, b] = ip.split('.').map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
}

const meta = (html: string, prop: string) => html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*content=["']([^"']+)["']`, 'i'))?.[1]
  ?? html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${prop}["']`, 'i'))?.[1];
const decode = (s?: string) => s?.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();

function findProduct(node: unknown): Record<string, unknown> | null {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) { for (const n of node) { const f = findProduct(n); if (f) return f; } return null; }
  const o = node as Record<string, unknown>;
  const t = o['@type'];
  if (t === 'Product' || (Array.isArray(t) && t.includes('Product'))) return o;
  if (o['@graph']) return findProduct(o['@graph']);
  return null;
}

export async function POST(req: Request) {
  const { url } = (await req.json().catch(() => ({}))) as { url?: string };
  let target: URL;
  try { target = new URL(String(url)); } catch { return NextResponse.json({ error: 'That doesn’t look like a valid link.' }, { status: 400 }); }
  if (!/^https?:$/.test(target.protocol)) return NextResponse.json({ error: 'Only http(s) links are supported.' }, { status: 400 });
  try {
    const { address } = await lookup(target.hostname);
    if (isPrivate(address)) return NextResponse.json({ error: 'That address isn’t allowed.' }, { status: 400 });
  } catch { return NextResponse.json({ error: 'Couldn’t reach that site.' }, { status: 422 }); }

  let html = '';
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const r = await fetch(target, { signal: ctrl.signal, redirect: 'follow', headers: { 'User-Agent': 'DVYZE-LinkPreview/1.0 (+https://form.style/bot)', Accept: 'text/html' } });
    clearTimeout(timer);
    if (!r.ok) return NextResponse.json({ error: `The retailer returned ${r.status}. Enter the details manually.`, partial: { purchase_url: target.toString() } }, { status: 422 });
    const reader = r.body?.getReader();
    let size = 0;
    const dec = new TextDecoder();
    while (reader) { const { done, value } = await reader.read(); if (done) break; size += value.length; html += dec.decode(value, { stream: true }); if (size > 2_000_000) break; }
  } catch { return NextResponse.json({ error: 'The page took too long to respond. Enter the details manually.', partial: { purchase_url: target.toString() } }, { status: 422 }); }

  let product: Record<string, unknown> | null = null;
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { product = findProduct(JSON.parse(m[1])); if (product) break; } catch { /* ignore bad JSON-LD */ }
  }
  const offers = (Array.isArray(product?.offers) ? (product!.offers as unknown[])[0] : product?.offers) as Record<string, unknown> | undefined;
  const brand = product?.brand as string | { name?: string } | undefined;
  const image = product?.image as string | string[] | { url?: string } | undefined;
  const name = decode((product?.name as string) ?? meta(html, 'og:title') ?? html.match(/<title>([^<]+)/i)?.[1]);
  const result = {
    name: name ?? null,
    brand: decode(typeof brand === 'string' ? brand : brand?.name ?? meta(html, 'og:site_name')) ?? null,
    description: decode((product?.description as string) ?? meta(html, 'og:description'))?.slice(0, 500) ?? null,
    image: (typeof image === 'string' ? image : Array.isArray(image) ? image[0] : image?.url) ?? meta(html, 'og:image') ?? null,
    price: Number(offers?.price ?? meta(html, 'product:price:amount') ?? meta(html, 'og:price:amount')) || null,
    currency: (offers?.priceCurrency as string) ?? meta(html, 'product:price:currency') ?? null,
    colour: (product?.color as string) ?? null,
    category: name ? mapCategory(`${product?.category ?? ''} ${name}`) : null,
    purchase_url: target.toString(),
    source: product ? 'json-ld' : 'open-graph',
  };
  if (!result.name) return NextResponse.json({ error: 'No product details found on that page. Enter them manually.', partial: { purchase_url: target.toString() } }, { status: 422 });
  return NextResponse.json(result);
}
