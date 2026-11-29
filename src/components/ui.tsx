'use client';
import { clsx } from 'clsx';
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { X, Loader2 } from 'lucide-react';

export const cx = clsx;

/* ───────────────────────────────────────────────────────────────
   DVYZE component system
   Type scale: 11 label · 13 small · 15 body · 18 lead · 24 / 32 / display serif
   Spacing: 4-pt grid; sections 64–96px apart; hairlines instead of boxes.
   Radius: 2–4px. No shadows except floating layers.
   ─────────────────────────────────────────────────────────────── */

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'quiet' | 'danger';
export function Button({ variant = 'primary', size = 'md', loading, className, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: 'sm' | 'md' | 'lg'; loading?: boolean }) {
  return (
    <button
      {...p}
      disabled={p.disabled || loading}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-[8px] font-medium tracking-[0.01em] transition-colors duration-200 active:opacity-80 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-paper whitespace-nowrap',
        size === 'sm' && 'h-9 px-3.5 text-[13px]', size === 'md' && 'h-11 px-5 text-[14px]', size === 'lg' && 'h-12 px-7 text-[14px]',
        variant === 'primary' && 'bg-ink text-paper hover:bg-ink/85',
        variant === 'secondary' && 'bg-white/55 text-ink backdrop-blur shadow-[inset_0_0_0_1px_rgba(28,28,26,0.12)] hover:bg-white/80 hover:shadow-[inset_0_0_0_1px_rgba(28,28,26,0.3)]',
        variant === 'ghost' && 'text-ink/70 hover:text-ink hover:bg-stone/60',
        variant === 'quiet' && 'bg-white/55 text-ink backdrop-blur hover:bg-white/85',
        variant === 'danger' && 'bg-[#7E3A31] text-paper hover:bg-[#6c3129]',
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
    <button {...p} aria-label={label} title={label} aria-pressed={active} className={cx('inline-flex h-10 w-10 items-center justify-center rounded-[3px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30', active ? 'text-ink' : 'text-ink/45 hover:text-ink', className)}>
      {children}
    </button>
  );
}

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-2 block text-[12px] font-medium uppercase tracking-[0.12em] text-ink/55">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[12px] text-ink/45">{hint}</span>}
    </label>
  );
}

/** Filter control: text with an underline when active — no pills. */
export function Chip({ active, children, onClick, className }: { active?: boolean; children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={cx('inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-[8px] px-3 text-[13px] transition-all duration-300', active ? 'bg-white/80 text-ink shadow-[0_0_0_0.5px_rgba(28,28,26,0.1),0_6px_16px_-10px_rgba(40,40,60,0.35)]' : 'text-ink/55 hover:bg-white/45 hover:text-ink', className)}>
      {children}
    </button>
  );
}

/** Quiet metadata tag: small caps text, no fill unless it carries state. */
export function Badge({ children, tone = 'neutral', className }: { children: ReactNode; tone?: 'neutral' | 'olive' | 'dark' | 'warn' | 'good' | 'bad'; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] backdrop-blur',
      tone === 'neutral' && 'bg-white/75 text-ink/60', tone === 'olive' && 'bg-white/75 text-olive-deep', tone === 'dark' && 'bg-ink text-paper',
      tone === 'warn' && 'bg-[#F1E9D8] text-[#7A5A21]', tone === 'good' && 'bg-[#E6EADF] text-[#435636]', tone === 'bad' && 'bg-[#F2E3DF] text-[#7E3A31]', className)}>
      {children}
    </span>
  );
}

export function SampleBadge({ className, label = 'Sample' }: { className?: string; label?: string }) {
  return <span title="Illustrative data — not a live listing" className={cx('inline-flex items-center rounded-full bg-white/75 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-ink/45 backdrop-blur', className)}>{label}</span>;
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
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-8" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" className="absolute inset-0 bg-[#E9E8EE]/50 backdrop-blur-md animate-[rise_.2s_ease_both]" onClick={onClose} />
      <div className={cx('relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[16px] border border-white/80 bg-[#F8F7F5]/90 shadow-lift backdrop-blur-2xl animate-rise sm:rounded-[14px]', wide ? 'sm:max-w-4xl' : 'sm:max-w-lg')}>
        <div className="flex items-center justify-between px-7 pb-2 pt-6">
          <h2 className="h-serif text-[26px] leading-tight">{title}</h2>
          <IconButton label="Close" onClick={onClose} className="-mr-2"><X className="h-4 w-4" /></IconButton>
        </div>
        <div className="overflow-y-auto px-7 py-5">{children}</div>
        {footer && <div className="border-t border-ink/[0.06] bg-white/40 px-7 py-4 pb-safe">{footer}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ title, body, action, image }: { title: string; body: string; action?: ReactNode; image?: string }) {
  return (
    <div className="grid items-center gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      {image && <SmartImage src={image} alt="" className="aspect-[4/5] w-full sm:aspect-[4/3]" />}
      <div className="max-w-md">
        <h3 className="h-serif text-[32px] leading-tight">{title}</h3>
        <p className="mt-3 text-[15px] text-ink/60">{body}</p>
        {action && <div className="mt-6">{action}</div>}
      </div>
    </div>
  );
}

