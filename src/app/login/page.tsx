'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getSupabase } from '@/lib/supabase/client';
import { isLaunched, isSupabaseConfigured, SITE_URL } from '@/lib/config';
import { img } from '@/lib/images';
import { Button, Field, SmartImage, cx } from '@/components/ui';
import { Wordmark } from '@/components/shell';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup' | 'magic'>('signin');
  // While DVYZE is invite-only, creating an account needs the Vision Club code (or the founder's preview).
  const [canJoin, setCanJoin] = useState(process.env.NEXT_PUBLIC_OPEN_SIGNUPS === '1');
  const [linkError, setLinkError] = useState(false);
  // Where to go after signing in (e.g. straight to checkout from a "Get DVYZE Plus" button).
  const [next, setNext] = useState('/dashboard');
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const ok = isLaunched() || process.env.NEXT_PUBLIC_OPEN_SIGNUPS === '1' || /(?:^|; )dvyze_club_ok=1/.test(document.cookie);
    setCanJoin(ok);
    if (ok && q.get('mode') === 'signup') setMode('signup');
    const n = q.get('next');
    if (n && n.startsWith('/') && !n.startsWith('//')) setNext(n);
    setLinkError(q.get('error') === 'link');
  }, []);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb) return;
    if (!/^\S+@\S+\.\S+$/.test(email)) { setMsg({ tone: 'err', text: 'Enter a valid email address.' }); return; }
    if (mode !== 'magic' && password.length < 8) { setMsg({ tone: 'err', text: 'Passwords need at least 8 characters.' }); return; }
    setBusy(true); setMsg(null);
    const origin = typeof window !== 'undefined' ? window.location.origin : SITE_URL;
    // New accounts go through the quick setup first, then on to wherever they were heading.
    const after = mode === 'signup' ? (next.startsWith('/membership') ? next : `/start${next !== '/dashboard' && next !== '/start' ? `?next=${encodeURIComponent(next)}` : ''}`) : next;
    const redirect = `${origin}/auth/callback?next=${encodeURIComponent(after)}`;
    const res = mode === 'signin' ? await sb.auth.signInWithPassword({ email, password })
      : mode === 'signup' ? await sb.auth.signUp({ email, password, options: { data: { display_name: name }, emailRedirectTo: redirect } })
      : await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect, shouldCreateUser: canJoin } });
    setBusy(false);
    if (res.error) { setMsg({ tone: 'err', text: res.error.message }); return; }
    if (mode === 'signin') router.replace(next);
    else setMsg({ tone: 'ok', text: mode === 'signup' && res.data.session ? 'Account created.' : 'Check your inbox for a link to continue.' });
    if (mode === 'signup' && res.data.session) router.replace(after);
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <SmartImage src={img.denimPlatform} alt="" className="absolute inset-0 h-full w-full" />
      </div>
      <div className="flex flex-col justify-center px-6 py-12 sm:px-16">
        <Wordmark sub className="text-[44px]" />
        <h1 className="h-serif mt-16 text-[34px]">{mode === 'signup' ? 'Start your 7 days free' : 'Welcome back'}</h1>
        {!isSupabaseConfigured ? (
          <div className="mt-6 max-w-sm rounded-2xl bg-stone/70 p-5 text-[13.5px]">
            <p>Accounts switch on when Supabase is connected. Until then DVYZE runs in demo mode in your browser.</p>
            <Link href="/dashboard" className="mt-4 inline-flex"><Button>Open the demo</Button></Link>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 max-w-sm space-y-4">
            <div className="flex gap-6 border-b border-mist text-[13px]">{(canJoin ? (['signin', 'signup', 'magic'] as const) : (['signin', 'magic'] as const)).map((m) => <button type="button" key={m} onClick={() => { setMode(m); setMsg(null); }} className={cx('-mb-px h-10 border-b', mode === m ? 'border-ink text-ink' : 'border-transparent text-ink/45')}>{m === 'signin' ? 'Sign in' : m === 'signup' ? 'Join' : 'Email link'}</button>)}</div>
            {mode === 'signup' && <Field label="First name"><input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" /></Field>}
            <Field label="Email"><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></Field>
            {mode !== 'magic' && <Field label="Password"><input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required /></Field>}
            {linkError && !msg && <p className="rounded-xl bg-white/80 px-4 py-3 text-sm text-ink/75">That link’s already been used. If you’ve just confirmed your email, you’re all set: sign in below to carry on.</p>}
            {msg && <p className={cx('rounded-xl px-4 py-3 text-sm', msg.tone === 'err' ? 'bg-[#EFD7D2] text-[#8A3B34]' : 'bg-[#DCE3CF] text-[#3F5A2B]')}>{msg.text}</p>}
            <Button type="submit" size="lg" className="w-full" loading={busy}>{mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send link'}</Button>
            {!canJoin && <p className="text-[13px] text-ink/60">New here? DVYZE is invite-only for now. <Link href="/club" className="font-semibold text-ink underline underline-offset-4">Got a Vision Club code?</Link> Otherwise <Link href="/" className="font-semibold text-ink underline underline-offset-4">join the waitlist</Link>.</p>}
            <p className="text-[12px] text-ink/45">By continuing you agree to DVYZE’s <Link href="/terms" className="underline">terms</Link> and <Link href="/privacy" className="underline">privacy policy</Link>.</p>
          </form>
        )}
      </div>
    </div>
  );
}
