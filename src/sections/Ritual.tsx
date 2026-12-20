import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/motion';
import './ritual.css';

const STEPS = [
  { w: 'Heat.', d: 'Warm a mug of milk (dairy or oat) until it just starts to steam.' },
  { w: 'Drop.', d: 'Place the bomb in your empty mug, marshmallow side up.' },
  { w: 'Pour.', d: 'Pour the hot milk over it slowly and watch the shell give way.' },
  { w: 'Stir.', d: 'Marshmallows surface and the cocoa blooms. Give it a good stir.' },
  { w: 'Sip.', d: 'Then text someone about it. That part is mandatory.' },
];

export function Ritual() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.ritual__word').forEach((el, i) => {
        gsap.fromTo(el, { '--w': 75, '--wg': 300, xPercent: i % 2 ? 14 : -14 }, {
          '--w': 100, '--wg': 800, xPercent: 0, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'center 55%', scrub: true },
        });
      });
      gsap.fromTo('.ritual__milk', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top center', end: 'bottom bottom', scrub: true } });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={ref} id="ritual" className="ritual" aria-labelledby="ritual-title">
      <div className="ritual__milk" aria-hidden />
      <header className="ritual__head">
        <p className="mono chapter">The ritual</p>
        <h2 id="ritual-title" className="ritual__h">How to <span className="serif">detonate</span> responsibly</h2>
        <p className="hand ritual__hand" aria-hidden>takes about 90 seconds.<br />the craving lasts longer.</p>
      </header>
      <ol className="ritual__list">
        {STEPS.map((s, i) => (
          <li key={s.w} className={`ritual__step ${i % 2 ? 'is-r' : ''}`}>
            <span className="mono ritual__n">0{i + 1}</span>
            <p className="ritual__word">{s.w}</p>
            <p className="ritual__d">{s.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
