import type { Metadata } from 'next';
import { WaitlistCover } from './cover';

export const metadata: Metadata = {
  title: 'DVYZE | Join the waitlist',
  description: 'Your personal fashion dashboard. Give us your wardrobe and we handle the rest: what’s missing, what to wear, what’s trending and what’s worth buying. Join the waitlist.',
  openGraph: { title: 'DVYZE by The Vision Club', description: 'Your personal fashion dashboard. Join the waitlist.', siteName: 'DVYZE', type: 'website', images: [{ url: '/og.png', width: 1200, height: 630, alt: 'DVYZE: your personal fashion dashboard. Join the waitlist.' }] },
  twitter: { card: 'summary_large_image', title: 'DVYZE by The Vision Club', description: 'Your personal fashion dashboard. Join the waitlist.', images: ['/og.png'] },
};

export default function WaitlistPage() {
  return <WaitlistCover />;
}
