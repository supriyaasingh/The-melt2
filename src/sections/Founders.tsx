import { motion, type Variants } from 'framer-motion';
import { FOUNDERS } from '../content/founders';
import './founders.css';

/* Pin positions of each founder in the group photo (percent of the image) */
const PINS = [
  { x: 22, y: 74, side: 'l' },
  { x: 44, y: 60, side: 'l' },
  { x: 62, y: 72, side: 'r' },
  { x: 82, y: 84, side: 'r' },
] as const;

const LINE: Variants = {
  out: { y: '105%' },
  in: (i: number) => ({ y: 0, transition: { duration: 1, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] as const } }),
};

export function Founders() {
  return (
    <section id="founders" className="founders" aria-labelledby="founders-title">
      <div className="founders__mast mono" aria-hidden>
        <span>The Melt Society</span><span>Issue 01 — The founders</span><span>p. 04</span>
      </div>

      <motion.h2 id="founders-title" className="founders__h display" initial="out" whileInView="in" viewport={{ once: true, margin: '-10%' }}>
        <span className="split-line"><motion.span variants={LINE} custom={0}>Four friends.</motion.span></span>
        <span className="split-line founders__h2"><motion.span variants={LINE} custom={1}>One chocolate <span className="serif">obsession.</span></motion.span></span>
      </motion.h2>

      <div className="founders__spread">
        <motion.figure className="founders__photo" initial={{ rotate: -6, y: 60, opacity: 0 }} whileInView={{ rotate: -2.5, y: 0, opacity: 1 }} viewport={{ once: true, margin: '-15%' }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}>
          <svg width="0" height="0" aria-hidden style={{ position: 'absolute' }}>
            <clipPath id="blob" clipPathUnits="objectBoundingBox">
              <path d="M.06 .12C.12 .02 .3 .01 .5 .02s.38-.01.44.08c.07.1.05.28.05.44s.04.32-.04.4C.87 1.02.68.98.5.98S.14 1.02.06.92C-.02.82.01.66.01.5S0 .22.06.12z" />
            </clipPath>
          </svg>
          <div className="founders__img">
            <picture>
              <source type="image/webp" srcSet="/img/founders/group-640.webp 640w, /img/founders/group-1024.webp 1024w, /img/founders/group-1536.webp 1536w" sizes="(max-width: 900px) 92vw, 58vw" />
              <img src="/img/founders/group-1024.jpg" alt="The four founders of The Melt Society, smiling together in a selfie outside a building on a sunny day" width={1536} height={1152} loading="lazy" decoding="async" />
            </picture>
          </div>
          <div className="founders__pins">
              {PINS.map((p, i) => (
              <span key={i} className={`founders__pin pin--${p.side}`} style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden>
                <i />
                <span className="hand">{FOUNDERS[i].note}</span>
              </span>
            ))}
          </div>
          <span className="founders__tape" aria-hidden />
          <figcaption className="hand">the founders, mid-selfie ↑</figcaption>
        </motion.figure>

        <div className="founders__story">
          <p className="founders__lede">It started with one question: <span className="serif">how good could a cup of hot chocolate actually get?</span></p>
          <p>That turned into a kitchen full of test batches, a lot of cracked shells and some very honest taste-testers. Now it's The Melt Society: four friends hand-pouring chocolate bombs in small batches, each one made to be dropped, cracked and talked about.</p>
          <p className="mono founders__sig">— Made by hand. Shared on purpose.</p>
        </div>
      </div>

      <ul className="founders__grid">
        {FOUNDERS.map((f, i) => (
          <motion.li key={i} className={`fcard fcard--${f.shape}`} initial={{ y: 80, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, margin: '-10%' }} transition={{ duration: 0.9, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }} tabIndex={0}>
            <div className="fcard__frame">
              <img src={f.img} alt={f.name ? `${f.name}, ${f.role}` : `Founder ${i + 1}, ${f.role}`} width={480} height={600} loading="lazy" />
              <span className="fcard__fav mono">Fave: {f.favourite}</span>
            </div>
            <span className="mono fcard__n">0{i + 1}</span>
            <h3 className="fcard__role display">{f.role}</h3>
            {f.name && <p className="fcard__name serif">{f.name}</p>}
            <p className="fcard__note hand">{f.note}</p>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
