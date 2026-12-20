import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { BombStage } from '../three/BombStage';
import type { BombVariant, Topping } from '../three/variants';
import { deviceTier, prefersReducedMotion } from '../lib/motion';
import { addToBag } from '../lib/fly';
import { inr, productImg } from '../content/products';
import './configurator.css';

type Opt = { k: string; label: string; swatch: string; price: number };
const SHELLS: (Opt & { shell: string; inner: string; rough: number })[] = [
  { k: 'dark', label: 'Dark', swatch: '#2a1208', price: 0, shell: '#2e150a', inner: '#4a2412', rough: 0.22 },
  { k: 'milk', label: 'Milk', swatch: '#7a4422', price: 0, shell: '#6b3a1c', inner: '#8a5230', rough: 0.22 },
  { k: 'white', label: 'White', swatch: '#e6d3b6', price: 20, shell: '#e6d3b6', inner: '#f3e6d2', rough: 0.4 },
  { k: 'ruby', label: 'Ruby', swatch: '#b03f62', price: 40, shell: '#b03f62', inner: '#d47592', rough: 0.34 },
];
const DRIZZLES: (Opt & { coat: string | null; metal?: number })[] = [
  { k: 'caramel', label: 'Caramel', swatch: '#b06a2c', price: 20, coat: '#9a521f' },
  { k: 'white', label: 'White', swatch: '#fff1e2', price: 20, coat: '#fff1e2' },
  { k: 'dark', label: 'Dark', swatch: '#2a120a', price: 20, coat: '#24100a' },
  { k: 'gold', label: 'Gold', swatch: 'linear-gradient(135deg,#f7d77c,#b07a1c)', price: 60, coat: '#e3a83c', metal: 0.55 },
  { k: 'none', label: 'Naked', swatch: 'transparent', price: 0, coat: null },
];
const TOPPINGS: (Opt & { t: Topping; colors: string[] })[] = [
  { k: 'marsh', label: 'Marshmallow', swatch: '#fff6ea', price: 0, t: 'marshmallow', colors: ['#fff6ea', '#ffe3d1'] },
  { k: 'sprinkles', label: 'Sprinkles', swatch: 'conic-gradient(#ffc93c 0 25%,#7fd3ff 0 50%,#ff4f8b 0 75%,#fff 0)', price: 20, t: 'sprinkles', colors: ['#ffc93c', '#7fd3ff', '#fff6ea', '#ff4f8b'] },
  { k: 'gold', label: 'Gold leaf', swatch: 'linear-gradient(135deg,#f7d77c,#b07a1c)', price: 60, t: 'gold', colors: ['#e7b44f'] },
  { k: 'beans', label: 'Coffee beans', swatch: '#3a1e10', price: 30, t: 'beans', colors: ['#2a150b'] },
  { k: 'dust', label: 'Cocoa dust', swatch: '#8a5230', price: 0, t: 'dust', colors: ['#c8925a'] },
];
const CORES: (Opt & { filling: string; glow: string })[] = [
  { k: 'cocoa', label: 'Classic cocoa', swatch: '#4a200c', price: 0, filling: '#4a200c', glow: '#ff6a1a' },
  { k: 'espresso', label: 'Espresso', swatch: '#24120a', price: 40, filling: '#2a140a', glow: '#ff8a3a' },
  { k: 'caramel', label: 'Salted caramel', swatch: '#c47a2c', price: 40, filling: '#6a3410', glow: '#ffae2a' },
  { k: 'hazel', label: 'Hazelnut', swatch: '#8a5230', price: 40, filling: '#5a2a10', glow: '#ff7a1a' },
];
const BASE = 249;

