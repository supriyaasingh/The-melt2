import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PRODUCTS, inr, productImg, type Product } from '../content/products';
import { addToBag } from '../lib/fly';
import './gifting.css';

const SIZES = [
  { n: 4, cols: 2, label: 'The Snack' },
  { n: 6, cols: 3, label: 'The Crew' },
  { n: 9, cols: 3, label: 'The Society' },
];
const PICKS = PRODUCTS.filter((p) => ['classic-lava', 'hazel-havoc', 'ruby-crush', 'espresso-detonator', 'noir-70', 'candy-cane-crush'].includes(p.id));

export function Gifting() {
  const [size, setSize] = useState(SIZES[1]);
  const [slots, setSlots] = useState<(Product | null)[]>(Array(6).fill(null));
  const [note, setNote] = useState('');
  const btn = useRef<HTMLButtonElement>(null);

  const changeSize = (s: (typeof SIZES)[number]) => {
    setSize(s);
    setSlots((prev) => Array.from({ length: s.n }, (_, i) => prev[i] ?? null));
  };
  const addPick = (p: Product) => setSlots((prev) => {
    const i = prev.indexOf(null);
    if (i === -1) return prev;
    const next = [...prev]; next[i] = p; return next;
  });
  const removeAt = (i: number) => setSlots((prev) => prev.map((x, j) => (j === i ? null : x)));
  const surprise = () => setSlots(Array.from({ length: size.n }, (_, i) => PICKS[(i * 5 + 3) % PICKS.length]));

  const filled = slots.filter(Boolean) as Product[];
  const full = filled.length === size.n;
  const raw = filled.reduce((s, p) => s + p.price, 0);
  const price = Math.round(raw * 0.9);

  return (
    <section id="gifting" className="gift grain" aria-labelledby="gift-title">
      <div className="gift__copy">
        <p className="mono chapter">Gifting</p>
        <h2 id="gift-title" className="display gift__h">Gift a <span className="serif">meltdown.</span></h2>
        <p className="gift__lede">Fill a box and write a note. We'll handwrite it and ship the whole thing in melt-proof packaging. Every box is 10% off.</p>

        <div className="gift__sizes" role="radiogroup" aria-label="Box size">
          {SIZES.map((s) => (
            <button key={s.n} role="radio" aria-checked={size.n === s.n} className={size.n === s.n ? 'is-on' : ''} onClick={() => changeSize(s)}>
              <span className="display">{s.n}</span>
              <span className="mono">{s.label}</span>
            </button>
          ))}
        </div>

        <p className="mono gift__step">Tap to fill · {filled.length}/{size.n}</p>
        <div className="gift__picks">
          {PICKS.map((p) => (
            <button key={p.id} onClick={() => addPick(p)} disabled={full} aria-label={`Add ${p.name} to box`}>
              <img src={productImg(p.variant, false, 600)} alt="" width={64} height={64} loading="lazy" />
              <span>{p.name}</span>
            </button>
          ))}
        </div>
        <div className="gift__tools">
          <button className="mono" onClick={surprise}>✦ Surprise me</button>
          <button className="mono" onClick={() => setSlots(Array(size.n).fill(null))}>Clear</button>
        </div>
      </div>

      <div className="gift__box-wrap">
        <div className="gift__box" style={{ ['--cols' as string]: size.cols }}>
          <div className="gift__lid" aria-hidden><span className="display">TMS</span></div>
          <motion.div layout className="gift__tray">
            {slots.map((p, i) => (
              <motion.div layout key={i} className="gift__slot">
                <AnimatePresence>
                  {p && (
                    <motion.button
                      className="gift__bomb"
                      onClick={() => removeAt(i)}
                      aria-label={`Remove ${p.name} from slot ${i + 1}`}
                      initial={{ y: -120, scale: 0.6, rotate: -30, opacity: 0 }}
                      animate={{ y: 0, scale: 1, rotate: 0, opacity: 1 }}
                      exit={{ scale: 0.4, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 15 }}
                    >
                      <img src={productImg(p.variant, false, 600)} alt="" />
                    </motion.button>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </motion.div>
        </div>
        <label className="gift__note">
          <span className="mono">Your note (we'll handwrite it)</span>
          <textarea value={note} maxLength={120} onChange={(e) => setNote(e.target.value)} placeholder="You're the marshmallow to my hot chocolate…" rows={2} className="hand" />
        </label>
        <div className="gift__buy">
          <div>
            {filled.length > 0 && <span className="mono gift__was">{inr(raw)}</span>}
            <span className="display gift__price">{filled.length ? inr(price) : 'Pick ' + size.n}</span>
          </div>
          <button
            ref={btn}
            className="btn"
            disabled={!full}
            onClick={() => addToBag({ id: `box-${size.n}-${filled.map((p) => p.id).join('.')}-${note.length}`, name: `${size.label} gift box (${size.n})`, price, variant: filled[0].variant, meta: note ? `Note: “${note}”` : `${size.n} bombs` }, btn.current, productImg(filled[0].variant, false, 600))}
          >
            {full ? <>Add box to bag <span className="arrow">→</span></> : `Add ${size.n - filled.length} more`}
          </button>
        </div>
      </div>
    </section>
  );
}
