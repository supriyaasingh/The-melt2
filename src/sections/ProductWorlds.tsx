import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { gsap, prefersReducedMotion, useMedia, useReducedMotion } from '../lib/motion';
import { byCategory, inr, productImg, PRODUCTS, type Product, type SeasonKey } from '../content/products';
import { AddButton } from '../components/AddButton';
import './worlds.css';

const INDEX = [
  { id: 'w-bombs', n: '01', t: 'Hot chocolate bombs' },
  { id: 'w-coffee', n: '02', t: 'Chocolate coffee bombs' },
  { id: 'w-dark', n: '03', t: 'Dark creations' },
  { id: 'w-special', n: '04', t: 'Special editions' },
  { id: 'w-seasonal', n: '05', t: 'Seasonal' },
];

export function ProductWorlds() {
  const wrap = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const wide = useMedia('(min-width: 1024px)');
  const reduced = useReducedMotion();
  const desktop = wide && !reduced; // horizontal pinned track only with full motion

  useEffect(() => {
    if (!desktop || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const t = track.current!;
      const dist = () => t.scrollWidth - innerWidth;
      gsap.to(t, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrap.current,
          start: 'top top',
          end: () => '+=' + dist(),
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
    }, wrap);
    return () => ctx.revert();
  }, [desktop]);

  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (desktop && !prefersReducedMotion()) {
      // map horizontal position to vertical scroll inside the pinned range
      const st = wrap.current!.getBoundingClientRect();
      const offset = el.offsetLeft;
      window.scrollTo({ top: scrollY + st.top + offset, behavior: 'smooth' });
    } else el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section ref={wrap} id="shop" className={`worlds ${desktop ? 'is-h' : 'is-v'}`} aria-label="Shop by world">
      <div ref={track} className="worlds__track">
        <div className="world world--intro grain">
          <p className="mono chapter">The menu</p>
          <h2 className="display worlds__title">
            Five worlds of <span className="serif">bad</span> decisions.
          </h2>
          <ol className="worlds__index">
            {INDEX.map((x) => (
              <li key={x.id}>
                <button onClick={() => jump(x.id)}>
                  <span className="mono">{x.n}</span>
                  <span>{x.t}</span>
                  <span className="worlds__arrow" aria-hidden>→</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="worlds__hint mono" aria-hidden>{desktop ? 'Keep scrolling →' : 'Swipe through ↓'}</p>
        </div>
        <BombsWorld />
        <CoffeeWorld />
        <DarkWorld />
        <SpecialWorld />
        <SeasonalWorld />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 01 BOMBS */
function BombsWorld() {
  const items = byCategory('bombs');
  const [active, setActive] = useState(0);
  const [cracked, setCracked] = useState(false);
  const [hold, setHold] = useState(0);
  const timer = useRef<number>();
  const p = items[active];

  const startHold = () => {
    if (cracked) return setCracked(false);
    const t0 = performance.now();
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / 650);
      setHold(k);
      if (k >= 1) { setCracked(true); setHold(0); return; }
      timer.current = requestAnimationFrame(step);
    };
    timer.current = requestAnimationFrame(step);
  };
  const endHold = () => { if (timer.current) cancelAnimationFrame(timer.current); setHold(0); };

  return (
    <article id="w-bombs" className="world world--bombs grain" aria-labelledby="t-bombs">
      <header className="wb__title">
        <p className="mono chapter">01 — The originals</p>
        <h3 id="t-bombs" className="display">Hot <br className="dk" />choco<span className="wb__hy">-</span><br className="dk" />late <br /><span className="serif">bombs</span></h3>
      </header>

      <div className="wb__stage">
        <div className="wb__halo" aria-hidden />
        <AnimatePresence mode="popLayout">
          <motion.img
            key={p.variant + cracked}
            src={productImg(p.variant, cracked)}
            alt={`${p.name} hot chocolate bomb${cracked ? ', cracked open to show the molten core' : ''}`}
            className="wb__img"
            width={900} height={900}
            loading="lazy"
            initial={{ opacity: 0, scale: cracked ? 1.08 : 0.9, rotate: cracked ? -4 : 6, filter: 'blur(8px)' }}
            animate={{ opacity: 1, scale: 1, rotate: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 1.05, filter: 'blur(8px)' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          />
        </AnimatePresence>
        <button
          className="wb__crack"
          data-cursor={cracked ? 'Seal it' : 'Hold'}
          onPointerDown={startHold}
          onPointerUp={endHold}
          onPointerLeave={endHold}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCracked((c) => !c); } }}
          aria-pressed={cracked}
        >
          <svg viewBox="0 0 100 100" aria-hidden><circle cx="50" cy="50" r="46" pathLength="1" style={{ strokeDashoffset: 1 - hold }} /></svg>
          <span className="mono">{cracked ? 'Reseal' : 'Hold to crack'}</span>
        </button>
        <p className="wb__note hand" aria-hidden>{cracked ? 'molten. told you.' : 'go on, crack it →'}</p>
      </div>

      <ul className="wb__list" role="list">
        {items.map((it, i) => (
          <li key={it.id} className={i === active ? 'is-active' : ''}>
            <button className="wb__row" onClick={() => { setActive(i); setCracked(false); }} aria-pressed={i === active}>
              <span className="mono">0{i + 1}</span>
              <span className="wb__name">{it.name}{it.badge && <em className="mono">{it.badge}</em>}</span>
              <span className="mono wb__price">{inr(it.price)}</span>
            </button>
            <div className="wb__detail">
              <p>{it.tagline}</p>
              <p className="mono wb__notes">{it.notes.join(' · ')}</p>
              <AddButton product={it} label="Add to bag" />
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}

/* ----------------------------------------------------------------- 02 COFFEE */
function CoffeeWorld() {
  const items = byCategory('coffee');
  const [active, setActive] = useState(0);
  return (
    <article id="w-coffee" className="world world--coffee grain" aria-labelledby="t-coffee">
      <div className="wc__cup" aria-hidden>
        <div className="wc__crema" />
        <svg className="wc__steam" viewBox="0 0 200 300">
          {[0, 1, 2].map((i) => <path key={i} d={`M${60 + i * 40} 300 C ${30 + i * 40} 240, ${100 + i * 40} 200, ${60 + i * 40} 140 S ${40 + i * 40} 40, ${70 + i * 40} 0`} style={{ animationDelay: `${i * 0.9}s` }} />)}
        </svg>
        <AnimatePresence mode="popLayout">
          <motion.img key={items[active].id} src={productImg(items[active].variant)} alt={`${items[active].name} chocolate coffee bomb`} className="wc__img" loading="lazy" width={900} height={900}
            initial={{ opacity: 0, y: -60, rotate: -20 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: 40, scale: 0.9 }} transition={{ type: 'spring', stiffness: 120, damping: 16 }} />
        </AnimatePresence>
      </div>
      <div className="wc__copy">
        <p className="mono chapter">02 — Coffee bombs</p>
        <h3 id="t-coffee" className="display">Wake up<br /><span className="serif">&amp;</span> melt.</h3>
        <p className="wc__lede">Espresso, caramel and dark chocolate in one shell. Drop it in hot milk and you have a café drink without the queue.</p>
        <div className="wc__board" role="list" aria-label="Coffee bomb menu">
          {items.map((it, i) => (
            <div role="listitem" key={it.id} className={`wc__item ${i === active ? 'is-active' : ''}`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
              <button className="wc__line" onClick={() => setActive(i)} aria-pressed={i === active}>
                <span className="wc__n">{it.name}</span>
                <span className="wc__dots" aria-hidden />
                <span className="mono">{inr(it.price)}</span>
              </button>
              <p className="wc__desc">{it.tagline} <span className="mono">{it.notes.join(' / ')}</span></p>
              <AddButton product={it} className="wc__add mono" label="Add" />
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------- 03 DARK */
function DarkWorld() {
  const [a, b] = byCategory('dark');
  return (
    <article id="w-dark" className="world world--dark" aria-labelledby="t-dark">
      <div className="wd__grid">
        <header className="wd__head">
          <p className="mono chapter">03 — Dark creations</p>
          <h3 id="t-dark" className="display">Seventy<br />percent<br /><span className="serif">serious.</span></h3>
        </header>
        <figure className="wd__fig">
          <img src={productImg('noir')} alt="Noir 70 dark chocolate bomb with gold leaf" loading="lazy" width={900} height={900} />
          <figcaption className="mono">Fig. 1 — Noir 70, gold leaf, no apologies</figcaption>
        </figure>
        <div className="wd__text">
          <p className="wd__drop">For the ones who take their chocolate <span className="serif">black</span>. Bitter-sweet, low sugar and very glossy. The shell is thin enough to crack on contact and thick enough to make it to your door.</p>
          <dl className="wd__specs">
            <div><dt className="mono">Cocoa</dt><dd>70%</dd></div>
            <div><dt className="mono">Sweetness</dt><dd aria-label="2 out of 5">●●○○○</dd></div>
            <div><dt className="mono">Finish</dt><dd>Long, smoky</dd></div>
            <div><dt className="mono">Pairs with</dt><dd>Oat milk, insomnia</dd></div>
          </dl>
        </div>
        <ul className="wd__products">
          {[a, b].map((p, i) => (
            <li key={p.id}>
              <span className="mono">No. {i + 1}</span>
              <h4 className="display">{p.name}</h4>
              <p>{p.tagline}</p>
              <div className="wd__buy"><span className="mono">{inr(p.price)}</span><AddButton product={p} className="btn btn--sm btn--dark" /></div>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------- 04 SPECIAL */
function SpecialWorld() {
  const items = byCategory('special');
  return (
    <article id="w-special" className="world world--special grain" aria-labelledby="t-special">
      <header className="ws__head">
        <p className="mono chapter">04 — Special editions</p>
        <h3 id="t-special" className="display">Collect<br />them <span className="serif">all.</span></h3>
        <p>Small, numbered drops. When they're gone, they're gone.</p>
      </header>
      <div className="ws__cards">
        {items.map((p, i) => <HoloCard key={p.id} p={p} i={i} />)}
      </div>
      <span className="sticker ws__sticker" aria-hidden>Limited<br />drop</span>
    </article>
  );
}

function HoloCard({ p, i }: { p: Product; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${(0.5 - y) * 16}deg`);
    el.style.setProperty('--ry', `${(x - 0.5) * 18}deg`);
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
  };
  const leave = () => { const el = ref.current!; el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); };
  return (
    <div className="holo" style={{ ['--tilt' as string]: `${[-4, 3, -2][i]}deg` }}>
      <div ref={ref} className="holo__card" onPointerMove={move} onPointerLeave={leave} data-cursor="Collect">
        <div className="holo__top mono"><span>{p.edition}</span><span>TMS/SE</span></div>
        <img src={productImg(p.variant, false, 600)} alt={`${p.name} special edition bomb`} loading="lazy" width={600} height={600} />
        <h4 className="display">{p.name}</h4>
        <p className="holo__tag">{p.tagline}</p>
        <div className="holo__foot"><span className="mono">{inr(p.price)}</span><AddButton product={p} className="btn btn--sm btn--dark" /></div>
        <div className="holo__sheen" aria-hidden />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- 05 SEASONAL */
const SEASONS: { k: SeasonKey; t: string; line: string }[] = [
  { k: 'winter', t: 'Winter', line: 'Snow day, sorted.' },
  { k: 'festive', t: 'Festive', line: 'Lights, sparkle, melt.' },
  { k: 'summer', t: 'Summer', line: 'Mango season meets chocolate season.' },
];

function SeasonalWorld() {
  const m = new Date().getMonth();
  const initial: SeasonKey = m === 9 || m === 10 ? 'festive' : m >= 2 && m <= 6 ? 'summer' : 'winter';
  const [season, setSeason] = useState<SeasonKey>(initial);
  const p = PRODUCTS.find((x) => x.season === season)!;
  const s = SEASONS.find((x) => x.k === season)!;
  return (
    <article id="w-seasonal" className={`world world--seasonal season--${season}`} aria-labelledby="t-seasonal">
      <div className="wss__fx" aria-hidden>{Array.from({ length: 28 }).map((_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 7) * -1.3}s`, animationDuration: `${6 + (i % 5)}s` }} />)}</div>
      <header className="wss__head">
        <p className="mono chapter">05 — Seasonal</p>
        <h3 id="t-seasonal" className="display">Right<br /><span className="serif">now</span></h3>
        <div className="wss__tabs" role="tablist" aria-label="Season">
          {SEASONS.map((x) => (
            <button key={x.k} role="tab" aria-selected={season === x.k} className={season === x.k ? 'is-on' : ''} onClick={() => setSeason(x.k)}>
              {season === x.k && <motion.span layoutId="season-pill" className="wss__pill" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span>{x.t}</span>
            </button>
          ))}
        </div>
      </header>
      <div className="wss__stage" role="tabpanel">
        <AnimatePresence mode="wait">
          <motion.div key={season} className="wss__product" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
            <img src={productImg(p.variant)} alt={`${p.name} seasonal bomb`} loading="lazy" width={900} height={900} />
            <div className="wss__info">
              <p className="wss__big display">{p.name}</p>
              <p className="wss__line serif">{s.line}</p>
              <p className="mono">{p.notes.join(' · ')}</p>
              <div className="wss__buy"><span className="display">{inr(p.price)}</span><AddButton product={p} className="btn" label="Add to bag" /></div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </article>
  );
}
