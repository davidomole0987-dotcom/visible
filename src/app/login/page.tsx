'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getSupabase } from '@/lib/supabase/client';
import { isSupabaseConfigured, SITE_URL } from '@/lib/config';
import { img } from '@/lib/images';
import { Button, Field, SmartImage, cx } from '@/components/ui';
import { Wordmark } from '@/components/shell';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup' | 'magic'>('signin');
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
    const redirect = `${typeof window !== 'undefined' ? window.location.origin : SITE_URL}/`;
    const res = mode === 'signin' ? await sb.auth.signInWithPassword({ email, password })
      : mode === 'signup' ? await sb.auth.signUp({ email, password, options: { data: { display_name: name }, emailRedirectTo: redirect } })
      : await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect } });
    setBusy(false);
    if (res.error) { setMsg({ tone: 'err', text: res.error.message }); return; }
    if (mode === 'signin') router.replace('/');
    else setMsg({ tone: 'ok', text: mode === 'signup' && res.data.session ? 'Account created.' : 'Check your inbox for a link to continue.' });
    if (mode === 'signup' && res.data.session) router.replace('/style?onboarding=1');
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <SmartImage src={img.denimPlatform} alt="" className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
        <p className="h-serif absolute bottom-12 left-12 max-w-md text-5xl leading-[1.02] text-paper">Your style,<br />figured out.</p>
      </div>
      <div className="flex flex-col justify-center px-6 py-12 sm:px-16">
        <Wordmark className="text-5xl" />
        <h1 className="h-serif mt-10 text-4xl">{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
        {!isSupabaseConfigured ? (
          <div className="mt-6 max-w-sm rounded-2xl bg-stone/70 p-5 text-sm">
            <p>Accounts switch on when Supabase is connected. Until then FORM runs in demo mode in your browser.</p>
            <Link href="/" className="mt-4 inline-flex"><Button>Open the demo</Button></Link>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 max-w-sm space-y-4">
            <div className="flex gap-1 rounded-full bg-stone/70 p-1 text-[13px] font-semibold">{(['signin', 'signup', 'magic'] as const).map((m) => <button type="button" key={m} onClick={() => { setMode(m); setMsg(null); }} className={cx('h-9 flex-1 rounded-full', mode === m ? 'bg-paper shadow-soft' : 'text-ink/55')}>{m === 'signin' ? 'Sign in' : m === 'signup' ? 'Join' : 'Email link'}</button>)}</div>
            {mode === 'signup' && <Field label="First name"><input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" /></Field>}
            <Field label="Email"><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></Field>
            {mode !== 'magic' && <Field label="Password"><input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required /></Field>}
            {msg && <p className={cx('rounded-xl px-4 py-3 text-sm', msg.tone === 'err' ? 'bg-[#EFD7D2] text-[#8A3B34]' : 'bg-[#DCE3CF] text-[#3F5A2B]')}>{msg.text}</p>}
            <Button type="submit" size="lg" className="w-full" loading={busy}>{mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send link'}</Button>
            <p className="text-[12px] text-ink/45">By continuing you agree to FORM’s terms and privacy policy.</p>
          </form>
        )}
      </div>
    </div>
  );
}
