export interface Match {
  title: string;
  link: string;
  source: string;
  price: number | null;
  currency: string | null;
  thumbnail: string | null;
  in_stock?: boolean | null;
}

export interface BreakdownItem {
  n: number;
  name: string;
  category: string;
  colour: string;
  details: string;
  /** Only when a logo is visible or the brand is tagged in the caption. */
  brand: string | null;
  brand_evidence: string | null;
  /** Where the piece is in the frame, 0 to 1. */
  box: { x: number; y: number; w: number; h: number };
  query: string;
  matches: Match[];
  cheaper: Match[];
  /** Set by the creator or DVYZE when the exact piece is confirmed. */
  verified?: { url: string; store: string; price: string | null } | null;
}

export interface Breakdown {
  id: string;
  source_url: string | null;
  platform: 'tiktok' | 'upload';
  video_id: string | null;
  author: string | null;
  author_url: string | null;
  title: string | null;
  items: BreakdownItem[];
  verified: boolean;
  hidden?: boolean;
  created_at?: string;
}