export function Configurator() {
  const [shell, setShell] = useState(SHELLS[0]);
  const [drizzle, setDrizzle] = useState(DRIZZLES[0]);
  const [topping, setTopping] = useState(TOPPINGS[0]);
  const [core, setCore] = useState(CORES[0]);
  const [peek, setPeek] = useState(false);
  const [has3d, setHas3d] = useState<boolean | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<BombStage | null>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const peekTarget = useRef(0);

  const variant: BombVariant = useMemo(() => ({
    shell: shell.shell, shellRoughness: shell.rough, inner: shell.inner,
    coat: drizzle.coat, coatRoughness: 0.15, coatMetal: drizzle.metal,
    filling: core.filling, glow: core.glow,
    topping: topping.t, toppingColors: topping.colors, floaters: core.k === 'espresso' ? 'beans' : 'marshmallow',
  }), [shell, drizzle, topping, core]);

  const price = BASE + shell.price + drizzle.price + topping.price + core.price;
  const name = `${shell.label} ${drizzle.k === 'none' ? '' : drizzle.label + ' '}${core.label.split(' ').pop()} bomb`.replace(/\s+/g, ' ');

  // lazy-boot 3D when the section approaches the viewport
  useEffect(() => {
    let disposed = false;
    let raf = 0;
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) { stage.current?.stop(); return; }
      if (stage.current) { stage.current.start(); return; }
      const mod = await import('../three/BombStage');
      if (disposed) return;
      if (!mod.webglAvailable() || prefersReducedMotion()) { setHas3d(false); return; }
      const s = new mod.BombStage(canvas.current!, { variant, quality: deviceTier(), draggable: true, framing: { x: 0, y: 0.45, distance: innerWidth < 1024 ? 10.5 : 9.6 } });
      s.melt = 1;
      stage.current = s;
      setHas3d(true);
      s.start();
      const ease = () => {
        s.progress += (peekTarget.current - s.progress) * 0.08;
        raf = requestAnimationFrame(ease);
      };
      ease();
    }, { rootMargin: '300px' });
    io.observe(section.current!);
    return () => { disposed = true; io.disconnect(); cancelAnimationFrame(raf); stage.current?.dispose(); stage.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { stage.current?.setVariant(variant); }, [variant]);
  useEffect(() => { peekTarget.current = peek ? 0.52 : 0; }, [peek]);

  const fallback = productImg(shell.k === 'ruby' ? 'ruby' : shell.k === 'white' ? 'winter' : drizzle.k === 'gold' ? 'diwali' : 'classic', peek);

  return (
    <section ref={section} id="build" className="build grain" aria-labelledby="build-title">
      <div className="build__viewer">
        <p className="mono chapter build__chapter">Build-a-bomb</p>
        <h2 id="build-title" className="display build__title">Build your<br />own <span className="serif">meltdown</span></h2>
        <div className="build__plate" aria-hidden />
        <canvas ref={canvas} className={`build__canvas ${has3d ? 'is-on' : ''}`} data-cursor="Drag" aria-label="3D preview of your custom bomb. Drag to rotate." role="img" />
        {has3d === false && <img className="build__fallback" src={fallback} alt="Preview of your custom bomb" />}
        <div className="build__hud">
          <span className="mono">{has3d ? '↔ Drag to spin' : 'Preview'}</span>
          <button className={`build__peek mono ${peek ? 'is-on' : ''}`} onClick={() => setPeek((p) => !p)} aria-pressed={peek}>
            <span className="build__switch" aria-hidden><i /></span> Peek inside
          </button>
        </div>
      </div>

      <div className="build__panel">
        <Group n="01" title="Shell" opts={SHELLS} value={shell.k} onChange={(k) => setShell(SHELLS.find((x) => x.k === k)!)} />
        <Group n="02" title="Drizzle" opts={DRIZZLES} value={drizzle.k} onChange={(k) => setDrizzle(DRIZZLES.find((x) => x.k === k)!)} />
        <Group n="03" title="On top" opts={TOPPINGS} value={topping.k} onChange={(k) => setTopping(TOPPINGS.find((x) => x.k === k)!)} />
        <Group n="04" title="Molten core" opts={CORES} value={core.k} onChange={(k) => setCore(CORES.find((x) => x.k === k)!)} />

        <div className="build__summary">
          <div>
            <p className="mono">Your creation</p>
            <AnimatePresence mode="wait">
              <motion.p key={name} className="build__name" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>{name}</motion.p>
            </AnimatePresence>
          </div>
          <div className="build__buy">
            <motion.span key={price} className="display build__price" initial={{ scale: 1.25, color: '#ff7a1a' }} animate={{ scale: 1, color: '#1a0d07' }}>{inr(price)}</motion.span>
            <button
              ref={addRef}
              className="btn btn--dark"
              onClick={() => addToBag(
                { id: `custom-${shell.k}-${drizzle.k}-${topping.k}-${core.k}`, name, price, variant: shell.k === 'ruby' ? 'ruby' : shell.k === 'white' ? 'winter' : 'classic', meta: `${shell.label} · ${drizzle.label} · ${topping.label} · ${core.label}` },
                addRef.current, productImg('classic', false, 600))}
            >
              Add to bag <span className="arrow">+</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Group({ n, title, opts, value, onChange }: { n: string; title: string; opts: Opt[]; value: string; onChange: (k: string) => void }) {
  return (
    <fieldset className="build__group">
      <legend><span className="mono">{n}</span> {title}</legend>
      <div className="build__opts">
        {opts.map((o) => (
          <label key={o.k} className={`build__opt ${value === o.k ? 'is-on' : ''}`}>
            <input type="radio" name={title} value={o.k} checked={value === o.k} onChange={() => onChange(o.k)} />
            <span className="build__sw" style={{ background: o.swatch }} aria-hidden />
            <span>{o.label}</span>
            {o.price > 0 && <span className="mono build__plus">+{o.price}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
