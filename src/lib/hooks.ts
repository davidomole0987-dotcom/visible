'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Product, TrendStory, Feedback } from '@/lib/types';
import { DEFAULT_WEIGHTS } from '@/lib/types';
import { useBudget, useData, useProfile, useStyle } from '@/lib/data/store';
import { SAMPLE_PRODUCTS } from '@/lib/catalogue/sample-products';
import { TREND_STORIES } from '@/lib/catalogue/trend-stories';
import { scoreProducts } from '@/lib/engine/recommend';
import { fetchWeather, type Weather } from '@/lib/integrations/weather';

// ─── Catalogue ──────────────────────────────────────────────────
type ProductState = { products: Product[]; live: boolean; sources?: Record<string, { status: string; count: number }>; refreshed_at?: string };
let productCache: ProductState | null = null;
export function useProducts() {
  const [state, setState] = useState<ProductState>(productCache ?? { products: SAMPLE_PRODUCTS, live: false });
  useEffect(() => {
    if (productCache) return;
    fetch('/api/products').then((r) => (r.ok ? r.json() : null)).then((j) => {
      if (j?.products) { productCache = { products: j.products, live: j.live, sources: j.sources, refreshed_at: j.refreshed_at }; setState(productCache); }
    }).catch(() => {});
  }, []);
  return state;
}

