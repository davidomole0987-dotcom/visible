import 'server-only';

// Small server-side Supabase REST helpers (service role). Works with legacy JWT keys and new sb_secret_ keys.
const base = () => process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, '') ?? '';
const key = () => process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? '';
export const dbConfigured = () => Boolean(base() && key());

function headers(extra: Record<string, string> = {}): Record<string, string> {
  const k = key();
  const h: Record<string, string> = { apikey: k, ...extra };
  if (k.startsWith('eyJ')) h.Authorization = `Bearer ${k}`;
  return h;
}

export async function rest<T = unknown>(path: string, init: RequestInit & { prefer?: string } = {}): Promise<T> {
  const r = await fetch(`${base()}/rest/v1/${path}`, {
    ...init,
    headers: headers({ 'Content-Type': 'application/json', ...(init.prefer ? { Prefer: init.prefer } : {}) }),
    cache: 'no-store',
  });
  if (!r.ok) throw new Error(`db ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const text = await r.text();
  return (text ? JSON.parse(text) : null) as T;
}

const BUCKET = 'breakdown-uploads';
let bucketReady = false;

/** Stores an uploaded image privately and returns a link that works for 10 minutes. */
export async function stashUpload(bytes: Buffer, type: string): Promise<{ path: string; url: string }> {
  if (!bucketReady) {
    await fetch(`${base()}/storage/v1/bucket`, { method: 'POST', headers: headers({ 'Content-Type': 'application/json' }), body: JSON.stringify({ id: BUCKET, name: BUCKET, public: false }) }).catch(() => null);
    bucketReady = true;
  }
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${type.split('/')[1] ?? 'jpg'}`;
  const up = await fetch(`${base()}/storage/v1/object/${BUCKET}/${path}`, { method: 'POST', headers: headers({ 'Content-Type': type, 'x-upsert': 'true' }), body: new Uint8Array(bytes) });
  if (!up.ok) throw new Error(`upload ${up.status}: ${(await up.text()).slice(0, 200)}`);
  const s = await fetch(`${base()}/storage/v1/object/sign/${BUCKET}/${path}`, { method: 'POST', headers: headers({ 'Content-Type': 'application/json' }), body: JSON.stringify({ expiresIn: 600 }) });
  if (!s.ok) throw new Error(`sign ${s.status}`);
  const j = (await s.json()) as { signedURL?: string; signedUrl?: string };
  const rel = j.signedURL ?? j.signedUrl ?? '';
  return { path, url: rel.startsWith('http') ? rel : `${base()}/storage/v1${rel}` };
}

/** Uploads are deleted as soon as the breakdown is done. */
export async function dropUpload(path: string) {
  await fetch(`${base()}/storage/v1/object/${BUCKET}/${path}`, { method: 'DELETE', headers: headers() }).catch(() => null);
}
