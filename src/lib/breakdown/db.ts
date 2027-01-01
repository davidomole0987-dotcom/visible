import 'server-only';
import { getAdminSupabase } from '@/lib/supabase/server';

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
  // The official Supabase client handles both old (eyJ…) and new (sb_secret_…) keys for Storage.
  const sb = getAdminSupabase();
  if (!sb) throw new Error('storage: Supabase not configured');
  if (!bucketReady) {
    const { data } = await sb.storage.getBucket(BUCKET);
    if (!data) await sb.storage.createBucket(BUCKET, { public: false }).catch(() => null);
    bucketReady = true;
  }
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${type.split('/')[1] ?? 'jpg'}`;
  const up = await sb.storage.from(BUCKET).upload(path, bytes, { contentType: type, upsert: true });
  if (up.error) throw new Error(`storage upload: ${up.error.message}`);
  const signed = await sb.storage.from(BUCKET).createSignedUrl(path, 600);
  if (signed.error || !signed.data?.signedUrl) throw new Error(`storage sign: ${signed.error?.message ?? 'no url'}`);
  return { path, url: signed.data.signedUrl };
}

/** Uploads are deleted as soon as the breakdown is done. */
export async function dropUpload(path: string) {
  if (!path) return;
  await getAdminSupabase()?.storage.from(BUCKET).remove([path]).catch(() => null);
}
