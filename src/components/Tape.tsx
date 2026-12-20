import './tape.css';

/** Diagonal warning-tape ticker. Pure CSS animation (paused for reduced motion). */
export function Tape({ items, tilt = -3, tone = 'tape', reverse = false, speed = 38 }: { items: string[]; tilt?: number; tone?: 'tape' | 'caramel' | 'cream' | 'ruby'; reverse?: boolean; speed?: number }) {
  const row = [...items, ...items, ...items, ...items];
  return (
    <div className={`tape tape--${tone}`} style={{ ['--tilt' as string]: `${tilt}deg`, ['--speed' as string]: `${speed}s` }} aria-hidden>
      <div className={`tape__track ${reverse ? 'is-rev' : ''}`}>
        {[0, 1].map((k) => (
          <div className="tape__group" key={k}>
            {row.map((t, i) => (
              <span key={i} className="tape__item">
                {t}
                <svg viewBox="0 0 24 24" className="tape__star"><path d="M12 0l2.6 8.4L23 12l-8.4 2.6L12 24l-2.6-8.4L1 12l8.4-3.6z" fill="currentColor" /></svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
