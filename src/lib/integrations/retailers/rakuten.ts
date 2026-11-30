import 'server-only';
import type { RetailerAdapter } from './types';

// Rakuten Advertising product search API - for MR PORTER, Selfridges,
// Abercrombie & Fitch where they run programmes on Rakuten. Requires an
// approved publisher account. Implementation follows awin.ts once approved.
export const rakutenAdapter: RetailerAdapter = {
  id: 'rakuten',
  label: 'Rakuten Advertising',
  requiredEnv: ['RAKUTEN_API_TOKEN'],
  retailers: ['mrporter', 'selfridges', 'abercrombie'],
  isConfigured: () => Boolean(process.env.RAKUTEN_API_TOKEN),
  async fetchProducts() {
    if (!this.isConfigured()) return [];
    throw new Error('Rakuten adapter: map advertiser ids and response fields after programme approval.');
  },
};
