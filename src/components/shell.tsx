'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Home, Shirt, Sparkles, Flame, Compass, Wallet, Bookmark, CalendarDays, Droplets, ShoppingBag, Fingerprint, Settings,
  PanelLeftClose, PanelLeftOpen, LayoutGrid, X, Crown, Bell,
} from 'lucide-react';
import { useData, useProfile } from '@/lib/data/store';
import { cx } from './ui';

export const NAV = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/wardrobe', label: 'My Wardrobe', icon: Shirt },
  { href: '/styled', label: 'Get Styled', icon: Sparkles },
  { href: '/hot', label: 'What’s Hot?', icon: Flame },
  { href: '/discover', label: 'Discover', icon: Compass },
  { href: '/budget', label: 'My Budget', icon: Wallet },
  { href: '/saved', label: 'Saved', icon: Bookmark },
  { href: '/calendar', label: 'Outfit Calendar', icon: CalendarDays },
  { href: '/grooming', label: 'Grooming', icon: Droplets },
  { href: '/shop', label: 'Shop FORM', icon: ShoppingBag },
  { href: '/style', label: 'My Style', icon: Fingerprint },
  { href: '/settings', label: 'Settings', icon: Settings },
] as const;

const MOBILE_TABS = ['/', '/wardrobe', '/styled', '/discover'];

const isActive = (path: string, href: string) => (href === '/' ? path === '/' : path === href || path.startsWith(href + '/'));

