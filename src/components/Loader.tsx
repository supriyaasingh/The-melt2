import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { prefersReducedMotion } from '../lib/motion';
import './loader.css';

/** First-visit intro: chocolate fills the wordmark while the 3D chunk loads. Capped at ~1.5s, sits over (not instead of) the page. */
export function Loader() {
  const [show, setShow] = useState(() => !sessionStorage.getItem('melt-intro') && !prefersReducedMotion());
  const [pct, setPct] = useState(0);
  useEffect(() => {
    if (!show) return;
    sessionStorage.setItem('melt-intro', '1');
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      const k = Math.min(1, (performance.now() - t0) / 1400);
      setPct(Math.round((1 - Math.pow(1 - k, 3)) * 100));
      if (k < 1) raf = requestAnimationFrame(tick);
      else setTimeout(() => setShow(false), 180);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [show]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="loader" aria-hidden exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}>
          <div className="loader__word display" style={{ ['--p' as string]: `${pct}%` }}>
            <span className="loader__outline">Melt</span>
            <span className="loader__fill">Melt</span>
          </div>
          <span className="loader__pct mono">{String(pct).padStart(3, '0')}%</span>
          <span className="loader__msg mono">Tempering chocolate…</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
