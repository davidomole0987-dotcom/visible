// Where DVYZE reads fashion news from. A blend, on purpose: streetwear,
// smart casual / classic menswear, and high fashion + industry moves.
//
// `checked` = we confirmed the address returns a working feed (Nov 2026).
// Unchecked feeds are still tried; any that fail are skipped and reported on
// /api/integrations, so a dead feed never breaks the page.

export type Lane = 'Streetwear' | 'Smart casual' | 'High fashion';

export interface FeedSource {
  id: string;
  name: string;
  url: string;
  lane: Lane;
  /** General-interest publications: keep only fashion and menswear items. */
  filter?: boolean;
  checked: boolean;
}

export const FEEDS: FeedSource[] = [
  // Streetwear, drops and sneakers
  { id: 'hypebeast', name: 'Hypebeast', url: 'https://hypebeast.com/fashion/feed', lane: 'Streetwear', checked: true },
  { id: 'highsnobiety', name: 'Highsnobiety', url: 'https://www.highsnobiety.com/feed/', lane: 'Streetwear', checked: false },
  { id: 'sneakernews', name: 'Sneaker News', url: 'https://sneakernews.com/feed/', lane: 'Streetwear', checked: false },
  { id: 'hypebeast-footwear', name: 'Hypebeast Footwear', url: 'https://hypebeast.com/footwear/feed', lane: 'Streetwear', checked: false },
  { id: 'sneakerfreaker', name: 'Sneaker Freaker', url: 'https://www.sneakerfreaker.com/feed', lane: 'Streetwear', checked: false },

  // Smart casual and classic menswear
  { id: 'permanentstyle', name: 'Permanent Style', url: 'https://www.permanentstyle.com/feed', lane: 'Smart casual', checked: true },
  { id: 'putthison', name: 'Put This On', url: 'https://putthison.com/feed/', lane: 'Smart casual', checked: true },
  { id: 'dieworkwear', name: 'Die, Workwear!', url: 'https://dieworkwear.com/feed/', lane: 'Smart casual', checked: true },
  { id: 'fashionbeans', name: 'FashionBeans', url: 'https://www.fashionbeans.com/feed/', lane: 'Smart casual', checked: true },
  { id: 'ivystyle', name: 'Ivy Style', url: 'https://www.ivy-style.com/feed', lane: 'Smart casual', checked: true },
  { id: 'gq', name: 'GQ', url: 'https://www.gq.com/feed/style/rss', lane: 'Smart casual', checked: false },
  { id: 'esquire-uk', name: 'Esquire UK', url: 'https://www.esquire.com/uk/rss/style.xml/', lane: 'Smart casual', checked: false },

  // High fashion, runway and industry moves
  { id: 'bof', name: 'The Business of Fashion', url: 'https://www.businessoffashion.com/arc/outboundfeeds/rss/', lane: 'High fashion', filter: true, checked: false },
  { id: 'wwd-mens', name: 'WWD Menswear', url: 'https://wwd.com/menswear-news/feed/', lane: 'High fashion', checked: false },
  { id: 'vogue', name: 'Vogue', url: 'https://www.vogue.com/feed/rss', lane: 'High fashion', filter: true, checked: false },
  { id: 'dazed', name: 'Dazed', url: 'https://www.dazeddigital.com/rss', lane: 'High fashion', filter: true, checked: true },
  { id: 'i-d', name: 'i-D', url: 'https://i-d.co/feed/', lane: 'High fashion', filter: true, checked: true },
  { id: 'theface', name: 'The Face', url: 'https://theface.com/feed', lane: 'High fashion', filter: true, checked: false },
];
