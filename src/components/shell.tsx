'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Home, Shirt, Sparkles, TrendingUp, Tag, Newspaper, Sunrise, Wallet, Bookmark, CalendarDays, Droplets, ShoppingBag, Fingerprint, Settings,
  PanelLeftClose, PanelLeftOpen, LayoutGrid, X, Crown, Bell, ChevronDown,
} from 'lucide-react';
import { useData, useProfile } from '@/lib/data/store';
import { cx } from './ui';

// Primary navigation for the signed-in app.
export const PRIMARY_NAV = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/styled', label: 'Fashion AI', icon: Sparkles },
  { href: '/hot', label: 'Trend Intelligence', icon: TrendingUp },
  { href: '/discover', label: 'Recommendations', icon: Tag },
  { href: '/news', label: 'Fashion News', icon: Newspaper },
  { href: '/wardrobe', label: 'My Wardrobe', icon: Shirt },
  { href: '/briefing', label: 'Daily Briefing', icon: Sunrise },
  { href: '/saved', label: 'Saved', icon: Bookmark },
] as const;
// Everything else stays one click away.
export const MORE_NAV = [
  { href: '/budget', label: 'My Budget', icon: Wallet },
  { href: '/calendar', label: 'Outfit Calendar', icon: CalendarDays },
  { href: '/style', label: 'My Style', icon: Fingerprint },
  { href: '/grooming', label: 'Grooming', icon: Droplets },
  { href: '/shop', label: 'Shop DVYZE', icon: ShoppingBag },
] as const;
export const NAV = [...PRIMARY_NAV, ...MORE_NAV, { href: '/settings', label: 'Settings', icon: Settings }] as const;

const MOBILE_TABS = ['/dashboard', '/styled', '/discover', '/wardrobe'];

const isActive = (path: string, href: string) => (href === '/' ? path === '/' : path === href || path.startsWith(href + '/'));

