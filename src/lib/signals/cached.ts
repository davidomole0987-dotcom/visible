import 'server-only';
import { unstable_cache } from 'next/cache';
import { getSignals } from './index';

/** Signals are rebuilt at most every 30 minutes and shared by every page and API route. */
export const getSignalsCached = unstable_cache(getSignals, ['dvyze-signals-v2'], { revalidate: 1800 });
