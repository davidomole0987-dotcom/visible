import type { Metadata } from 'next';
import Link from 'next/link';
import { Wordmark } from '@/components/shell';
import { FOUNDING_LIMIT, PLANS, TRIAL_DAYS } from '@/lib/config';

export const metadata: Metadata = { title: 'Terms', description: 'The terms for using DVYZE and DVYZE Plus.' };

const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'deevisionzz@outlook.com';
const UPDATED = '21 December 2026';

const SECTIONS: { h: string; p: React.ReactNode }[] = [
  { h: 'Who we are', p: <>DVYZE is a fashion app by The Vision Club, run by David Omole in the UK. Questions about these terms: <a className="underline underline-offset-4" href={`mailto:${CONTACT}`}>{CONTACT}</a>.</> },
  { h: 'Your free trial', p: `New accounts get every DVYZE Plus feature free for ${TRIAL_DAYS} days. We don’t ask for a card, so the trial never turns into a payment by itself. When it ends you keep your account and wardrobe, with the free features.` },
  { h: 'DVYZE Plus', p: `Plus costs £${PLANS.monthly.price} a month or £${PLANS.annual.price} a year. The first ${FOUNDING_LIMIT} members can join at the founding price of £${PLANS.founding.price} a month, which stays the same for as long as that subscription stays active. If you cancel and come back later, the current price applies. Subscriptions renew automatically until you cancel.` },
  { h: 'Cancelling', p: 'Cancel any time from your membership page in one tap. You keep Plus until the end of the period you’ve paid for, and you won’t be charged again. If you’re in the UK, you may also have a legal right to cancel within 14 days of first paying; email us and we’ll sort it.' },
  { h: 'Breakdowns and AI', p: 'Breakdowns and styling are made by AI and image search. They can get things wrong: a match may be similar rather than the exact piece unless it’s marked verified. Always check the shop page before you buy.' },
  { h: 'Shop links', p: 'Some links to shops earn DVYZE a small commission if you buy. It costs you nothing extra and never changes what we show you. Purchases are between you and the shop.' },
  { h: 'Using DVYZE fairly', p: 'Don’t use DVYZE to break the law, scrape it, or upload pictures you don’t have the right to share. We may limit or close accounts that misuse the service. Creators can ask us to take down a breakdown of their post and we’ll do it quickly.' },
  { h: 'Changes', p: 'If we change these terms or Plus prices we’ll tell you by email before it affects you. Founding prices stay as described above.' },
];

export default function TermsPage() {
  return (
    <main className="relative min-h-dvh">
      <div className="hero-bg app-bg" aria-hidden="true"><i className="s1" /><i className="s2" /></div>
      <div className="mx-auto max-w-[720px] px-5 py-10 sm:py-14">
        <Link href="/" aria-label="DVYZE home"><Wordmark sub className="text-[26px]" /></Link>
        <article className="glass mt-10 p-6 sm:p-10">
          <p className="label">Terms</p>
          <h1 className="mt-2 text-[32px] font-bold leading-tight tracking-[-0.035em]">The deal, in plain English.</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-ink/60">No card for the trial, one-tap cancel, and a founding price that doesn’t go up.</p>
          <div className="mt-8 space-y-7">
            {SECTIONS.map((x) => (
              <section key={x.h}>
                <h2 className="text-[17px] font-bold tracking-[-0.02em]">{x.h}</h2>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink/70">{x.p}</p>
              </section>
            ))}
          </div>
          <p className="mt-10 text-[12.5px] text-ink/45">Last updated {UPDATED}.</p>
        </article>
      </div>
    </main>
  );
}
