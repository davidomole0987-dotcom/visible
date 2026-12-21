'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ScanSearch,
  Users,
  Home, Shirt, Sparkles, TrendingUp, Tag, Newspaper, Sunrise, Wallet, Bookmark, CalendarDays, Droplets, ShoppingBag, Fingerprint, Settings,
  PanelLeftClose, PanelLeftOpen, LayoutGrid, X, Crown, Bell, ChevronDown,
} from 'lucide-react';
import { useData, useProfile } from '@/lib/data/store';
import { cx } from './ui';

// Primary navigation for the signed-in app.
export const PRIMARY_NAV = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/from', label: 'Where’s that from?', icon: ScanSearch },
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

const MOBILE_TABS = ['/dashboard', '/from', '/styled', '/wardrobe'];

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
  const { ready, mode, authRequired, toasts, isMember, data, reload } = useData();
  const profile = useProfile();
  const [collapsed, setCollapsed] = useState(false);
  const [more, setMore] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  useEffect(() => { if (MORE_NAV.some((n) => isActive(path, n.href))) setMoreOpen(true); }, [path]);
  const bare = path === '/' || path === '/waitlist' || path === '/privacy' || path === '/terms' || path === '/start' || path === '/unsubscribe' || path === '/wheres-that-from' || path === '/fit' || path === '/club' || path.startsWith('/b/') || path.startsWith('/auth/') || path.startsWith('/login') || path.startsWith('/welcome');

  useEffect(() => { try { setCollapsed(localStorage.getItem('form:ui:collapsed') === '1'); } catch {} }, []);
  useEffect(() => setMore(false), [path]);
  useEffect(() => {
    if (ready && authRequired && !bare) router.replace('/');
    if (ready && mode === 'supabase' && !authRequired && data.profiles[0] && !data.profiles[0].onboarded && path !== '/style' && path !== '/start' && path !== '/membership') router.replace('/start');
  }, [ready, authRequired, bare, router, mode, data.profiles, path]);
  // Accounts with no plan yet (e.g. a password sign-up that skipped the email link) get their 7-day trial here.
  const trialAsked = useRef(false);
  useEffect(() => {
    if (!ready || mode !== 'supabase' || authRequired || data.subscriptions.length || trialAsked.current) return;
    trialAsked.current = true;
    fetch('/api/trial', { method: 'POST' }).then((r) => (r.ok ? reload() : null)).catch(() => {});
  }, [ready, mode, authRequired, data.subscriptions.length, reload]);

  const toggle = () => { setCollapsed((c) => { try { localStorage.setItem('form:ui:collapsed', c ? '0' : '1'); } catch {} return !c; }); };
  const unread = data.notifications.filter((n) => !n.read).length;

  if (bare) return <>{children}</>;

  const date = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const initial = (profile.display_name ?? 'D')[0];

  return (
    <div className="min-h-dvh lg:p-4">
      <div className="hero-bg app-bg" aria-hidden="true"><i className="s1" /><i className="s2" /><i className="s3" /><i className="s4" /><i className="s5" /></div>

      {/* The frosted window, as in the hero dashboard */}
      <div className="app-window relative flex min-h-dvh lg:min-h-[calc(100dvh-2rem)]">
        <div className="app-window-surface" aria-hidden="true" />

        {/* Desktop sidebar */}
        <aside className={cx('sticky top-4 z-30 hidden h-[calc(100dvh-2rem)] shrink-0 flex-col transition-[width] duration-300 lg:flex', collapsed ? 'w-[76px]' : 'w-[228px]')}>
          <div className={cx('flex h-[92px] items-center', collapsed ? 'justify-center' : 'justify-between pl-7 pr-3')}>
            <Link href="/dashboard" aria-label="DVYZE home">{collapsed ? <span className="text-[22px] font-extrabold tracking-[-0.04em]">D</span> : <Wordmark sub className="text-[25px]" />}</Link>
            {!collapsed && <button onClick={toggle} aria-label="Collapse sidebar" className="rounded-[10px] p-2 text-ink/30 hover:bg-white/60 hover:text-ink"><PanelLeftClose className="h-4 w-4" strokeWidth={1.5} /></button>}
          </div>
          <nav className="flex-1 overflow-y-auto px-3.5 pb-4 pt-2" aria-label="Primary">
            <ul className="space-y-1">{PRIMARY_NAV.map((n) => <NavItem key={n.href} {...n} active={isActive(path, n.href)} collapsed={collapsed} />)}</ul>
            <div className="mt-5">
              {!collapsed && (
                <button onClick={() => setMoreOpen((o) => !o)} aria-expanded={moreOpen} className="flex w-full items-center justify-between px-3 py-2 text-[12.5px] font-semibold text-ink/40 hover:text-ink/75">
                  More <ChevronDown className={cx('h-3.5 w-3.5 transition-transform', moreOpen && 'rotate-180')} strokeWidth={1.6} />
                </button>
              )}
              {(moreOpen || collapsed) && <ul className="mt-1 space-y-1">{MORE_NAV.map((n) => <NavItem key={n.href} {...n} active={isActive(path, n.href)} collapsed={collapsed} />)}</ul>}
            </div>
          </nav>
          <div className={cx('px-3.5 pb-5', collapsed && 'flex flex-col items-center gap-2')}>
            <ul className="space-y-1">
              <li><a href="https://discord.gg/Nhv77BUKth" target="_blank" rel="noopener noreferrer" title={collapsed ? 'The Vision Club' : undefined} className={cx('flex h-10 items-center gap-3 rounded-[12px] px-3 text-[14px] text-ink/70 transition-all duration-300 hover:bg-white/50 hover:text-ink', collapsed && 'justify-center px-0')}><Users className="h-[18px] w-[18px] shrink-0" strokeWidth={1.5} />{!collapsed && <span>The Vision Club</span>}</a></li>
              <NavItem href="/settings" label="Settings" icon={Settings} active={isActive(path, '/settings')} collapsed={collapsed} />
            </ul>
            {collapsed ? (
              <button onClick={toggle} aria-label="Expand sidebar" className="mt-2 rounded-[10px] p-2 text-ink/30 hover:text-ink"><PanelLeftOpen className="h-4 w-4" strokeWidth={1.5} /></button>
            ) : (
              <Link href="/membership" className="mt-3 block rounded-[16px] border border-white/85 bg-white/60 p-3.5 text-[12.5px] leading-snug transition hover:bg-white/85">
                <span className="flex items-center gap-1.5 font-semibold"><Crown className="h-3.5 w-3.5" strokeWidth={1.7} />{isMember ? 'Plus member' : 'DVYZE Plus'}</span>
                <span className="mt-1 block text-ink/50">{isMember ? 'Manage membership' : '7 days free, then £4.99/mo'}</span>
              </Link>
            )}
            {!collapsed && <Link href="/" className="mt-3 block px-3 text-[12px] text-ink/40 hover:text-ink">About DVYZE</Link>}
          </div>
        </aside>

        <div className="relative z-10 flex min-w-0 flex-1 flex-col">
          {/* Mobile top bar */}
          <header className="glass-bar sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/70 px-5 lg:hidden" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
            <Link href="/dashboard" aria-label="DVYZE home"><Wordmark className="text-[21px]" /></Link>
            <div className="flex items-center gap-1">
              <Link href="/saved" aria-label="Notifications" className="relative p-2.5 text-ink/60"><Bell className="h-[19px] w-[19px]" strokeWidth={1.5} />{unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#8A3B34]" />}</Link>
              <Link href="/style" aria-label="My Style" className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[13px] font-bold text-ink shadow-[0_0_0_0.5px_rgba(20,20,30,0.08)]">{initial}</Link>
            </div>
          </header>

          {/* Desktop top bar */}
          <div className="hidden items-center justify-end gap-2 px-10 pt-7 lg:flex xl:px-12">
            {mode === 'demo' && ready && (
              <span className="mr-auto text-[12px] text-ink/45">Demo mode: data stays in this browser and includes labelled samples. <Link href="/settings#integrations" className="link-underline text-ink/75">Connect services</Link></span>
            )}
            <span className="inline-flex h-10 items-center gap-2 rounded-[12px] bg-white/80 px-3.5 text-[13.5px] font-medium shadow-[0_0_0_0.5px_rgba(20,20,30,0.05)]"><CalendarDays className="h-4 w-4" strokeWidth={1.6} />{date}</span>
            <Link href="/saved" aria-label="Notifications" className="relative flex h-10 w-10 items-center justify-center rounded-[12px] bg-white/80 text-ink/70 shadow-[0_0_0_0.5px_rgba(20,20,30,0.05)] hover:text-ink"><Bell className="h-[17px] w-[17px]" strokeWidth={1.6} />{unread > 0 && <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#8A3B34]" />}</Link>
            <Link href="/style" aria-label="My Style" className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-[14px] font-bold text-white">{initial}</Link>
          </div>

          <main className="flex-1">
            {mode === 'demo' && ready && (
              <div className="px-5 pt-3 text-center text-[11.5px] text-ink/45 lg:hidden">
                Demo mode: data stays in this browser. <Link href="/settings#integrations" className="link-underline text-ink/80">Connect services</Link>
              </div>
            )}
            <div className="mx-auto w-full max-w-[1240px] px-5 pb-32 pt-6 sm:px-8 lg:px-10 lg:pb-16 lg:pt-6 xl:px-12">
              {ready ? children : <Loading />}
            </div>
          </main>
        </div>
      </div>

      {/* Mobile tab bar */}
      <nav className="glass-bar fixed inset-x-0 bottom-0 z-50 border-t border-white/70 shadow-[0_-0.5px_0_rgba(28,28,26,0.07)] lg:hidden pb-safe" aria-label="Primary">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {MOBILE_TABS.map((href) => {
            const n = NAV.find((x) => x.href === href)!;
            const active = isActive(path, href);
            return (
              <Link key={href} href={href} className={cx('flex h-[60px] flex-col items-center justify-center gap-1 text-[10px] tracking-[0.04em]', active ? 'text-ink' : 'text-ink/40')}>
                <n.icon className="h-[20px] w-[20px]" strokeWidth={active ? 1.7 : 1.3} />
                {n.label.replace('My ', '').replace('Fashion AI', 'AI').replace('Recommendations', 'For you').replace('Where’s that from?', 'Find')}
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
          <div className="glass-bar absolute inset-x-0 bottom-0 rounded-t-[24px] px-6 pb-safe pt-6 animate-rise">
            <div className="mb-5 flex items-center justify-between"><Wordmark sub className="text-[24px]" /><button onClick={() => setMore(false)} aria-label="Close" className="p-2 text-ink/50"><X className="h-5 w-5" strokeWidth={1.4} /></button></div>
            <div className="grid grid-cols-2 border-t border-mist">
              {NAV.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className={cx('flex h-14 items-center gap-3 border-b border-mist text-[14px]', isActive(path, href) ? 'text-ink' : 'text-ink/60')}>
                  <Icon className="h-[17px] w-[17px]" strokeWidth={1.4} />
                  <span className="leading-tight">{label}</span>
                </Link>
              ))}
            </div>
            <Link href="/membership" className="my-5 flex items-center justify-between text-[13px]"><span className="flex items-center gap-2"><Crown className="h-4 w-4" strokeWidth={1.4} /> {isMember ? 'DVYZE Plus member' : 'DVYZE Plus'}</span><span className="text-ink/45">{isMember ? 'Manage' : '£4.99/mo'}</span></Link>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[90] flex flex-col items-center gap-2 px-4 lg:bottom-6" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={cx('pointer-events-auto rounded-[12px] px-5 py-3 text-[13px] font-medium shadow-lift animate-rise', t.tone === 'error' ? 'bg-[#7E3A31] text-paper' : 'bg-ink text-paper')}>{t.text}</div>
        ))}
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="shimmer h-[380px] rounded-[20px] md:col-span-2" />
      <div className="shimmer h-[380px] rounded-xl2" />
      <div className="shimmer h-48 rounded-xl2" /><div className="shimmer h-48 rounded-xl2" /><div className="shimmer h-48 rounded-xl2" />
    </div>
  );
}

function NavItem({ href, label, icon: Icon, active, collapsed }: { href: string; label: string; icon: typeof Home; active: boolean; collapsed: boolean }) {
  return (
    <li>
      <Link href={href} title={collapsed ? label : undefined} aria-current={active ? 'page' : undefined}
        className={cx('flex h-10 items-center gap-3 rounded-[12px] px-3 text-[14px] transition-all duration-300', active ? 'bg-white/90 font-semibold text-ink shadow-[0_0_0_0.5px_rgba(20,20,30,0.06)]' : 'text-ink/70 hover:bg-white/50 hover:text-ink', collapsed && 'justify-center px-0')}>
        <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.5} />
        {!collapsed && <span className="truncate">{label}</span>}
      </Link>
    </li>
  );
}
