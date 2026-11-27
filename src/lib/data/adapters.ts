'use client';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { TableName } from '@/lib/types';
import { buildSeed } from './seed';

type Row = { id: string; [k: string]: unknown };

export interface DataAdapter {
  mode: 'demo' | 'supabase';
  userId: string;
  load(table: TableName): Promise<Row[]>;
  insert(table: TableName, row: Row): Promise<Row>;
  update(table: TableName, id: string, patch: Record<string, unknown>): Promise<Row>;
  remove(table: TableName, id: string): Promise<void>;
  uploadImage(file: Blob, folder: string): Promise<{ url: string; storage_path: string | null }>;
  reset?(): Promise<void>;
}

export const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36);

/** Downscale an image in the browser before storing / uploading. */
export async function compressImage(file: Blob, max = 1100, quality = 0.82): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await new Promise((res) => canvas.toBlob((b) => res(b ?? file), 'image/jpeg', quality));
  } catch {
    return file;
  }
}

const blobToDataUrl = (b: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = rej;
    r.readAsDataURL(b);
  });

// ─── Demo: browser storage ─────────────────────────────────────
const KEY = (t: string) => `form:v1:${t}`;
const SEEDED = 'form:v1:__seeded';

export class LocalAdapter implements DataAdapter {
  mode = 'demo' as const;
  userId = 'demo-user';

  private read(table: TableName): Row[] {
    try {
      if (!localStorage.getItem(SEEDED)) this.seed();
      return JSON.parse(localStorage.getItem(KEY(table)) ?? '[]');
    } catch {
      return [];
    }
  }
  private write(table: TableName, rows: Row[]) {
    try {
      localStorage.setItem(KEY(table), JSON.stringify(rows));
    } catch (e) {
      throw new Error('Browser storage is full. Remove some photos or connect Supabase for unlimited storage.');
    }
  }
  private seed() {
    const s = buildSeed();
    for (const [t, rows] of Object.entries(s)) localStorage.setItem(KEY(t), JSON.stringify(rows));
    localStorage.setItem(SEEDED, new Date().toISOString());
  }
  async load(table: TableName) { return this.read(table); }
  async insert(table: TableName, row: Row) {
    const rows = this.read(table);
    const full = { ...row, id: row.id || uid(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    this.write(table, [full, ...rows]);
    return full;
  }
  async update(table: TableName, id: string, patch: Record<string, unknown>) {
    const rows = this.read(table);
    let out: Row | undefined;
    const next = rows.map((r) => (r.id === id ? (out = { ...r, ...patch, updated_at: new Date().toISOString() }) : r));
    if (!out) throw new Error('Record not found');
    this.write(table, next);
    return out;
  }
  async remove(table: TableName, id: string) {
    this.write(table, this.read(table).filter((r) => r.id !== id));
  }
  async uploadImage(file: Blob) {
    const small = await compressImage(file, 800, 0.78);
    return { url: await blobToDataUrl(small), storage_path: null };
  }
  async reset() {
    Object.keys(localStorage).filter((k) => k.startsWith('form:v1:')).forEach((k) => localStorage.removeItem(k));
  }
}

// ─── Live: Supabase (RLS enforces ownership server-side) ───────
const STRIP = ['is_sample'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const clean = (row: Record<string, unknown>) => {
  const out = { ...row };
  STRIP.forEach((k) => delete out[k]);
  // Sample catalogue ids aren't rows in retailer_products; don't send them as FKs.
  if (typeof out.product_id === 'string' && !UUID.test(out.product_id) && 'alert_price_drop' in out) out.product_id = null;
  return out;
};

export class SupabaseAdapter implements DataAdapter {
  mode = 'supabase' as const;
  constructor(private sb: SupabaseClient, public userId: string) {}

  async load(table: TableName) {
    const q = this.sb.from(table).select('*');
    const { data, error } = await (table === 'profiles' ? q.eq('id', this.userId) : q.order('created_at', { ascending: false }));
    if (error) throw error;
    let rows = (data ?? []) as Row[];
    if (table === 'wardrobe_item_images') {
      const paths = rows.map((r) => r.storage_path as string).filter(Boolean);
      if (paths.length) {
        const { data: signed } = await this.sb.storage.from('wardrobe').createSignedUrls(paths, 60 * 60 * 24 * 7);
        const map = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));
        rows = rows.map((r) => (r.storage_path && map.get(r.storage_path as string) ? { ...r, url: map.get(r.storage_path as string)! } : r));
      }
    }
    return rows;
  }
  async insert(table: TableName, row: Row) {
    const payload = clean({ ...row, ...(table === 'profiles' ? { id: this.userId } : { user_id: this.userId }) });
    if (!payload.id || String(payload.id).startsWith('tmp-')) delete payload.id;
    const { data, error } = await this.sb.from(table).insert(payload).select().single();
    if (error) throw error;
    return data as Row;
  }
  async update(table: TableName, id: string, patch: Record<string, unknown>) {
    const { data, error } = await this.sb.from(table).update(clean(patch)).eq('id', id).select().single();
    if (error) throw error;
    return data as Row;
  }
  async remove(table: TableName, id: string) {
    const { error } = await this.sb.from(table).delete().eq('id', id);
    if (error) throw error;
  }
  async uploadImage(file: Blob, folder: string) {
    const small = await compressImage(file);
    const path = `${this.userId}/${folder}/${uid()}.jpg`;
    const { error } = await this.sb.storage.from('wardrobe').upload(path, small, { contentType: 'image/jpeg', upsert: false });
    if (error) throw error;
    const { data } = await this.sb.storage.from('wardrobe').createSignedUrl(path, 60 * 60 * 24 * 7);
    return { url: data?.signedUrl ?? '', storage_path: path };
  }
}
