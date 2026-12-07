import type { Metadata } from 'next';
import { BreakdownTool } from '@/app/breakdown/tool';

export const metadata: Metadata = {
  title: 'Where’s that from? | DVYZE',
  description: 'Paste a TikTok or upload a screenshot of any fit. DVYZE finds every piece, where it’s sold and cheaper versions.',
  openGraph: { title: 'Where’s that from? | DVYZE', description: 'Find every piece in any fit, where it’s sold and cheaper versions.', images: [{ url: '/og.png', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
};

export default function Page() {
  return <BreakdownTool />;
}
