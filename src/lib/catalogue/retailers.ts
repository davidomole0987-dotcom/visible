import type { Retailer } from '@/lib/types';

// Retailer directory. integration_status is honest: nothing is marked "live"
// unless an adapter with credentials is actually configured (see
// src/lib/integrations/retailers). The UI never claims monitoring otherwise.
export const RETAILERS: Retailer[] = [
  { kind: 'retailer', id: 'cos', name: 'COS', url: 'https://www.cos.com/en-gb/men', price_tier: 'Premium high street', blurb: 'Architectural basics, considered knitwear and quiet tailoring.', integration: 'affiliate_awin', integration_status: 'awaiting_credentials' },
  { kind: 'retailer', id: 'arket', name: 'ARKET', url: 'https://www.arket.com/en-gb/men', price_tier: 'Premium high street', blurb: 'Nordic everyday essentials built to last.', integration: 'affiliate_awin', integration_status: 'awaiting_credentials' },
  { kind: 'retailer', id: 'uniqlo', name: 'UNIQLO', url: 'https://www.uniqlo.com/uk/en/men', price_tier: 'High street', blurb: 'Technical basics and collaborations at accessible prices.', integration: 'affiliate_awin', integration_status: 'awaiting_credentials' },
  { kind: 'retailer', id: 'zara', name: 'Zara', url: 'https://www.zara.com/uk/en/man-l534.html', price_tier: 'High street', blurb: 'Fast trend translation; strong on seasonal outerwear.', integration: 'none', integration_status: 'not_connected' },
  { kind: 'retailer', id: 'weekday', name: 'Weekday', url: 'https://www.weekday.com/en-gb/men', price_tier: 'High street', blurb: 'Denim-led Scandinavian streetwear.', integration: 'affiliate_awin', integration_status: 'awaiting_credentials' },
  { kind: 'retailer', id: 'mango', name: 'Mango', url: 'https://shop.mango.com/gb/en/h/men', price_tier: 'High street', blurb: 'Mediterranean smart-casual and Savile Row collaborations.', integration: 'affiliate_awin', integration_status: 'awaiting_credentials' },
  { kind: 'retailer', id: 'asos', name: 'ASOS', url: 'https://www.asos.com/men/', price_tier: 'Marketplace', blurb: 'Huge range across own-label and hundreds of brands.', integration: 'affiliate_awin', integration_status: 'awaiting_credentials' },
  { kind: 'retailer', id: 'end', name: 'END.', url: 'https://www.endclothing.com/gb', price_tier: 'Designer', blurb: 'Launches, collaborations and contemporary designer.', integration: 'affiliate_awin', integration_status: 'awaiting_credentials' },
  { kind: 'retailer', id: 'flannels', name: 'Flannels', url: 'https://www.flannels.com/men', price_tier: 'Designer', blurb: 'Designer labels with a UK-wide store network.', integration: 'affiliate_awin', integration_status: 'awaiting_credentials' },
  { kind: 'retailer', id: 'selfridges', name: 'Selfridges', url: 'https://www.selfridges.com/GB/en/cat/mens/', price_tier: 'Luxury', blurb: 'London department store with a deep designer edit.', integration: 'affiliate_rakuten', integration_status: 'awaiting_credentials' },
  { kind: 'retailer', id: 'mrporter', name: 'MR PORTER', url: 'https://www.mrporter.com/en-gb/mens', price_tier: 'Luxury', blurb: 'Luxury menswear with an editorial Journal.', integration: 'affiliate_rakuten', integration_status: 'awaiting_credentials' },
  { kind: 'retailer', id: 'reiss', name: 'Reiss', url: 'https://www.reiss.com/men', price_tier: 'Premium', blurb: 'Sharp British tailoring and occasionwear.', integration: 'affiliate_awin', integration_status: 'awaiting_credentials' },
  { kind: 'retailer', id: 'abercrombie', name: 'Abercrombie & Fitch', url: 'https://www.abercrombie.com/shop/uk/mens', price_tier: 'Mid-market', blurb: 'Relaxed American casualwear and denim.', integration: 'affiliate_rakuten', integration_status: 'awaiting_credentials' },
  { kind: 'retailer', id: 'ssense', name: 'SSENSE', url: 'https://www.ssense.com/en-gb/men', price_tier: 'Designer', blurb: 'Directional designer and emerging labels.', integration: 'feed', integration_status: 'not_connected' },
  // Brands — sold direct. Products sync from each brand's public storefront feed when available.
  { kind: 'brand', id: 'buckmason', name: 'Buck Mason', url: 'https://www.buckmason.com', shopify_domain: 'www.buckmason.com', price_tier: 'Premium basics', blurb: 'Californian American classics — heavyweight tees, denim, outerwear.', integration: 'feed', integration_status: 'awaiting_credentials' },
  { kind: 'brand', id: 'ald', name: 'Aimé Leon Dore', url: 'https://www.aimeleondore.com', shopify_domain: 'www.aimeleondore.com', price_tier: 'Designer', blurb: 'Queens-born prep and sportswear with a cult following.', integration: 'feed', integration_status: 'awaiting_credentials' },
  { kind: 'brand', id: 'vivet', name: 'VIVET', url: 'https://vivetofficial.com', shopify_domain: 'vivetofficial.com', price_tier: 'Designer streetwear', blurb: 'Kai Cenat’s label — knitwear, distressed leather and tall boots.', integration: 'feed', integration_status: 'awaiting_credentials' },
  { kind: 'brand', id: 'represent', name: 'Represent', url: 'https://representclo.com', shopify_domain: 'representclo.com', price_tier: 'Premium streetwear', blurb: 'Manchester-made streetwear and the Owners’ Club essentials.', integration: 'feed', integration_status: 'awaiting_credentials' },
];

export const retailerById = (id: string) => RETAILERS.find((r) => r.id === id);
