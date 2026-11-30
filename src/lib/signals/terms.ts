import type { Lane } from './sources';
import type { Category } from '@/lib/types';

// The pieces and looks DVYZE tracks. Each one is counted across the news feeds
// and, when TikTok is connected, searched on TikTok every day. Edit freely.
export interface WatchTerm {
  label: string;
  /** What we search TikTok for. */
  tiktok: string;
  match: RegExp;
  lane: Lane;
  categories: Category[];
}

const t = (label: string, tiktok: string, match: RegExp, lane: Lane, categories: Category[] = []): WatchTerm => ({ label, tiktok, match, lane, categories });

export const WATCH_TERMS: WatchTerm[] = [
  // Streetwear
  t('Baggy jeans', 'baggy jeans men', /\bbaggy (jeans|denim)\b/i, 'Streetwear', ['Jeans']),
  t('Flared denim', 'flared jeans men', /\bflare(d|s)?\b.*\b(jeans|denim)\b|\bbootcut\b/i, 'Streetwear', ['Jeans']),
  t('Japanese selvedge', 'selvedge denim', /\bselvedge\b|\bjapanese denim\b/i, 'Streetwear', ['Jeans']),
  t('Puffer jackets', 'puffer jacket men', /\bpuffer\b|\bdown jacket\b/i, 'Streetwear', ['Jackets', 'Coats']),
  t('Track jackets', 'track jacket outfit', /\btrack ?(jacket|suit|top)\b/i, 'Streetwear', ['Jackets']),
  t('Retro runners', 'retro sneakers', /\b(runner|running shoe|samba|gazelle|onitsuka|tokyo 66|asics)\b/i, 'Streetwear', ['Trainers']),
  t('Workwear', 'workwear outfit men', /\bworkwear\b|\bchore (coat|jacket)\b|\bcarhartt\b/i, 'Streetwear', ['Jackets']),

  // Smart casual and classic
  t('Henleys', 'henley outfit men', /\bhenley/i, 'Smart casual', ['T-shirts', 'Knitwear']),
  t('Peacoats', 'peacoat men', /\bpea ?coat/i, 'Smart casual', ['Coats']),
  t('Funnel necks', 'funnel neck', /\bfunnel[- ]neck/i, 'Smart casual', ['Knitwear']),
  t('Quarter zips', 'quarter zip outfit', /\b(quarter|half)[- ]zip/i, 'Smart casual', ['Knitwear']),
  t('Suede jackets', 'suede jacket men', /\bsuede (jacket|bomber|trucker|overshirt)\b/i, 'Smart casual', ['Jackets']),
  t('Loafers', 'loafers outfit men', /\bloafer/i, 'Smart casual', ['Shoes & boots']),
  t('Barn jackets', 'barn jacket', /\bbarn jacket\b|\bfield jacket\b|\bwax(ed)? jacket\b|\bbarbour\b/i, 'Smart casual', ['Jackets']),
  t('Pleated trousers', 'pleated trousers men', /\bpleat(ed)? (trouser|pant|chino)/i, 'Smart casual', ['Trousers']),
  t('Overcoats', 'overcoat men', /\b(overcoat|topcoat|top coat|chesterfield)\b/i, 'Smart casual', ['Coats']),
  t('Rugby shirts', 'rugby shirt outfit', /\brugby shirt\b/i, 'Smart casual', ['Shirts']),
  t('Chocolate brown', 'brown outfit men', /\b(chocolate|espresso|tobacco) (brown|suede|leather)?\b|\bbrown is\b/i, 'Smart casual'),

  // High fashion
  t('Shirtless suiting', 'suit no shirt', /\b(shirtless|no shirt) (suit|tailoring)/i, 'High fashion', ['Suits & formalwear']),
  t('Leather coats', 'leather coat men', /\bleather (coat|trench|blazer)\b/i, 'High fashion', ['Coats']),
  t('Ballet flats for men', 'ballet flats men', /\bballet (flat|shoe)/i, 'High fashion', ['Shoes & boots']),
  t('Bombers', 'bomber jacket men', /\bbomber/i, 'High fashion', ['Jackets']),
];

export const KINDS = ['Drop', 'Industry', 'Runway', 'Collaboration', 'Spotted', 'Trend', 'Guide'] as const;
export type Kind = (typeof KINDS)[number];

const KIND_RULES: [Kind, RegExp][] = [
  ['Industry', /\b(creative director|appoint|names? .* (ceo|designer|director)|steps down|exits|departs|joins|acquir|stake in|ipo|layoffs?|successor)\b/i],
  ['Collaboration', /\b(collab|collaboration|teams up|partners? with|capsule)\b|\s x \s/i],
  ['Runway', /\b(runway|fashion week|ss\d{2}|aw\d{2}|fw\d{2}|spring\/summer|autumn\/winter|show review|collection review|pitti)\b/i],
  ['Drop', /\b(drop(s|ped)?|release(s|d)?|launch(es|ed)?|restock|every item from|first look|available now|out now)\b/i],
  ['Guide', /\b(how to|guide|best .* to buy|what to wear|sales?|gift guide|black friday)\b/i],
  ['Spotted', /\b(wears|wore|spotted|fit check|best[- ]dressed|red carpet|street style)\b/i],
];
export function classifyKind(text: string): Kind {
  return KIND_RULES.find(([, re]) => re.test(text))?.[0] ?? 'Trend';
}

// For general publications we only keep fashion and menswear stories.
const FASHION = /\b(fashion|menswear|men'?s|style|collection|runway|designer|tailor|suit|jacket|coat|denim|jeans|sneaker|trainer|shoe|boot|loafer|knit|shirt|trouser|brand|creative director|label|capsule|collab|drop|wardrobe|outfit|wear)\b/i;
const NOT_FOR_US = /\b(lingerie|bridal|makeup|beauty|skincare|nail|women'?s (?!and men)|handbag|dress(es)? for women|pregnan|recipe|horoscope)\b/i;
export function isRelevant(text: string, strict: boolean): boolean {
  if (NOT_FOR_US.test(text) && !/\b(creative director|appoint)\b/i.test(text)) return false;
  return strict ? FASHION.test(text) : true;
}

export function matchTerms(text: string): WatchTerm[] {
  return WATCH_TERMS.filter((w) => w.match.test(text));
}
