import type { Metadata } from 'next';
import { WaitlistCover } from './cover';

export const metadata: Metadata = {
  title: 'DVYZE | Join the waitlist',
  description: 'Your personal fashion dashboard. Give us your wardrobe and we handle the rest: what’s missing, what to wear, what’s trending and what’s worth buying. Join the waitlist.',
  openGraph: { title: 'DVYZE by The Vision Club', description: 'Your personal fashion dashboard. Join the waitlist.' },
};

export default function WaitlistPage() {
  return <WaitlistCover />;
}
