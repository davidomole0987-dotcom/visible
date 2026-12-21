'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Tables, TableName } from '@/lib/types';
import { DEFAULT_WEIGHTS } from '@/lib/types';
import { LocalAdapter, SupabaseAdapter, uid, type DataAdapter } from './adapters';
import { getSupabase } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/config';

type State = { [K in TableName]: Tables[K][] };
const TABLES: TableName[] = [
  'profiles', 'style_preferences', 'user_favourite_brands', 'wardrobe_items', 'wardrobe_item_images',
  'outfit_combinations', 'occasions', 'outfit_calendar', 'budgets', 'transactions', 'wishlist_items',
  'recommendation_feedback', 'notifications', 'grooming_items', 'subscriptions',
];
const empty = () => Object.fromEntries(TABLES.map((t) => [t, []])) as unknown as State;

interface Toast { id: string; text: string; tone: 'ok' | 'error' }

interface Ctx {
  ready: boolean;
  mode: 'demo' | 'supabase';
  authRequired: boolean;
  error: string | null;
  data: State;
  adapter: DataAdapter | null;
  add<K extends TableName>(t: K, row: Partial<Tables[K]>): Promise<Tables[K] | null>;
  update<K extends TableName>(t: K, id: string, patch: Partial<Tables[K]>): Promise<void>;
  remove<K extends TableName>(t: K, id: string): Promise<void>;
  upsertSingleton<K extends 'style_preferences' | 'budgets' | 'profiles'>(t: K, patch: Partial<Tables[K]>): Promise<void>;
  upload(file: Blob, folder: string): Promise<{ url: string; storage_path: string | null } | null>;
  toast(text: string, tone?: Toast['tone']): void;
  toasts: Toast[];
  reload(): Promise<void>;
  resetDemo(): Promise<void>;
  isMember: boolean;
  setDemoMembership(on: boolean): void;
  signOut(): Promise<void>;
}

const DataCtx = createContext<Ctx | null>(null);

const DEFAULT_SINGLETONS = {
  budgets: { monthly_limit: 200, annual_limit: null, savings_goal_name: null, savings_goal_amount: null, savings_goal_saved: 0 },
  style_preferences: {
    aesthetics: [], favourite_colours: [], disliked_colours: [], preferred_fits: [], favourite_retailers: [], sizes: {},
    height_cm: null, lifestyle: null, typical_occasions: [], monthly_budget: null, price_min: null, price_max: null,
    inspiration: null, inspiration_images: [], learned_signals: {},
  },
  profiles: { display_name: null, city: null, latitude: null, longitude: null, currency: 'GBP', onboarded: false, recommendation_weights: DEFAULT_WEIGHTS },
};

