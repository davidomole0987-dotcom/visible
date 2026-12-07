import type { Lane } from './sources';

// The style figures DVYZE watches. Filled in from Dee's creator sheet.
// Handles only, no @. Each figure's latest public posts are pulled daily and
// DVYZE describes the outfit. Brands are only named when tagged or visible.
export interface StyleFigure {
  name: string;
  instagram?: string;
  tiktok?: string;
  lane: Lane;
  /** One line on why they're worth watching, shown on their card. */
  why?: string;
}

export const STYLE_FIGURES: StyleFigure[] = [
  // Dee's first list (Instagram). Add tiktok: '<handle>' where they post there too.
  { name: '@amai_nie', instagram: 'amai_nie', lane: 'Smart casual' },
  { name: '@_mertgueler', instagram: '_mertgueler', lane: 'Smart casual' },
  { name: '@gabrielprensena', instagram: 'gabrielprensena', lane: 'Smart casual' },
  { name: '@patrickstash', instagram: 'patrickstash', lane: 'Smart casual' },
  { name: '@edoardoconte', instagram: 'edoardoconte', lane: 'Smart casual' },
  { name: '@nelsongariba', instagram: 'nelsongariba', lane: 'Smart casual' },
  { name: '@clovis.fillon', instagram: 'clovis.fillon', lane: 'Smart casual' },
  { name: '@hesselhersmis', instagram: 'hesselhersmis', lane: 'Smart casual' },
];
