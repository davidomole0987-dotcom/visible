'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Subtle scroll parallax. Disabled when the user prefers reduced motion. */
export function Parallax({ children, strength = 24, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const target = el.querySelector('img') as HTMLElement | null;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1..1
      const node = (el.querySelector('img') as HTMLElement | null) ?? target;
      if (node) node.style.transform = `translate3d(0, ${(-p * strength).toFixed(1)}px, 0) scale(1.06)`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [strength]);
  return <div ref={ref} className={className}>{children}</div>;
}

/** Pointer-driven 3D tilt for showcase panels. */
export function Tilt({ children, className, max = 6 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(pointer: coarse)').matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1600px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
    };
    const leave = () => { el.style.transform = 'perspective(1600px) rotateX(0) rotateY(0)'; };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, [max]);
  return <div ref={ref} className={className} style={{ transition: 'transform .6s cubic-bezier(.2,.7,.2,1)', transformStyle: 'preserve-3d' }}>{children}</div>;
}

/** True once the element has scrolled into view (stays true). */
export function useInView<T extends HTMLElement>(margin = '0px 0px -12% 0px') {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setOn(true); return; }
    // Also counts as seen if it's already above the screen (someone jumped past it).
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting || e.boundingClientRect.top < 0) { setOn(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, on] as const;
}

const REVEAL = { up: 'reveal', left: 'reveal-left', right: 'reveal-right', scale: 'reveal-scale' } as const;

/** Fades children in as they scroll into view; `from` slides them in from a side or scales them up. */
export function Reveal({ children, className, delay = 0, from = 'up' }: { children: ReactNode; className?: string; delay?: number; from?: keyof typeof REVEAL }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.style.opacity = '1'; return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting || e.boundingClientRect.top < 0) { el.style.animation = `${REVEAL[from]} ${from === 'up' ? '.9s' : '1.1s'} cubic-bezier(.2,.7,.2,1) ${delay}ms both`; io.disconnect(); }
    }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [delay, from]);
  return <div ref={ref} className={className} style={{ opacity: 0 }}>{children}</div>;
}
