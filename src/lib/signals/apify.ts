import 'server-only';
import { WATCH_TERMS } from './terms';
import { STYLE_FIGURES } from './figures';

// TikTok and Instagram data comes through Apify (apify.com), a paid scraping
// service. DVYZE never touches TikTok or Instagram directly. The daily cron sets
// up three Apify "tasks" in your account and starts them; pages then read the
// latest finished results. Set APIFY_TOKEN in Vercel to switch this on.

const API = 'https://api.apify.com/v2';
const token = () => process.env.APIFY_TOKEN ?? '';
export const apifyConfigured = () => Boolean(token());

/** Videos pulled per TikTok search term per day. 22 terms x 20 = ~440 results a day. */
const TIKTOK_PER_TERM = Number(process.env.APIFY_TIKTOK_PER_TERM ?? 20);

/** What we search TikTok for to find the fits blowing up this week. Edit freely. */
export const VIRAL_QUERIES = ['mens fit check', 'mens outfit', 'menswear', 'streetwear outfit men', 'old money outfit men', 'mens fashion trend', 'smart casual men', 'mens style'];
const VIRAL_PER_QUERY = Number(process.env.APIFY_VIRAL_PER_QUERY ?? 25);

export const TASKS = {
  tiktokViral: {
    name: 'dvyze-tiktok-viral', actId: 'clockworks~tiktok-scraper',
    input: () => ({ searchQueries: VIRAL_QUERIES, resultsPerPage: VIRAL_PER_QUERY, videoSearchDateFilter: 'PAST_WEEK', shouldDownloadVideos: false, shouldDownloadCovers: false }),
    enabled: () => true,
  },
  tiktokTerms: {
    name: 'dvyze-tiktok-terms', actId: 'clockworks~tiktok-scraper',
    input: () => ({ searchQueries: WATCH_TERMS.map((w) => w.tiktok), resultsPerPage: TIKTOK_PER_TERM, videoSearchDateFilter: 'PAST_WEEK', shouldDownloadVideos: false, shouldDownloadCovers: false }),
    enabled: () => true,
  },
  figuresInstagram: {
    name: 'dvyze-figures-instagram', actId: 'apify~instagram-scraper',
    input: () => ({ directUrls: STYLE_FIGURES.filter((f) => f.instagram).map((f) => `https://www.instagram.com/${f.instagram}/`), resultsType: 'posts', resultsLimit: 3, onlyPostsNewerThan: '4 days' }),
    enabled: () => STYLE_FIGURES.some((f) => f.instagram),
  },
  figuresTiktok: {
    name: 'dvyze-figures-tiktok', actId: 'clockworks~tiktok-scraper',
    input: () => ({ profiles: STYLE_FIGURES.filter((f) => f.tiktok).map((f) => f.tiktok), resultsPerPage: 3, profileSorting: 'latest', excludePinnedPosts: true, shouldDownloadVideos: false, shouldDownloadCovers: false }),
    enabled: () => STYLE_FIGURES.some((f) => f.tiktok),
  },
} as const;
export type TaskKey = keyof typeof TASKS;

async function api<T>(path: string, init?: RequestInit & { next?: { revalidate: number } }): Promise<T> {
  const sep = path.includes('?') ? '&' : '?';
  const r = await fetch(`${API}${path}${sep}token=${encodeURIComponent(token())}`, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`Apify ${r.status}: ${(await r.text()).slice(0, 160)}`);
  return r.json() as Promise<T>;
}

async function findTasks(): Promise<Record<string, string>> {
  const j = await api<{ data: { items: { id: string; name: string }[] } }>('/actor-tasks?limit=1000', { cache: 'no-store' });
  return Object.fromEntries(j.data.items.map((t) => [t.name, t.id]));
}

/** Creates or updates the tasks (inputs follow the watch terms and style figures in code) and starts today's runs. */
export async function startDailyRuns(): Promise<Record<string, string>> {
  if (!apifyConfigured()) throw new Error('APIFY_TOKEN not set');
  const existing = await findTasks();
  const out: Record<string, string> = {};
  for (const [key, t] of Object.entries(TASKS)) {
    if (!t.enabled()) { out[key] = 'skipped (no style figures yet)'; continue; }
    let id = existing[t.name];
    if (!id) {
      const c = await api<{ data: { id: string } }>('/actor-tasks', { method: 'POST', body: JSON.stringify({ actId: t.actId, name: t.name, input: t.input(), options: { memoryMbytes: 1024 } }), cache: 'no-store' });
      id = c.data.id;
    } else {
      await api(`/actor-tasks/${id}/input`, { method: 'PUT', body: JSON.stringify(t.input()), cache: 'no-store' });
    }
    await api(`/actor-tasks/${id}/runs`, { method: 'POST', body: '{}', cache: 'no-store' });
    out[key] = 'started';
  }
  return out;
}

interface Run { id: string; startedAt: string; defaultDatasetId: string }

/** Finished runs for a task, newest first, plus a reader for their results. */
export async function finishedRuns(key: TaskKey, limit = 10): Promise<{ runs: Run[]; items: <T>(run: Run) => Promise<T[]> }> {
  const empty = { runs: [] as Run[], items: async <T,>() => [] as T[] };
  if (!apifyConfigured()) return empty;
  const tasks = await findTasksCached();
  const id = tasks[TASKS[key].name];
  if (!id) return empty;
  const j = await api<{ data: { items: Run[] } }>(`/actor-tasks/${id}/runs?status=SUCCEEDED&desc=1&limit=${limit}`, { next: { revalidate: 1800 } });
  return {
    runs: j.data.items,
    items: async <T,>(run: Run) => (await api<T[]>(`/datasets/${run.defaultDatasetId}/items?clean=1&format=json`, { next: { revalidate: 86400 } })),
  };
}

let taskCache: { at: number; tasks: Record<string, string> } | null = null;
async function findTasksCached() {
  if (taskCache && Date.now() - taskCache.at < 30 * 60 * 1000) return taskCache.tasks;
  const j = await api<{ data: { items: { id: string; name: string }[] } }>('/actor-tasks?limit=1000', { next: { revalidate: 1800 } });
  taskCache = { at: Date.now(), tasks: Object.fromEntries(j.data.items.map((t) => [t.name, t.id])) };
  return taskCache.tasks;
}
