import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/motion';
import './cursor.css';

/**
 * Desktop-only cocoa blob cursor. Elements opt in to a label with data-cursor="Crack it".
 * The native cursor stays visible (accessibility); the blob is decoration layered on top.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const blob = useRef<HTMLSpanElement>(null);
  const [label, setLabel] = useState('');
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || prefersReducedMotion()) return;
    let x = -100, y = -100, cx = x, cy = y, raf = 0, first = true;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      if (first) { cx = x; cy = y; first = false; }
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor], a, button, [role="button"], input, label');
      setActive(!!t);
      setLabel(t?.dataset.cursor ?? '');
    };
    const loop = () => {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
      const vx = x - cx, vy = y - cy;
      const stretch = Math.min(Math.hypot(vx, vy) / 120, 0.35);
      const ang = Math.atan2(vy, vx);
      if (dot.current) dot.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      if (blob.current) blob.current.style.transform = `rotate(${ang}rad) scale(${1 + stretch}, ${1 - stretch * 0.6})`;
      raf = requestAnimationFrame(loop);
    };
    addEventListener('pointermove', move, { passive: true });
    raf = requestAnimationFrame(loop);
    document.documentElement.classList.add('has-cursor');
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf); document.documentElement.classList.remove('has-cursor'); };
  }, []);
  return (
    <div ref={dot} className={`cursor ${active ? 'is-active' : ''} ${label ? 'has-label' : ''}`} aria-hidden>
      <span ref={blob} className="cursor__blob" />
      <span className="cursor__label">{label}</span>
    </div>
  );
}