export function DataProvider({ children }: { children: ReactNode }) {
  const [adapter, setAdapter] = useState<DataAdapter | null>(null);
  const [data, setData] = useState<State>(empty);
  const [ready, setReady] = useState(false);
  const [authRequired, setAuthRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [demoMember, setDemoMember] = useState(false);
  const dataRef = useRef(data);
  dataRef.current = data;

  const toast = useCallback((text: string, tone: Toast['tone'] = 'ok') => {
    const id = uid();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  const loadAll = useCallback(async (a: DataAdapter) => {
    try {
      const results = await Promise.all(TABLES.map((t) => a.load(t).catch(() => [])));
      setData(Object.fromEntries(TABLES.map((t, i) => [t, results[i]])) as unknown as State);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load your data');
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    try { setDemoMember(localStorage.getItem('form:v1:__member') === '1'); } catch {}
    const sb = getSupabase();
    if (!isSupabaseConfigured || !sb) {
      const a = new LocalAdapter();
      setAdapter(a);
      loadAll(a);
      return;
    }
    let cancelled = false;
    const boot = async () => {
      const { data: s } = await sb.auth.getSession();
      if (cancelled) return;
      if (!s.session) { setAuthRequired(true); setReady(true); return; }
      const a = new SupabaseAdapter(sb, s.session.user.id);
      setAdapter(a);
      setAuthRequired(false);
      loadAll(a);
    };
    boot();
    const { data: sub } = sb.auth.onAuthStateChange(() => boot());
    return () => { cancelled = true; sub.subscription.unsubscribe(); };
  }, [loadAll]);

  const add: Ctx['add'] = useCallback(async (t, row) => {
    if (!adapter) return null;
    const optimistic = { ...row, id: (row as { id?: string }).id ?? uid() } as Tables[typeof t];
    setData((d) => ({ ...d, [t]: [optimistic, ...d[t]] }));
    try {
      const saved = (await adapter.insert(t, optimistic as never)) as unknown as Tables[typeof t];
      setData((d) => ({ ...d, [t]: d[t].map((r) => (r.id === optimistic.id ? saved : r)) }));
      return saved;
    } catch (e) {
      setData((d) => ({ ...d, [t]: d[t].filter((r) => r.id !== optimistic.id) }));
      toast(e instanceof Error ? e.message : 'Could not save', 'error');
      return null;
    }
  }, [adapter, toast]);

  const update: Ctx['update'] = useCallback(async (t, id, patch) => {
    if (!adapter) return;
    const before = dataRef.current[t];
    setData((d) => ({ ...d, [t]: d[t].map((r) => (r.id === id ? { ...r, ...patch } : r)) }));
    try {
      await adapter.update(t, id, patch as Record<string, unknown>);
    } catch (e) {
      setData((d) => ({ ...d, [t]: before }));
      toast(e instanceof Error ? e.message : 'Could not update', 'error');
    }
  }, [adapter, toast]);

  const remove: Ctx['remove'] = useCallback(async (t, id) => {
    if (!adapter) return;
    const before = dataRef.current[t];
    setData((d) => ({ ...d, [t]: d[t].filter((r) => r.id !== id) }));
    try {
      await adapter.remove(t, id);
    } catch (e) {
      setData((d) => ({ ...d, [t]: before }));
      toast(e instanceof Error ? e.message : 'Could not delete', 'error');
    }
  }, [adapter, toast]);

  const upsertSingleton: Ctx['upsertSingleton'] = useCallback(async (t, patch) => {
    const existing = dataRef.current[t][0];
    if (existing) await update(t, existing.id, patch);
    else await add(t, { ...DEFAULT_SINGLETONS[t], ...patch } as never);
  }, [add, update]);

  const upload: Ctx['upload'] = useCallback(async (file, folder) => {
    if (!adapter) return null;
    try { return await adapter.uploadImage(file, folder); }
    catch (e) { toast(e instanceof Error ? e.message : 'Upload failed', 'error'); return null; }
  }, [adapter, toast]);

  const sub = data.subscriptions[0];
  const liveMember = !!sub && (sub.status === 'active' || sub.status === 'past_due' || (sub.status === 'trialing' && (!sub.current_period_end || Date.parse(sub.current_period_end) > Date.now())));
  const isMember = adapter?.mode === 'demo' ? demoMember : liveMember;

  const value = useMemo<Ctx>(() => ({
    ready, mode: adapter?.mode ?? (isSupabaseConfigured ? 'supabase' : 'demo'), authRequired, error, data, adapter,
    add, update, remove, upsertSingleton, upload, toast, toasts,
    reload: async () => { if (adapter) await loadAll(adapter); },
    resetDemo: async () => { if (adapter?.reset) { await adapter.reset(); await loadAll(adapter); toast('Demo data restored'); } },
    isMember,
    setDemoMembership: (on) => { try { localStorage.setItem('form:v1:__member', on ? '1' : '0'); } catch {} setDemoMember(on); },
    signOut: async () => { await getSupabase()?.auth.signOut(); },
  }), [ready, adapter, authRequired, error, data, add, update, remove, upsertSingleton, upload, toast, toasts, loadAll, isMember]);

  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>;
}

export function useData() {
  const c = useContext(DataCtx);
  if (!c) throw new Error('useData must be used inside DataProvider');
  return c;
}

// Convenience selectors
export function useProfile() {
  const { data } = useData();
  return data.profiles[0] ?? ({ ...DEFAULT_SINGLETONS.profiles, id: '' } as Tables['profiles']);
}
export function useStyle() {
  const { data } = useData();
  return data.style_preferences[0] ?? ({ ...DEFAULT_SINGLETONS.style_preferences, id: '' } as Tables['style_preferences']);
}
export function useBudget() {
  const { data } = useData();
  return data.budgets[0] ?? ({ ...DEFAULT_SINGLETONS.budgets, id: '' } as Tables['budgets']);
}
export function useItemImages() {
  const { data } = useData();
  return useMemo(() => {
    const map: Record<string, string[]> = {};
    [...data.wardrobe_item_images].sort((a, b) => a.position - b.position).forEach((i) => (map[i.item_id] ??= []).push(i.url));
    return map;
  }, [data.wardrobe_item_images]);
}