export function PageHeader({ kicker, title, intro, actions }: { kicker?: string; title: ReactNode; intro?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-12 flex flex-col gap-6 border-b border-mist pb-10 sm:mb-14 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {kicker && <p className="label mb-4">{kicker}</p>}
        <h1 className="h-serif text-display">{title}</h1>
        {intro && <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink/60">{intro}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function SectionTitle({ title, action, kicker, statement }: { title: string; action?: ReactNode; kicker?: string; statement?: boolean }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {kicker && <p className="label mb-2.5">{kicker}</p>}
        <h2 className={statement ? 'statement text-[28px] sm:text-[34px]' : 'h-serif text-[26px] leading-none sm:text-[30px]'}>{title}</h2>
      </div>
      {action && <div className="shrink-0 text-[13px]">{action}</div>}
    </div>
  );
}

export function Progress({ value, tone = 'ink' }: { value: number; tone?: 'ink' | 'olive' | 'bad' }) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="h-[3px] w-full overflow-hidden rounded-full bg-ink/[0.07]" role="progressbar" aria-valuenow={Math.round(v * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div className={cx('h-full rounded-full transition-[width] duration-1000 ease-out', tone === 'ink' && 'bg-ink', tone === 'olive' && 'bg-olive-deep', tone === 'bad' && 'bg-[#7E3A31]')} style={{ width: `${v * 100}%` }} />
    </div>
  );
}

/** Match score: a plain figure, no ring. */
export function ScoreRing({ score, size }: { score: number; size?: number }) {
  return (
    <span className={cx('inline-flex items-baseline gap-0.5 rounded-full bg-white/75 px-2 py-0.5 tabular-nums backdrop-blur', size && size > 50 ? 'text-[22px] font-serif' : 'text-[12px] font-medium')} title={`${score}% match`}>
      {score}<span className="text-[10px] text-ink/45">%</span>
    </span>
  );
}

/** Image with a quiet shimmer while loading and a typographic fallback. */
export function SmartImage({ src, alt, className, fallbackLabel, imgClassName }: { src?: string | null; alt: string; className?: string; fallbackLabel?: string; imgClassName?: string }) {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>(src ? 'loading' : 'error');
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (!src) { setState('error'); return; }
    // An image can finish loading before React attaches onLoad (cache, fast network): check directly.
    const el = ref.current;
    if (el?.complete) setState(el.naturalWidth > 0 ? 'ok' : 'error');
    else setState('loading');
  }, [src]);
  return (
    <div className={cx(/\babsolute\b/.test(className ?? '') ? '' : 'relative', !/\brounded/.test(className ?? '') && 'rounded-[10px]', 'overflow-hidden bg-[#E9E8E6] [transform:translateZ(0)]', className)}>
      {state === 'loading' && <div className="absolute inset-0 shimmer" />}
      {state === 'error' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#EEEDEB] via-[#F4F3F1] to-[#E6E5E9] p-4 text-center">
          <span className="text-[13px] font-extrabold tracking-[-0.02em] text-ink/20">DVYZE</span>
          {fallbackLabel && <span className="mt-2 line-clamp-2 text-[11px] text-ink/40">{fallbackLabel}</span>}
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={ref} src={src!} alt={alt} loading="lazy" decoding="async" onLoad={() => setState('ok')} onError={() => setState('error')} className={cx('h-full w-full object-cover transition-[opacity,transform] duration-[900ms] ease-out', state === 'ok' ? 'opacity-100' : 'opacity-0', imgClassName)} />
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx('shimmer', className)} />;
}

/** Segmented control: underlined tabs. */
export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex gap-6 border-b border-mist" role="tablist">
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)} className={cx('-mb-px h-10 border-b text-[13px] transition-colors', value === o.value ? 'border-ink text-ink' : 'border-transparent text-ink/45 hover:text-ink')}>{o.label}</button>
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
