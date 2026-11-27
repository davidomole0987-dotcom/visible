'use client';
import { clsx } from 'clsx';
import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { X, Loader2, ImageOff } from 'lucide-react';

export const cx = clsx;

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'quiet' | 'danger';
export function Button({ variant = 'primary', size = 'md', loading, className, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: 'sm' | 'md' | 'lg'; loading?: boolean }) {
  return (
    <button
      {...p}
      disabled={p.disabled || loading}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition active:scale-[.98] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-olive/30 whitespace-nowrap',
        size === 'sm' && 'h-9 px-4 text-[13px]', size === 'md' && 'h-11 px-5 text-sm', size === 'lg' && 'h-12 px-7 text-[15px]',
        variant === 'primary' && 'bg-ink text-paper hover:bg-ink/90',
        variant === 'secondary' && 'bg-paper text-ink border border-ink/15 hover:border-ink/40',
        variant === 'ghost' && 'text-ink hover:bg-stone/70',
        variant === 'quiet' && 'bg-stone/70 text-ink hover:bg-stone',
        variant === 'danger' && 'bg-[#8A3B34] text-paper hover:bg-[#7a332d]',
        className,
      )}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function IconButton({ label, className, children, active, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean }) {
  return (
    <button {...p} aria-label={label} title={label} className={cx('inline-flex h-10 w-10 items-center justify-center rounded-full transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-olive/30', active ? 'bg-ink text-paper' : 'bg-paper/85 text-ink hover:bg-paper backdrop-blur border border-ink/10', className)}>
      {children}
    </button>
  );
}

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1.5 block text-[13px] font-semibold text-ink/80">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink/50">{hint}</span>}
    </label>
  );
}

export function Chip({ active, children, onClick, className }: { active?: boolean; children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={cx('inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition whitespace-nowrap', active ? 'border-ink bg-ink text-paper' : 'border-mist bg-paper text-ink/75 hover:border-ink/40 hover:text-ink', className)}>
      {children}
    </button>
  );
}

export function Badge({ children, tone = 'neutral', className }: { children: ReactNode; tone?: 'neutral' | 'olive' | 'dark' | 'warn' | 'good' | 'bad'; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap',
      tone === 'neutral' && 'bg-stone text-ink/70', tone === 'olive' && 'bg-olive/25 text-olive-deep', tone === 'dark' && 'bg-ink text-paper',
      tone === 'warn' && 'bg-[#EADFC8] text-[#7A5A21]', tone === 'good' && 'bg-[#DCE3CF] text-[#3F5A2B]', tone === 'bad' && 'bg-[#EFD7D2] text-[#8A3B34]', className)}>
      {children}
    </span>
  );
}

export function SampleBadge({ className, label = 'Sample' }: { className?: string; label?: string }) {
  return <span title="Illustrative data — not a live listing" className={cx('inline-flex items-center rounded-full border border-dashed border-ink/25 bg-paper/90 px-2 py-0.5 text-[10px] font-semibold text-ink/60 backdrop-blur', className)}>{label}</span>;
}

export function Modal({ open, onClose, title, children, wide, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" className="absolute inset-0 bg-ink/40 backdrop-blur-[2px] animate-[rise_.2s_ease_both]" onClick={onClose} />
      <div className={cx('relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-paper shadow-lift animate-rise sm:rounded-[28px]', wide ? 'sm:max-w-4xl' : 'sm:max-w-lg')}>
        <div className="flex items-center justify-between border-b border-mist/70 px-6 py-4">
          <h2 className="h-serif text-2xl">{title}</h2>
          <IconButton label="Close" onClick={onClose} className="!h-9 !w-9"><X className="h-4 w-4" /></IconButton>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="border-t border-mist/70 bg-ivory/60 px-6 py-4 pb-safe">{footer}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ title, body, action, image }: { title: string; body: string; action?: ReactNode; image?: string }) {
  return (
    <div className="card flex flex-col items-center overflow-hidden text-center sm:flex-row sm:text-left">
      {image && <div className="h-44 w-full sm:h-56 sm:w-64 shrink-0"><SmartImage src={image} alt="" className="h-full w-full" /></div>}
      <div className="p-8">
        <h3 className="h-serif text-3xl">{title}</h3>
        <p className="mt-2 max-w-md text-sm text-ink/65">{body}</p>
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  );
}