let storyCache: { stories: TrendStory[]; live: boolean; fetched_at?: string } | null = null;
export function useStories() {
  const [state, setState] = useState(storyCache ?? { stories: TREND_STORIES, live: false });
  const [loading, setLoading] = useState(!storyCache);
  useEffect(() => {
    if (storyCache) return;
    fetch('/api/news').then((r) => (r.ok ? r.json() : null)).then((j) => {
      if (j?.stories) { storyCache = { stories: j.stories, live: j.live, fetched_at: j.fetched_at }; setState(storyCache); }
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);
  return { ...state, loading };
}

export interface SignalsPayload {
  heat: { label: string; lane: string; score: number; status: 'Heating up' | 'Hot' | 'Steady' | 'Cooling'; evidence: string[]; tiktokGrowth: number | null; wornBy: string[]; top?: { url: string; views: number; author: string } }[];
  figures: { id: string; figure: { name: string; lane: string; why?: string }; platform: string; url: string; image: string; posted_at: string | null; likes: number; views: number | null; look: string; terms: string[] }[];
  viral: { id: string; url: string; cover: string; author: string; followers: number | null; caption: string; plays: number; likes: number; comments: number; shares: number; posted_at: string; hours: number; talked_about: boolean; look: string; terms: string[] }[];
  status: { tiktok: string; figures: string; viral?: string; claude: boolean; tiktok_measured_at: string | null; feeds: { name: string; lane: string; ok: boolean; items: number }[] };
  updated_at: string;
}
let signalCache: SignalsPayload | null = null;
/** Heat board, style-figure looks and feed health from /api/signals. */
export function useSignals() {
  const [data, setData] = useState<SignalsPayload | null>(signalCache);
  const [loading, setLoading] = useState(!signalCache);
  useEffect(() => {
    if (signalCache) return;
    fetch('/api/signals').then((r) => (r.ok ? r.json() : null)).then((j) => { if (j?.heat) { signalCache = j; setData(j); } }).catch(() => {}).finally(() => setLoading(false));
  }, []);
  return { data, loading };
}

// ─── Budget ────────────────────────────────────────────────────
export function useSpend() {
  const { data } = useData();
  const budget = useBudget();
  return useMemo(() => {
    const now = new Date();
    const ym = now.toISOString().slice(0, 7);
    const y = String(now.getFullYear());
    const real = data.transactions.filter((t) => !t.planned);
    const month = real.filter((t) => t.date.startsWith(ym)).reduce((s, t) => s + Number(t.amount), 0);
    const year = real.filter((t) => t.date.startsWith(y)).reduce((s, t) => s + Number(t.amount), 0);
    const planned = data.transactions.filter((t) => t.planned).reduce((s, t) => s + Number(t.amount), 0);
    const limit = Number(budget.monthly_limit) || 0;
    return { month, year, planned, limit, remaining: Math.max(0, limit - month), annualLimit: budget.annual_limit ?? limit * 12, pct: limit ? month / limit : 0 };
  }, [data.transactions, budget]);
}

// ─── Recommendations ───────────────────────────────────────────
export function useRecommendations() {
  const { data, add, remove } = useData();
  const style = useStyle();
  const profile = useProfile();
  const { products, live, sources, refreshed_at } = useProducts();
  const { remaining } = useSpend();
  const scored = useMemo(() => scoreProducts({
    style, wardrobe: data.wardrobe_items, favouriteBrands: data.user_favourite_brands.map((b) => b.brand), remainingBudget: remaining,
    feedback: data.recommendation_feedback, weights: profile.recommendation_weights ?? DEFAULT_WEIGHTS, products,
  }), [style, data.wardrobe_items, data.user_favourite_brands, remaining, data.recommendation_feedback, profile.recommendation_weights, products]);

  const feedbackFor = useCallback((id: string) => data.recommendation_feedback.filter((f) => f.product_id === id).map((f) => f.action), [data.recommendation_feedback]);
  const react = useCallback(async (product: Product, action: Feedback['action']) => {
    const existing = data.recommendation_feedback.find((f) => f.product_id === product.id && f.action === action);
    if (existing) { await remove('recommendation_feedback', existing.id); return false; }
    await add('recommendation_feedback', { product_id: product.id, action });
    if (action === 'save' && !data.wishlist_items.some((w) => w.product_id === product.id)) {
      await add('wishlist_items', {
        product_id: product.id, name: product.name, brand: product.brand, retailer: product.retailer_id, current_price: product.sale_price ?? product.price,
        target_price: null, image_url: product.image_url, product_url: product.product_url, priority: 'medium', category: product.category,
        size_preference: null, alert_price_drop: true, alert_back_in_stock: true, is_sample: product.is_sample,
      });
    }
    return true;
  }, [data.recommendation_feedback, data.wishlist_items, add, remove]);
  return { scored, live, sources, refreshed_at, react, feedbackFor };
}

// ─── Weather ───────────────────────────────────────────────────
export function useWeather() {
  const profile = useProfile();
  const { upsertSingleton } = useData();
  const [weather, setWeather] = useState<Weather | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'error' | 'needs-location'>('idle');

  const load = useCallback(async (lat: number, lon: number, place: string) => {
    setStatus('loading');
    try { setWeather(await fetchWeather(lat, lon, place)); setStatus('ok'); }
    catch { setStatus('error'); }
  }, []);

  useEffect(() => {
    if (profile.latitude != null && profile.longitude != null) load(profile.latitude, profile.longitude, profile.city ?? 'Your location');
    else setStatus('needs-location');
  }, [profile.latitude, profile.longitude, profile.city, load]);

  const setPlace = useCallback(async (lat: number, lon: number, city: string) => {
    await upsertSingleton('profiles', { latitude: lat, longitude: lon, city });
    load(lat, lon, city);
  }, [upsertSingleton, load]);

  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) { setStatus('needs-location'); return; }
    setStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (p) => setPlace(p.coords.latitude, p.coords.longitude, 'Current location'),
      () => setStatus('needs-location'),
      { timeout: 8000, maximumAge: 30 * 60 * 1000 },
    );
  }, [setPlace]);

  return { weather, status, locate, setPlace };
}

// ─── Membership gate ───────────────────────────────────────────
export function useStylistAllowance(limit: number) {
  const { isMember } = useData();
  const key = `form:v1:stylist:${new Date().toISOString().slice(0, 10)}`;
  const [used, setUsed] = useState(0);
  useEffect(() => { try { setUsed(Number(localStorage.getItem(key) ?? 0)); } catch {} }, [key]);
  const consume = () => { const n = used + 1; setUsed(n); try { localStorage.setItem(key, String(n)); } catch {} };
  return { isMember, used, left: isMember ? Infinity : Math.max(0, limit - used), consume };
}
