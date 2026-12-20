import { useRef, type ReactNode, type CSSProperties } from 'react';
import { prefersReducedMotion } from '../lib/motion';

/** Wrap any element: it gently follows the pointer while hovered (desktop + full motion only). */
export function Magnetic({ children, strength = 0.35, style }: { children: ReactNode; strength?: number; style?: CSSProperties }) {
  const ref = useRef<HTMLSpanElement>(null);
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * strength;
    const y = (e.clientY - (r.top + r.height / 2)) * strength;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = '';
  };
  return (
    <span
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      style={{ display: 'inline-block', transition: 'transform .6s cubic-bezier(.16,1,.3,1)', ...style }}
    >
      {children}
    </span>
  );
}