export function Wordmark({ className }: { className?: string }) {
  return <span className={cx('font-serif font-black leading-none tracking-[-0.04em]', className)}>FORM<span className="text-olive">.</span></span>;
}

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { ready, mode, authRequired, toasts, isMember, data } = useData();
  const profile = useProfile();
  const [collapsed, setCollapsed] = useState(false);
  const [more, setMore] = useState(false);
  const bare = path.startsWith('/login');

  useEffect(() => { try { setCollapsed(localStorage.getItem('form:ui:collapsed') === '1'); } catch {} }, []);
  useEffect(() => setMore(false), [path]);
  useEffect(() => {
    if (ready && authRequired && !bare) router.replace('/login');
    if (ready && mode === 'supabase' && !authRequired && data.profiles[0] && !data.profiles[0].onboarded && path !== '/style') router.replace('/style?onboarding=1');
  }, [ready, authRequired, bare, router, mode, data.profiles, path]);

  const toggle = () => { setCollapsed((c) => { try { localStorage.setItem('form:ui:collapsed', c ? '0' : '1'); } catch {} return !c; }); };
  const unread = data.notifications.filter((n) => !n.read).length;

  if (bare) return <>{children}</>;

  return (
    <div className="min-h-dvh">
      {/* Desktop sidebar */}
      <aside className={cx('fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-mist/70 bg-paper/95 backdrop-blur transition-[width] duration-300 lg:flex', collapsed ? 'w-[76px]' : 'w-[248px]')}>
        <div className={cx('flex h-20 items-center', collapsed ? 'justify-center' : 'justify-between px-6')}>
          <Link href="/" aria-label="FORM home"><Wordmark className={collapsed ? 'text-3xl' : 'text-[38px]'} /></Link>
          {!collapsed && <button onClick={toggle} aria-label="Collapse sidebar" className="rounded-full p-2 text-ink/40 hover:bg-stone hover:text-ink"><PanelLeftClose className="h-4 w-4" /></button>}
        </div>
        <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Primary">
          {NAV.map(({ href, label, icon: Icon }, i) => {
            const active = isActive(path, href);
            return (
              <div key={href}>
                {(i === 5 || i === 8) && <div className={cx('my-3 h-px bg-mist/70', collapsed ? 'mx-3' : 'mx-3')} />}
                <Link href={href} title={collapsed ? label : undefined} className={cx('group relative mb-0.5 flex h-11 items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition', active ? 'bg-ink text-paper' : 'text-ink/65 hover:bg-stone/70 hover:text-ink', collapsed && 'justify-center px-0')}>
                  <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} />
                  {!collapsed && <span className="truncate tracking-[-0.005em]">{label}</span>}
                </Link>
              </div>
            );
          })}
        </nav>
        <div className={cx('border-t border-mist/70 p-3', collapsed && 'flex flex-col items-center gap-2')}>
          {collapsed ? (
            <button onClick={toggle} aria-label="Expand sidebar" className="rounded-full p-2 text-ink/40 hover:bg-stone hover:text-ink"><PanelLeftOpen className="h-4 w-4" /></button>
          ) : (
            <Link href="/membership" className={cx('flex items-center gap-3 rounded-xl p-3 transition', isMember ? 'bg-stone/60' : 'bg-ink text-paper hover:bg-ink/90')}>
              <Crown className="h-4 w-4 shrink-0" strokeWidth={1.6} />
              <div className="min-w-0 text-[13px] leading-tight">
                <div className="font-semibold">{isMember ? 'FORM Intelligence' : 'Upgrade to Intelligence'}</div>
                <div className={cx('truncate', isMember ? 'text-ink/55' : 'text-paper/60')}>{isMember ? 'Member' : '£5.99 / month'}</div>
              </div>
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-mist/60 bg-paper/90 px-4 backdrop-blur lg:hidden" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <Link href="/" aria-label="FORM home"><Wordmark className="text-[30px]" /></Link>
        <div className="flex items-center gap-1">
          <Link href="/saved" aria-label="Notifications" className="relative rounded-full p-2.5 text-ink/70"><Bell className="h-5 w-5" strokeWidth={1.6} />{unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#8A3B34]" />}</Link>
          <Link href="/style" aria-label="My Style" className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-ink text-[13px] font-semibold text-paper">{(profile.display_name ?? 'F')[0]}</Link>
        </div>
      </header>

      <main className={cx('transition-[padding] duration-300', collapsed ? 'lg:pl-[76px]' : 'lg:pl-[248px]')}>
        {mode === 'demo' && ready && (
          <div className="border-b border-mist/70 bg-stone/50 px-4 py-2 text-center text-[12px] text-ink/65 lg:px-10">
            Demo mode — your data is stored in this browser and includes labelled sample content. <Link href="/settings#integrations" className="link-underline font-semibold text-ink">Connect services</Link>
          </div>
        )}
        <div className="mx-auto w-full max-w-[1400px] px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-16 lg:pt-10">
          {ready ? children : <Loading />}
        </div>
      </main>

      {/* Mobile tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-mist/70 bg-paper/95 backdrop-blur lg:hidden pb-safe" aria-label="Primary">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {MOBILE_TABS.map((href) => {
            const n = NAV.find((x) => x.href === href)!;
            const active = isActive(path, href);
            return (
              <Link key={href} href={href} className={cx('flex h-16 flex-col items-center justify-center gap-1 text-[10.5px] font-semibold', active ? 'text-ink' : 'text-ink/45')}>
                <n.icon className="h-[21px] w-[21px]" strokeWidth={active ? 2 : 1.6} />
                {n.label.replace('My ', '').replace('Get ', '')}
              </Link>
            );
          })}
          <button onClick={() => setMore(true)} className={cx('flex h-16 flex-col items-center justify-center gap-1 text-[10.5px] font-semibold', !MOBILE_TABS.some((h) => isActive(path, h)) ? 'text-ink' : 'text-ink/45')}>
            <LayoutGrid className="h-[21px] w-[21px]" strokeWidth={1.6} /> More
          </button>
        </div>
      </nav>

      {/* Mobile "More" sheet */}
      {more && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-label="All sections">
          <button aria-label="Close" className="absolute inset-0 bg-ink/40" onClick={() => setMore(false)} />
          <div className="absolute inset-x-0 bottom-0 rounded-t-[28px] bg-paper p-5 pb-safe animate-rise">
            <div className="mb-4 flex items-center justify-between"><Wordmark className="text-3xl" /><button onClick={() => setMore(false)} aria-label="Close" className="rounded-full bg-stone p-2"><X className="h-4 w-4" /></button></div>
            <div className="grid grid-cols-3 gap-2">
              {NAV.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className={cx('flex aspect-[1.1] flex-col items-start justify-between rounded-2xl p-3 text-[13px] font-semibold', isActive(path, href) ? 'bg-ink text-paper' : 'bg-ivory border border-mist/70')}>
                  <Icon className="h-5 w-5" strokeWidth={1.6} />
                  <span className="leading-tight">{label}</span>
                </Link>
              ))}
            </div>
            <Link href="/membership" className="mt-3 flex items-center justify-between rounded-2xl bg-ink p-4 text-paper"><span className="flex items-center gap-2 text-sm font-semibold"><Crown className="h-4 w-4" /> {isMember ? 'FORM Intelligence — Member' : 'FORM Intelligence'}</span><span className="text-xs text-paper/60">{isMember ? 'Manage' : '£5.99/mo'}</span></Link>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[90] flex flex-col items-center gap-2 px-4 lg:bottom-6" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={cx('pointer-events-auto rounded-full px-5 py-3 text-sm font-medium shadow-lift animate-rise', t.tone === 'error' ? 'bg-[#8A3B34] text-paper' : 'bg-ink text-paper')}>{t.text}</div>
        ))}
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="shimmer h-[380px] rounded-xl2 md:col-span-2" />
      <div className="shimmer h-[380px] rounded-xl2" />
      <div className="shimmer h-48 rounded-xl2" /><div className="shimmer h-48 rounded-xl2" /><div className="shimmer h-48 rounded-xl2" />
    </div>
  );
}
