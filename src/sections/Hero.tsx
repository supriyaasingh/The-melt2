import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, deviceTier, prefersReducedMotion, scrollToId, useMedia } from '../lib/motion';
import { Magnetic } from '../components/Magnetic';
import { VARIANTS } from '../three/variants';
import type { BombStage } from '../three/BombStage';
import './hero.css';

const CHAPTERS = [
  { n: '01', t: 'Drop it', d: 'Into a mug of steaming hot milk. Then step back.' },
  { n: '02', t: 'Crack it', d: 'The shell gives way. The molten cocoa core rushes out.' },
  { n: '03', t: 'Obsess', d: 'Stir. Sip. Immediately plan the next one.' },
];

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<BombStage | null>(null);
  const notes = useRef<(HTMLDivElement | null)[]>([]);
  const [mode, setMode] = useState<'pending' | '3d' | 'static'>('pending');
  const [ready, setReady] = useState(false);
  const [intro, setIntro] = useState(false);
  const mobile = useMedia('(max-width: 760px)');

  // ---- boot the 3D stage (lazy chunk) -------------------------------------------------
  useEffect(() => {
    let disposed = false;
    let io: IntersectionObserver | undefined;
    const reduced = prefersReducedMotion();
    (async () => {
      const mod = await import('../three/BombStage');
      if (disposed) return;
      if (!mod.webglAvailable() || reduced) {
        setMode('static');
        return;
      }
      const stage = new mod.BombStage(canvas.current!, {
        variant: VARIANTS.classic,
        quality: deviceTier(),
        shards: true,
        framing: framingFor(),
      });
      stageRef.current = stage;
      stage.onFrame = placeNotes;
      setMode('3d');
      stage.start();
      requestAnimationFrame(() => setReady(true));
      io = new IntersectionObserver(([e]) => (e.isIntersecting ? stage.start() : stage.stop()), { rootMargin: '100px' });
      io.observe(section.current!);
    })();

    const onResize = () => {
      const s = stageRef.current;
      if (!s) return;
      s.framing = framingFor();
      s.resize();
    };
    const onPointer = (e: PointerEvent) => {
      const s = stageRef.current;
      if (!s || e.pointerType !== 'mouse') return;
      s.pointer.set((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1));
    };
    addEventListener('resize', onResize);
    addEventListener('pointermove', onPointer, { passive: true });
    return () => {
      disposed = true;
      io?.disconnect();
      removeEventListener('resize', onResize);
      removeEventListener('pointermove', onPointer);
      stageRef.current?.dispose();
      stageRef.current = null;
    };
  }, []);

  // ---- scroll story --------------------------------------------------------------------
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          onUpdate: (st) => {
            if (stageRef.current) stageRef.current.progress = st.progress;
          },
        },
      });
      // intro type leaves
      tl.to('.hero__l1', { yPercent: -60, opacity: 0, duration: 0.18 }, 0.04)
        .to('.hero__l2', { xPercent: 30, opacity: 0, duration: 0.18 }, 0.06)
        .to('.hero__warn', { y: -80, rotate: -12, opacity: 0, duration: 0.14 }, 0.03)
        .to('.hero__support', { y: 40, opacity: 0, duration: 0.12 }, 0.02)
        .to('.hero__scroll', { opacity: 0, duration: 0.05 }, 0.02)
        .to('.hero__back', { scale: 1.08, yPercent: 10, opacity: 0.5, duration: 0.5 }, 0.05)
        .to('.hero__notes', { opacity: 0, duration: 0.08 }, 0.2);
      // chapters
      const span = [[0.1, 0.32], [0.36, 0.6], [0.64, 0.86]];
      CHAPTERS.forEach((_, i) => {
        const [a, b] = span[i];
        tl.fromTo(`.hero__ch-${i}`, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.06 }, a).to(`.hero__ch-${i}`, { opacity: 0, y: -60, duration: 0.06 }, b - 0.04);
        tl.fromTo(`.hero__dot-${i}`, { scaleX: 0 }, { scaleX: 1, duration: b - a }, a);
      });
      // flood into the next section
      tl.fromTo('.hero__flood', { yPercent: 100, autoAlpha: 1 }, { yPercent: 0, autoAlpha: 1, duration: 0.14, ease: 'power2.in' }, 0.86);
      tl.set({}, {}, 1);
    }, section);
    return () => ctx.revert();
  }, []);

  // intro animation (CSS classes) once fonts are in
  useEffect(() => {
    const done = () => setIntro(true);
    if (document.fonts) document.fonts.ready.then(done);
    else done();
  }, []);

  function framingFor() {
    const w = innerWidth, h = innerHeight;
    if (w <= 760) return { x: 0, y: -0.05, distance: 11.5 * Math.max(1, (h / w) * 0.52) };
    const aspect = w / h;
    return { x: -0.1, y: 0.42, distance: aspect > 1.9 ? 8.2 : aspect > 1.5 ? 8.8 : 9.8 };
  }

  function placeNotes(s: BombStage) {
    const pts = [s.project(0.97, 0.12, 0.2), s.project(-0.42, 0.92, 0.3), s.project(1.05, -0.96, 0.75)];
    pts.forEach((p, i) => {
      const el = notes.current[i];
      if (el) el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
    });
  }

  return (
    <section ref={section} className={`hero grain ${mode === 'static' ? 'is-static' : ''} ${intro ? 'is-in' : ''}`} id="top" aria-labelledby="hero-title">
      <div className="hero__stage">
        <div className="hero__glow" aria-hidden />
        <p className="hero__back display" aria-hidden>Cravings.</p>

        {mode === 'static' && (
          <picture className="hero__poster">
            <img src="/img/products/classic-hero.webp" alt="A glossy hot chocolate bomb with caramel melting down its sides" width={900} height={900} fetchPriority="high" />
          </picture>
        )}
        <canvas ref={canvas} className={`hero__canvas ${ready ? 'is-ready' : ''}`} aria-hidden data-cursor="Drag me" />

        {/* annotations, positioned from 3D space every frame */}
        <div className="hero__notes" aria-hidden style={{ display: mode === '3d' ? undefined : 'none' }}>
          <div className="note note--side" ref={(el) => (notes.current[0] = el)}><i /><span className="mono">Hand-tempered shell</span></div>
          <div className="note note--up" ref={(el) => (notes.current[1] = el)}><i /><span className="mono">Mini marshmallows</span></div>
          <div className="note note--right" ref={(el) => (notes.current[2] = el)}><i /><span className="mono">Caramel coat — melts on contact</span></div>
        </div>

        <div className="hero__front">
          <h1 id="hero-title" className="sr-only">Warning: may cause serious cravings.</h1>
          <div className="hero__warn" aria-hidden>
            <span className="hero__warn-ico">!</span>
            <span className="display">Warning:</span>
          </div>
          <p className="hero__l1 display" aria-hidden><span className="split-line"><span>May cause</span></span></p>
          <p className="hero__l2 display" aria-hidden><span className="split-line"><span className="serif">serious</span></span></p>

          <div className="hero__support">
            <p className="hero__lede">Your next chocolate <span className="serif">obsession</span> starts here.</p>
            <div className="hero__ctas">
              <Magnetic><button className="btn" onClick={() => scrollToId('shop')} data-cursor="Shop">Shop the drop <span className="arrow">→</span></button></Magnetic>
              <Magnetic><button className="btn btn--ghost" onClick={() => scrollToId('build')}>Build your bomb</button></Magnetic>
            </div>
          </div>

          <button className="hero__scroll mono" onClick={() => scrollToId('shop')} aria-label="Skip to the shop">
            <span className="hero__scroll-line" /> {mode === 'static' ? 'Shop now' : mobile ? 'Scroll' : 'Scroll to crack it'}
          </button>
        </div>

        <ol className="hero__chapters" aria-label="How it works">
          {CHAPTERS.map((c, i) => (
            <li key={c.n} className={`hero__ch hero__ch-${i}`}>
              <span className="mono">{c.n} / 03</span>
              <h2 className="display">{c.t}</h2>
              <p>{c.d}</p>
            </li>
          ))}
        </ol>
        <div className="hero__progress" aria-hidden>
          {CHAPTERS.map((c, i) => <span key={c.n}><i className={`hero__dot-${i}`} /></span>)}
        </div>

        <div className="hero__flood" aria-hidden>
          <svg viewBox="0 0 1440 140" preserveAspectRatio="none"><path d="M0 140V70c60-8 80-60 140-60s70 70 130 70 80-50 150-50 60 40 120 40S640 0 720 0s100 80 170 80 70-46 130-46 80 56 150 56 70-60 140-60 70 40 130 40v70z" /></svg>
          <div />
        </div>
      </div>
    </section>
  );
}

void ScrollTrigger;
