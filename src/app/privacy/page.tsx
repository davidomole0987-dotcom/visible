import type { Metadata } from 'next';
import Link from 'next/link';
import { Wordmark } from '@/components/shell';

export const metadata: Metadata = { title: 'Privacy', description: 'How DVYZE uses your data.' };

const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'deevisionzz@outlook.com';
const UPDATED = '21 December 2026';

const SECTIONS: { h: string; p: React.ReactNode }[] = [
  { h: 'Who we are', p: <>DVYZE is a fashion app by The Vision Club, run by David Omole in the UK. For anything about your data, email <a className="underline underline-offset-4" href={`mailto:${CONTACT}`}>{CONTACT}</a>.</> },
  { h: 'What we collect', p: 'When you join the waitlist: your email address, the style you picked (if you picked one), where you came from (for example a TikTok link) and when you signed up. Nothing else.' },
  { h: 'What we use it for', p: 'To send you a confirmation, to tell you when DVYZE opens, and the odd update about the launch. We never sell your email or share it for anyone else’s marketing.' },
  { h: 'Your account', p: 'If you make an account we store your email, your name if you give it, your style and sizes, the pieces you add to your wardrobe, your saved pieces and the events you plan. We use it to build your outfits, plans and alerts, and nothing else.' },
  { h: 'Payments', p: 'DVYZE Plus payments are handled by Stripe. We never see or store your card details: we only keep your plan, its status and when it renews.' },
  { h: 'Where’s that from?', p: 'If you upload a screenshot, we send it to our AI and image-search providers to find the pieces, then delete it straight away. It’s never published. To keep the free limit fair we store a scrambled version of your IP address for 24 hours. TikTok links you paste become public breakdown pages that embed the original post and credit its creator.' },
  { h: 'Why we’re allowed to', p: 'You asked to join the list, so we rely on your consent. You can withdraw it any time.' },
  { h: 'Who helps us run it', p: 'Supabase stores our data, Vercel hosts the site, Resend sends our emails, Stripe takes payments, Anthropic reads fit photos and SerpApi runs the image search. They only handle your data so we can do the things above. Some of them may store data outside the UK, under the safeguards UK law requires.' },
  { h: 'How long we keep it', p: 'Waitlist emails: until you unsubscribe, and no more than 12 months if you never make an account. Accounts: until you delete your account or ask us to. Payment records: as long as UK tax law requires.' },
  { h: 'Your rights', p: <>You can ask to see your data, correct it or have it deleted. Every email has an unsubscribe link that removes you straight away, or just email us. If you’re unhappy with how we’ve handled it, you can complain to the Information Commissioner’s Office at <a className="underline underline-offset-4" href="https://ico.org.uk" target="_blank" rel="noopener noreferrer">ico.org.uk</a>.</> },
];

export default function PrivacyPage() {
  return (
    <main className="relative min-h-dvh">
      <div className="hero-bg app-bg" aria-hidden="true"><i className="s1" /><i className="s2" /></div>
      <div className="mx-auto max-w-[720px] px-5 py-10 sm:py-14">
        <Link href="/" aria-label="DVYZE home"><Wordmark sub className="text-[26px]" /></Link>
        <article className="glass mt-10 p-6 sm:p-10">
          <p className="label">Privacy</p>
          <h1 className="mt-2 text-[32px] font-bold leading-tight tracking-[-0.035em]">How we use your data.</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-ink/60">Short version: we use what you give us to run DVYZE for you. We never sell it.</p>
          <div className="mt-8 space-y-7">
            {SECTIONS.map((s) => (
              <section key={s.h}>
                <h2 className="text-[17px] font-bold tracking-[-0.02em]">{s.h}</h2>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink/70">{s.p}</p>
              </section>
            ))}
          </div>
          <p className="mt-10 text-[12px] text-ink/45">Last updated {UPDATED}.</p>
        </article>
        <p className="mt-6 text-center text-[13px]"><Link href="/" className="font-semibold text-ink/70 hover:text-ink">Back to DVYZE</Link></p>
      </div>
    </main>
  );
}
