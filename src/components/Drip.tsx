/** Section edge that melts into the next section. `color` = colour of the section ABOVE. */
export function Drip({ color, bg = 'transparent', flip = false, className = '' }: { color: string; bg?: string; flip?: boolean; className?: string }) {
  return (
    <svg className={`drip-edge ${className}`} viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden style={{ display: 'block', background: bg, width: '100%', height: 'clamp(48px, 8vw, 120px)', transform: flip ? 'scaleY(-1)' : undefined, marginTop: -1, marginBottom: -1 }}>
      <path
        fill={color}
        d="M0 0h1440v38c-26 0-30 14-34 34-4 22-16 38-30 38s-24-16-26-40c-2-22-10-32-26-32-20 0-22 20-24 38-2 16-8 22-18 22s-16-8-18-24c-3-26-12-36-34-36-30 0-34 20-40 30-5 8-13 10-20 4-10-9-14-30-40-30s-34 12-38 30c-5 22-18 52-36 52s-28-24-30-46c-2-20-12-36-36-36s-32 10-38 24c-5 12-14 16-24 10-12-7-14-34-46-34s-40 18-44 40c-4 20-14 30-26 30s-20-10-22-26c-3-22-16-44-46-44-28 0-36 16-40 32-4 14-12 20-22 18-12-3-16-22-40-22s-32 14-36 34c-5 26-18 60-38 60s-30-30-32-56c-2-20-14-38-40-38-24 0-34 14-38 26-4 10-12 14-20 10-10-5-14-24-40-24-22 0-30 12-34 30-4 16-12 24-22 24s-18-10-20-28c-2-16-12-26-30-26-26 0-34 18-40 32-6 12-14 18-24 14-12-5-14-30-44-30-26 0-34 16-38 34-4 20-14 46-32 46S90 86 88 62C86 42 74 30 52 30 26 30 20 46 14 54 10 60 4 60 0 58z"
      />
    </svg>
  );
}
