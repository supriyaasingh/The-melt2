import { useEffect, useRef } from 'react';
import { BombStage } from '../three/BombStage';
import { VARIANTS } from '../three/variants';

/** /studio?v=classic&p=0&melt=1&size=1200 — renders product stills (used by scripts/render-products.mjs). */
export default function Studio() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    document.body.style.background = 'transparent';
    const q = new URLSearchParams(location.search);
    const v = VARIANTS[q.get('v') ?? 'classic'] ?? VARIANTS.classic;
    const stage = new BombStage(ref.current!, {
      variant: v,
      still: true,
      shards: q.get('shards') === '1',
      puddle: q.get('puddle') === '1',
      framing: { x: 0, y: Number(q.get('fy') ?? 0), distance: Number(q.get('d') ?? 6.4) },
    });
    stage.progress = Number(q.get('p') ?? 0);
    stage.melt = Number(q.get('melt') ?? 1);
    (stage as unknown as { spin: number }).spin = Number(q.get('rot') ?? 0.6);
    stage.renderOnce();
    stage.renderOnce();
    document.body.dataset.ready = '1';
    return () => stage.dispose();
  }, []);
  const size = Number(new URLSearchParams(location.search).get('size') ?? 1000);
  return (
    <div style={{ background: new URLSearchParams(location.search).get('bg') ?? 'transparent', width: size, height: size }}>
      <canvas ref={ref} id="studio" style={{ width: size, height: size, display: 'block' }} />
    </div>
  );
}