export function PageHeader({ kicker, title, intro, actions }: { kicker?: string; title: ReactNode; intro?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-col gap-5 sm:mb-10 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {kicker && <p className="label mb-3">{kicker}</p>}
        <h1 className="h-serif text-display">{title}</h1>
        {intro && <p className="mt-4 text-[15px] leading-relaxed text-ink/65">{intro}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function SectionTitle({ title, action, kicker, statement }: { title: string; action?: ReactNode; kicker?: string; statement?: boolean }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        {kicker && <p className="label mb-1.5">{kicker}</p>}
        <h2 className={statement ? 'statement text-[44px] sm:text-[64px]' : 'h-serif text-[28px] leading-none sm:text-[34px]'}>{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function Progress({ value, tone = 'ink' }: { value: number; tone?: 'ink' | 'olive' | 'bad' }) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-stone">
      <div className={cx('h-full rounded-full transition-[width] duration-700', tone === 'ink' && 'bg-ink', tone === 'olive' && 'bg-olive-deep', tone === 'bad' && 'bg-[#8A3B34]')} style={{ width: `${v * 100}%` }} />
    </div>
  );
}

export function ScoreRing({ score, size = 44 }: { score: number; size?: number }) {
  const r = size / 2 - 3, c = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex shrink-0 items-center justify-center rounded-full bg-paper/90 backdrop-blur" style={{ width: size, height: size }} title={`${score}% match`}>
      <svg width={size} height={size} className="absolute -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E9E5DC" strokeWidth="3" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#252622" strokeWidth="3" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} />
      </svg>
      <span className="text-[12px] font-bold tabular-nums">{score}</span>
    </div>
  );
}

/** Image with shimmer while loading and an editorial fallback if it fails. */
export function SmartImage({ src, alt, className, fallbackLabel, imgClassName }: { src?: string | null; alt: string; className?: string; fallbackLabel?: string; imgClassName?: string }) {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>(src ? 'loading' : 'error');
  useEffect(() => setState(src ? 'loading' : 'error'), [src]);
  return (
    <div className={cx(/\babsolute\b/.test(className ?? '') ? '' : 'relative', 'overflow-hidden bg-stone', className)}>
      {state === 'loading' && <div className="absolute inset-0 shimmer" />}
      {state === 'error' ? (
        <div className="grain absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-stone via-ivory to-[#DDD7CA] p-4 text-center">
          <span className="h-serif text-4xl text-ink/25">F.</span>
          {fallbackLabel ? <span className="mt-2 line-clamp-2 text-xs font-medium text-ink/45">{fallbackLabel}</span> : <ImageOff className="mt-2 h-4 w-4 text-ink/25" />}
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src!} alt={alt} loading="lazy" decoding="async" onLoad={() => setState('ok')} onError={() => setState('error')} className={cx('h-full w-full object-cover transition duration-700', state === 'ok' ? 'opacity-100' : 'opacity-0', imgClassName)} />
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx('shimmer rounded-xl2', className)} />;
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-full border border-mist bg-paper p-1">
      {options.map((o) => (
        <button key={o.value} type="button" onClick={() => onChange(o.value)} className={cx('h-8 rounded-full px-3.5 text-[13px] font-semibold transition', value === o.value ? 'bg-ink text-paper' : 'text-ink/60 hover:text-ink')}>{o.label}</button>
      ))}
    </div>
  );
}

export const gbp = (n?: number | null, dp = 0) => (n === null || n === undefined || Number.isNaN(n) ? '—' : `£${n.toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp })}`);
const SYM: Record<string, string> = { GBP: '£', USD: '$', EUR: '€' };
export const money = (n?: number | null, currency = 'GBP', dp?: number) => {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  const d = dp ?? (n % 1 ? 2 : 0);
  return `${SYM[currency] ?? currency + ' '}${n.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d })}`;
};
export const fmtDate = (d?: string | null, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) => {
  if (!d) return 'Date not stated';
  const parsed = d.length === 7 ? new Date(`${d}-01`) : new Date(d);
  if (Number.isNaN(parsed.getTime())) return d;
  return d.length === 7 ? parsed.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : parsed.toLocaleDateString('en-GB', opts);
};
export const daysUntil = (d: string) => Math.ceil((new Date(d + 'T12:00:00').getTime() - Date.now()) / 864e5);