export function Wordmark({ className, sub }: { className?: string; sub?: boolean }) {
  return (
    <span className={cx('inline-flex flex-col items-start leading-none', className)}>
      <span className="font-sans font-extrabold tracking-[-0.035em]">DVYZE</span>
      {sub && <span className="mt-[0.42em] text-[max(0.26em,8px)] font-semibold uppercase tracking-[0.32em] text-ink/55">By The Vision Club</span>}
    </span>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { ready, mode, authRequired, toasts, isMember, data } = useData();
  const profile = useProfile();
  const [collapsed, setCollapsed] = useState(false);
  const [more, setMore] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  useEffect(() => { if (MORE_NAV.some((n) => isActive(path, n.href))) setMoreOpen(true); }, [path]);
  const bare = path === '/' || path.startsWith('/login') || path.startsWith('/welcome');

  useEffect(() => { try { setCollapsed(localStorage.getItem('form:ui:collapsed') === '1'); } catch {} }, []);
  useEffect(() => setMore(false), [path]);
  useEffect(() => {
    if (ready && authRequired && !bare) router.replace('/');
    if (ready && mode === 'supabase' && !authRequired && data.profiles[0] && !data.profiles[0].onboarded && path !== '/style') router.replace('/style?onboarding=1');
  }, [ready, authRequired, bare, router, mode, data.profiles, path]);

  const toggle = () => { setCollapsed((c) => { try { localStorage.setItem('form:ui:collapsed', c ? '0' : '1'); } catch {} return !c; }); };
  const unread = data.notifications.filter((n) => !n.read).length;

  if (bare) return <>{children}</>;

  return (
    <div className="min-h-dvh">
      {/* Desktop sidebar */}
      <aside className={cx('glass-bar fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-white/70 shadow-[0.5px_0_0_rgba(28,28,26,0.07)] transition-[width] duration-300 lg:flex', collapsed ? 'w-[68px]' : 'w-[220px]')}>
        <div className={cx('flex h-[88px] items-center', collapsed ? 'justify-center' : 'justify-between pl-6 pr-3')}>
          <Link href="/dashboard" aria-label="DVYZE home">{collapsed ? <span className="text-[20px] font-extrabold tracking-[-0.04em]">D</span> : <Wordmark sub className="text-[24px]" />}</Link>
          {!collapsed && <button onClick={toggle} aria-label="Collapse sidebar" className="rounded-[8px] p-2 text-ink/30 hover:bg-white/50 hover:text-ink"><PanelLeftClose className="h-4 w-4" strokeWidth={1.5} /></button>}
        </div>
        <nav className="flex-1 overflow-y-auto px-3 pb-4 pt-1" aria-label="Primary">
          <ul className="space-y-0.5">{PRIMARY_NAV.map((n) => <NavItem key={n.href} {...n} active={isActive(path, n.href)} collapsed={collapsed} />)}</ul>
          <div className="mt-5">
            {!collapsed && (
              <button onClick={() => setMoreOpen((o) => !o)} aria-expanded={moreOpen} className="flex w-full items-center justify-between px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/35 hover:text-ink/70">
                More <ChevronDown className={cx('h-3.5 w-3.5 transition-transform', moreOpen && 'rotate-180')} strokeWidth={1.6} />
              </button>
            )}
            {(moreOpen || collapsed) && <ul className="mt-0.5 space-y-0.5">{MORE_NAV.map((n) => <NavItem key={n.href} {...n} active={isActive(path, n.href)} collapsed={collapsed} />)}</ul>}
          </div>
        </nav>
        <div className={cx('px-3 pb-5', collapsed && 'flex flex-col items-center gap-2')}>
          <ul className="space-y-0.5"><NavItem href="/settings" label="Settings" icon={Settings} active={isActive(path, '/settings')} collapsed={collapsed} /></ul>
          {collapsed ? (
            <button onClick={toggle} aria-label="Expand sidebar" className="mt-2 rounded-[8px] p-2 text-ink/30 hover:text-ink"><PanelLeftOpen className="h-4 w-4" strokeWidth={1.5} /></button>
          ) : (
            <Link href="/membership" className="mt-3 block rounded-[12px] border border-white/80 bg-white/45 p-3.5 text-[12.5px] leading-snug transition hover:bg-white/75">
              <span className="flex items-center gap-1.5 font-semibold"><Crown className="h-3.5 w-3.5" strokeWidth={1.6} />{isMember ? 'Intelligence member' : 'DVYZE Intelligence'}</span>
              <span className="mt-1 block text-ink/50">{isMember ? 'Manage membership' : 'Unlimited AI · £5.99/mo'}</span>
            </Link>
          )}
          {!collapsed && <Link href="/" className="mt-3 block px-3 text-[11.5px] text-ink/35 hover:text-ink">About DVYZE</Link>}
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="glass-bar sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/70 px-5 shadow-[0_0.5px_0_rgba(28,28,26,0.07)] lg:hidden" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <Link href="/dashboard" aria-label="DVYZE home"><Wordmark className="text-[21px]" /></Link>
        <div className="flex items-center gap-1">
          <Link href="/saved" aria-label="Notifications" className="relative p-2.5 text-ink/60"><Bell className="h-[19px] w-[19px]" strokeWidth={1.4} />{unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#8A3B34]" />}</Link>
          <Link href="/style" aria-label="My Style" className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-stone font-serif text-[14px] text-ink">{(profile.display_name ?? 'D')[0]}</Link>
        </div>
      </header>

      <main className={cx('transition-[padding] duration-300', collapsed ? 'lg:pl-[68px]' : 'lg:pl-[220px]')}>
        {mode === 'demo' && ready && (
          <div className="px-5 pt-3 text-center text-[11.5px] tracking-[0.02em] text-ink/45 lg:px-14">
            Demo mode · data stays in this browser and includes labelled samples · <Link href="/settings#integrations" className="link-underline text-ink/80">Connect services</Link>
          </div>
        )}
        <div className="mx-auto w-full max-w-[1320px] px-5 pb-32 pt-8 sm:px-8 lg:px-14 lg:pb-24 lg:pt-12">
          {ready ? children : <Loading />}
        </div>
      </main>

      {/* Mobile tab bar */}
      <nav className="glass-bar fixed inset-x-0 bottom-0 z-50 border-t border-white/70 shadow-[0_-0.5px_0_rgba(28,28,26,0.07)] lg:hidden pb-safe" aria-label="Primary">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {MOBILE_TABS.map((href) => {
            const n = NAV.find((x) => x.href === href)!;
            const active = isActive(path, href);
            return (
              <Link key={href} href={href} className={cx('flex h-[60px] flex-col items-center justify-center gap-1 text-[10px] tracking-[0.04em]', active ? 'text-ink' : 'text-ink/40')}>
                <n.icon className="h-[20px] w-[20px]" strokeWidth={active ? 1.7 : 1.3} />
                {n.label.replace('My ', '').replace('Fashion AI', 'AI').replace('Recommendations', 'For you')}
              </Link>
            );
          })}
          <button onClick={() => setMore(true)} className={cx('flex h-[60px] flex-col items-center justify-center gap-1 text-[10px] tracking-[0.04em]', !MOBILE_TABS.some((h) => isActive(path, h)) ? 'text-ink' : 'text-ink/40')}>
            <LayoutGrid className="h-[20px] w-[20px]" strokeWidth={1.3} /> More
          </button>
        </div>
      </nav>

      {/* Mobile "More" sheet */}
      {more && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-label="All sections">
          <button aria-label="Close" className="absolute inset-0 bg-ink/30" onClick={() => setMore(false)} />
          <div className="glass-bar absolute inset-x-0 bottom-0 rounded-t-[14px] px-6 pb-safe pt-6 animate-rise">
            <div className="mb-5 flex items-center justify-between"><Wordmark sub className="text-[24px]" /><button onClick={() => setMore(false)} aria-label="Close" className="p-2 text-ink/50"><X className="h-5 w-5" strokeWidth={1.4} /></button></div>
            <div className="grid grid-cols-2 border-t border-mist">
              {NAV.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className={cx('flex h-14 items-center gap-3 border-b border-mist text-[14px]', isActive(path, href) ? 'text-ink' : 'text-ink/60')}>
                  <Icon className="h-[17px] w-[17px]" strokeWidth={1.4} />
                  <span className="leading-tight">{label}</span>
                </Link>
              ))}
            </div>
            <Link href="/membership" className="my-5 flex items-center justify-between text-[13px]"><span className="flex items-center gap-2"><Crown className="h-4 w-4" strokeWidth={1.4} /> {isMember ? 'DVYZE Intelligence — Member' : 'DVYZE Intelligence'}</span><span className="text-ink/45">{isMember ? 'Manage' : '£5.99/mo'}</span></Link>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[90] flex flex-col items-center gap-2 px-4 lg:bottom-6" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={cx('pointer-events-auto rounded-[3px] px-5 py-3 text-[13px] shadow-lift animate-rise', t.tone === 'error' ? 'bg-[#7E3A31] text-paper' : 'bg-ink text-paper')}>{t.text}</div>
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

function NavItem({ href, label, icon: Icon, active, collapsed }: { href: string; label: string; icon: typeof Home; active: boolean; collapsed: boolean }) {
  return (
    <li>
      <Link href={href} title={collapsed ? label : undefined} aria-current={active ? 'page' : undefined}
        className={cx('flex h-9 items-center gap-3 rounded-[10px] px-3 text-[13.5px] transition-all duration-300', active ? 'bg-white/80 font-semibold text-ink shadow-[0_0_0_0.5px_rgba(28,28,26,0.08),0_6px_18px_-12px_rgba(40,40,60,0.35)]' : 'text-ink/55 hover:bg-white/45 hover:text-ink', collapsed && 'justify-center px-0')}>
        <Icon className="h-[17px] w-[17px] shrink-0" strokeWidth={active ? 1.8 : 1.5} />
        {!collapsed && <span className="truncate">{label}</span>}
      </Link>
    </li>
  );
}
