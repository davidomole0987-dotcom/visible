import type { TrendStory } from '@/lib/types';
import { img } from '@/lib/images';

// ── RESEARCHED SNAPSHOT — compiled 27 Nov 2026 ───────────────────
// Real stories from the linked publications, summarised in FORM's own words.
// Dates are the publication dates shown by the source; null where the source
// does not state one (we never guess). Images are licensed Unsplash mood
// photography, NOT photographs of the events — the UI labels them
// "Illustrative image". With NEWSAPI_KEY or GNEWS_API_KEY set, /api/news
// replaces this snapshot with a live feed (see src/lib/integrations/news.ts).
// Trend stages are FORM editorial judgements (signal_type 'qualitative'),
// not measured popularity statistics.

export const SNAPSHOT_COMPILED = '2026-11-27';

export const TREND_STORIES: TrendStory[] = [
  {
    id: 't1',
    headline: 'Alex Mill and J.Press bring back the shaggy Shetland',
    summary: 'The two labels have reunited for another run of brushed "shaggy dog" Shetland jumpers, the preppy staple given a softer, more relaxed treatment for winter.',
    why_it_matters: 'Texture-led knitwear is doing the work that logos used to. A brushed crew in a muted tone layers over an Oxford shirt and earns its place across most of the week.',
    image: img.knit, image_credit: 'Unsplash — illustrative image',
    source_name: 'InsideHook', source_url: 'https://www.insidehook.com/?p=1064436', published_at: '2026-11-16',
    trend: 'Ivy & prep revival', trend_stage: 'established', signal_type: 'qualitative', kind: 'Collaboration', related_categories: ['Knitwear', 'Shirts'],
  },
  {
    id: 't2',
    headline: 'Chocolate, taupe and ecru: autumn runs on a low-contrast palette',
    summary: 'H&M’s autumn guide centres the season on four ideas — soft unstructured tailoring worn as a set, retro nylon-and-jersey sportswear, washed leather over loose denim, and heavier knits in browns, taupe, ecru, charcoal and navy.',
    why_it_matters: 'Brown has quietly replaced black as the neutral of the season. If your wardrobe is mostly navy and black, one brown layer refreshes everything without a rebuild.',
    image: img.brownCoat2, image_credit: 'Unsplash — illustrative image',
    source_name: 'H&M Editorial', source_url: 'https://www2.hm.com/en_us/editorial/inspiration/men-autumn-trends.html', published_at: null,
    trend: 'Chocolate & brown', trend_stage: 'established', signal_type: 'qualitative', kind: 'Trend', related_categories: ['Knitwear', 'Jackets', 'Trousers'],
  },
  {
    id: 't3',
    headline: 'Jewel tones cut through the winter neutrals',
    summary: 'Harrods’ AW26/27 menswear guide reports deep aubergine as the standout shade on the Milan and Paris runways, alongside mustard and emerald, with plush textures such as velvet carrying the richness.',
    why_it_matters: 'One jewel-toned piece — a knit, a scarf, a velvet blazer for evenings — adds warmth to a dark wardrobe. It is an emerging accent, not a whole-outfit commitment.',
    image: img.checkSuit, image_credit: 'Unsplash — illustrative image',
    source_name: 'Harrods', source_url: 'https://www.harrods.com/c/stories/men/new-season-fashion-trends', published_at: null,
    trend: 'Jewel tones', trend_stage: 'emerging', signal_type: 'qualitative', kind: 'Runway', related_categories: ['Knitwear', 'Suits & formalwear', 'Accessories'],
  },
  {
    id: 't4',
    headline: 'The straight leg settles the trouser debate',
    summary: 'MR PORTER’s 2026 trend outlook argues for a classic straight leg with room to move, sitting between skinny and very baggy — alongside smaller watches, many shades of brown and a relaxed bohemian streak.',
    why_it_matters: 'A straight leg is the most forgiving silhouette for most builds and works with both trainers and loafers. It is the safest single trouser upgrade you can make.',
    image: img.suitSteps, image_credit: 'Unsplash — illustrative image',
    source_name: 'MR PORTER — The Journal', source_url: 'https://www.mrporter.com/en-ie/journal/fashion/menswear-trends-25148076', published_at: '2026-01-05',
    trend: 'Straight-leg trousers', trend_stage: 'established', signal_type: 'qualitative', kind: 'Trend', related_categories: ['Trousers', 'Jeans'],
  },
  {
    id: 't5',
    headline: 'Smaller watches are winning wrists',
    summary: 'The same MR PORTER piece notes a shift away from heavy watches toward small, delicate cases, pointing to Timothée Chalamet’s small Cartier Tanks as an example.',
    why_it_matters: 'A small, simple watch reads as refined with tailoring and casualwear alike. No need to replace a watch you love — this is about what to look for next.',
    image: img.watchWrist, image_credit: 'Unsplash — illustrative image',
    source_name: 'MR PORTER — The Journal', source_url: 'https://www.mrporter.com/en-ie/journal/fashion/menswear-trends-25148076', published_at: '2026-01-05',
    trend: 'Small watches', trend_stage: 'established', signal_type: 'qualitative', kind: 'Celebrity', related_categories: ['Accessories'],
  },
  {
    id: 't6',
    headline: 'Todd Snyder and New Balance pour a “Milk” and “Espresso” T500',
    summary: 'The ongoing partnership reworks the T500 trainer in two coffee-inspired colourways, part of InsideHook’s weekly roundup of menswear releases.',
    why_it_matters: 'Off-white and brown trainers sit neatly with the season’s brown palette and are easier to wear with tailoring than bright white.',
    image: img.whiteSneaker2, image_credit: 'Unsplash — illustrative image',
    source_name: 'InsideHook', source_url: 'https://www.insidehook.com/?p=1060058', published_at: '2026-10-26',
    trend: 'Chocolate & brown', trend_stage: 'established', signal_type: 'qualitative', kind: 'Release', related_categories: ['Trainers'],
  },
  {
    id: 't7',
    headline: 'Gant goes home to Yale',
    summary: 'Gant has launched a multi-season partnership with Yale University. The autumn collection reworks archive campus codes into Oxford shirts, tweed blazers, chinos, corduroy suits and a leather varsity jacket.',
    why_it_matters: 'Collegiate tailoring is having a sustained moment. Tweed, corduroy and Oxford cloth age well — this is a trend you can buy into for years.',
    image: img.libraryChair, image_credit: 'Unsplash — illustrative image',
    source_name: 'FashionUnited', source_url: 'https://fashionunited.com/news/fashion/gant-returns-to-yale-with-homecoming-collection/2026081073991', published_at: '2026-08-10',
    trend: 'Ivy & prep revival', trend_stage: 'established', signal_type: 'qualitative', kind: 'Collaboration', related_categories: ['Shirts', 'Suits & formalwear'],
  },
  {
    id: 't8',
    headline: 'NEEDLES meets Brooks Brothers',
    summary: 'The Japanese label and the American heritage brand announced a capsule reworking traditional tailoring, knitwear, outerwear and footwear into relaxed silhouettes, with a Japanese pre-sale from 2 September.',
    why_it_matters: 'Heritage tailoring loosened up is the through-line of 2026 menswear: classic fabrics, easier cuts.',
    image: img.suitSunglasses, image_credit: 'Unsplash — illustrative image',
    source_name: 'Hypebeast', source_url: 'https://hypebeast.com/2026/8/needles-brooks-brothers-collaboration-capsule-release-info', published_at: '2026-08',
    trend: 'Soft tailoring', trend_stage: 'established', signal_type: 'qualitative', kind: 'Collaboration', related_categories: ['Suits & formalwear', 'Knitwear'],
  },
  {
    id: 't9',
    headline: 'Mango Man signs Savile Row’s Richard James',
    summary: 'Mango is pushing its menswear upmarket through a partnership with the Savile Row tailor, part of a wider strategy of tailoring collaborations as its UK presence grows.',
    why_it_matters: 'Better tailoring is reaching the high street. Worth watching if you want sharper suiting without designer prices.',
    image: img.suitTie, image_credit: 'Unsplash — illustrative image',
    source_name: 'FashionUnited', source_url: 'https://fashionunited.com/news/fashion/mango-man-partners-with-savile-row-tailor-as-menswear-flourishes/2026021670600', published_at: '2026-02-16',
    trend: 'Soft tailoring', trend_stage: 'established', signal_type: 'qualitative', kind: 'Collaboration', related_categories: ['Suits & formalwear'],
  },
  {
    id: 't10',
    headline: 'The black evening suit returns to the red carpet',
    summary: 'Esquire India observes 2026 red-carpet menswear swinging back from shirtless tailoring and bold colour toward the sober black evening suit of the 1990s.',
    why_it_matters: 'If you own one formal suit, black or midnight navy in a clean cut is the most useful choice for weddings and black-tie-optional events right now.',
    image: img.blackSuitConcrete, image_credit: 'Unsplash — illustrative image',
    source_name: 'Esquire India', source_url: 'https://www.esquireindia.co.in/style/just-landed/the-black-suit-is-back-in-style-for-men', published_at: null,
    trend: 'Black evening suit', trend_stage: 'emerging', signal_type: 'qualitative', kind: 'Celebrity', related_categories: ['Suits & formalwear'],
  },
  {
    id: 't11',
    headline: 'Shirtless suiting peaks — then cools',
    summary: 'SCMP tracked the shirtless-jacket look across 2026 red carpets, naming the Vanity Fair Oscar Party as its biggest moment so far, with Balmain’s low-cut jackets as the runway reference.',
    why_it_matters: 'A celebrity-led look with a short half-life. Fun to know about; rarely worth buying into for real-life occasions.',
    image: img.blackSuitBag, image_credit: 'Unsplash — illustrative image',
    source_name: 'South China Morning Post', source_url: 'https://www.scmp.com/magazines/style/fashion/trends/article/3356342/shirtless-suiting-trend-has-landed-red-carpets-thanks-harry-styles-barry-keoghan-and-bts-jimin', published_at: null,
    trend: 'Shirtless suiting', trend_stage: 'declining', signal_type: 'qualitative', kind: 'Celebrity', related_categories: ['Suits & formalwear'],
  },
  {
    id: 't12',
    headline: 'Layering becomes the statement',
    summary: 'Lyst’s 2026 outlook calls the year one of intention: more texture and experimentation, multi-piece layering beyond tee-jumper-coat, and leather appearing everywhere from overshirts to hoodies.',
    why_it_matters: 'Layering rewards a wardrobe you already own. Try an overshirt between knit and coat before buying anything new.',
    image: img.trenchStreet, image_credit: 'Unsplash — illustrative image',
    source_name: 'Lyst', source_url: 'https://www.lyst.co.uk/stories/menswear-trend-predictions-2026/', published_at: '2025-12-17',
    trend: 'Leather layers', trend_stage: 'established', signal_type: 'qualitative', kind: 'Trend', related_categories: ['Jackets', 'Coats'],
  },
  {
    id: 't13',
    headline: 'Spring 2027 runways chase freedom',
    summary: 'The Impression’s read of the Florence, Milan and Paris Spring 2027 shows: lighter tailoring, breathable and technical fabrics, sportswear merged with suiting and accessories built for movement.',
    why_it_matters: 'An early signal for next spring: technical fabrics in tailored shapes. No action needed yet — note it for when you replace summer pieces.',
    image: img.streetBag, image_credit: 'Unsplash — illustrative image',
    source_name: 'The Impression', source_url: 'https://theimpression.com/the-fall-2026-mens-collections-trend-forecast/', published_at: null,
    trend: 'Technical tailoring', trend_stage: 'emerging', signal_type: 'qualitative', kind: 'Runway', related_categories: ['Trousers', 'Jackets'],
  },
  {
    id: 't14',
    headline: 'Mid-length coats and men’s bags go mainstream',
    summary: 'Style Rave’s editors predicted 2026 as the year men’s handbags normalise and mid-length coats take back control of outerwear.',
    why_it_matters: 'A knee-skimming coat flatters most heights and covers a blazer. If your outerwear is all short jackets, this is the gap to fill first.',
    image: img.greyCoatScarf, image_credit: 'Unsplash — illustrative image',
    source_name: 'Style Rave', source_url: 'https://www.stylerave.com/2026-menswear-trends/', published_at: null,
    trend: 'Mid-length coats', trend_stage: 'seasonal', signal_type: 'qualitative', kind: 'Trend', related_categories: ['Coats', 'Bags'],
  },
];

// Trend momentum used by the recommendation engine. Derived from the stage
// above (editorial), not from social metrics.
export const STAGE_WEIGHT: Record<TrendStory['trend_stage'], number> = {
  viral: 0.9, emerging: 0.85, established: 0.75, seasonal: 0.7, declining: 0.2,
};

export function trendScores(stories: TrendStory[] = TREND_STORIES): Record<string, number> {
  const map: Record<string, number> = {};
  for (const s of stories) map[s.trend] = Math.max(map[s.trend] ?? 0, STAGE_WEIGHT[s.trend_stage]);
  map['Heavy knitwear'] = map['Heavy knitwear'] ?? 0.7;
  map['Retro sportswear'] = map['Retro sportswear'] ?? 0.65;
  map['Washed leather over loose denim'] = map['Washed leather over loose denim'] ?? 0.7;
  map["Men's bags go mainstream"] = map['Mid-length coats'] ?? 0.7;
  return map;
}
