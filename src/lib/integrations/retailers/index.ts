import 'server-only';
import type { RetailerAdapter } from './types';
import { awinAdapter, AWIN_ADVERTISERS } from './awin';
import { rakutenAdapter } from './rakuten';

export const ADAPTERS: RetailerAdapter[] = [awinAdapter, rakutenAdapter];

export function adapterFor(retailerId: string) {
  return ADAPTERS.find((a) => a.retailers.includes(retailerId));
}

/** Honest status per retailer: 'live' only if an adapter is configured AND mapped. */
export function integrationStatus(): Record<string, 'live' | 'awaiting_credentials' | 'not_connected'> {
  const out: Record<string, 'live' | 'awaiting_credentials' | 'not_connected'> = {};
  for (const a of ADAPTERS)
    for (const r of a.retailers) {
      const mapped = a.id === 'awin' ? Boolean(AWIN_ADVERTISERS[r]) : false; // rakuten needs field mapping before it can go live
      out[r] = a.isConfigured() && mapped ? 'live' : 'awaiting_credentials';
    }
  return out;
}
