import type { Product } from '@/lib/types';

/**
 * A retailer integration. Implementations MUST use permitted access only:
 * official APIs, affiliate product feeds, or licensed catalogues. No scraping
 * behind authentication, no CAPTCHA bypass, no ignoring robots/terms.
 */
export interface RetailerAdapter {
  id: string;                       // adapter id, e.g. 'awin'
  label: string;
  requiredEnv: string[];            // env vars that must be set for this adapter to run
  retailers: string[];              // retailer ids it can serve
  isConfigured(): boolean;
  fetchProducts(retailerId: string, opts?: { since?: Date }): Promise<Product[]>;
}
