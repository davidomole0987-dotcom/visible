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
  // Waiting for the creator sheet.
];
