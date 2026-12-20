import { Wordmark } from '../components/Wordmark';
import '../components/nav.css';
import './directions.css';

const DIRS = [
  {
    k: 'A', name: 'Molten Noir', mood: 'A dark, cinematic film poster for chocolate.',
    palette: ['#120905', '#2A140B', '#F4E7D4', '#C9893A'], font: 'serif',
    hero: 'One bomb in darkness under a single hard key light. Slow rotation and nothing else.',
    plus: 'Instantly premium. Photographs beautifully.', minus: 'Too polite for Gen-Z. Fights the "WARNING" brand voice.',
  },
  {
    k: 'B', name: 'Sugar Riot', mood: 'Gen-Z maximalism: stickers, warning tape, clashing colour.',
    palette: ['#3B1A0E', '#FF5FA2', '#D4FF3A', '#7FD3FF', '#FFF8EE'], font: 'riot',
    hero: 'The bomb crashes in behind spinning WARNING tape, with sprinkles everywhere.',
    plus: 'Memorable and shareable. Funny.', minus: 'The chocolate stops looking indulgent. Dates fast. Hard to keep checkout calm.',
  },
  {
    k: 'C', name: 'Cocoa Lab', mood: 'Experimental and diagrammatic: chocolate as a precise craft.',
    palette: ['#EFE9DF', '#1B1410', '#FF5B14', '#8B8178'], font: 'mono',
    hero: 'Exploded-view diagram of shell, cocoa and marshmallow, with callouts that draw on scroll.',
    plus: 'Smart and distinctive. Builds trust in the craft.', minus: 'Cold. Nobody craves a diagram.',
  },
];

export default function Directions() {
  return (
    <div className="dirs">
      <header className="dirs__head">
        <Wordmark />
        <p className="mono">Design directions · v1 · Dec 2026</p>
      </header>
      <h1 className="display dirs__h">Three ways to <span className="serif">melt.</span></h1>
      <div className="dirs__grid">
        {DIRS.map((d) => (
          <article key={d.k} className={`dir dir--${d.font}`} style={{ ['--a' as string]: d.palette[0], ['--b' as string]: d.palette[d.palette.length > 4 ? 1 : 2], ['--c' as string]: d.palette[d.palette.length > 4 ? 2 : 3] }}>
            <div className="dir__poster"><span className="dir__k mono">Direction {d.k}</span><p className="dir__word">Warning:<br />may cause<br />cravings</p><span className="dir__ball" /></div>
            <h2 className="display">{d.name}</h2>
            <p className="dir__mood">{d.mood}</p>
            <div className="dir__sw">{d.palette.map((c) => <span key={c} style={{ background: c }} title={c} />)}</div>
            <dl>
              <dt className="mono">Hero</dt><dd>{d.hero}</dd>
              <dt className="mono">Strength</dt><dd>{d.plus}</dd>
              <dt className="mono">Risk</dt><dd>{d.minus}</dd>
            </dl>
          </article>
        ))}
      </div>
      <section className="dirs__pick">
        <p className="mono">Selected</p>
        <h2 className="display">Hot Fudge <span className="serif">Noir</span></h2>
        <p>A's appetite, B's mischief and C's precision. Dark, ad-lit chocolate on cocoa grounds; warning tape, stickers and kinetic type as the voice; mono callouts and chapter numbers as the structure. Full rationale and tokens: <code>docs/01-design-directions.md</code>.</p>
        <div className="dir__sw dir__sw--big">{['#0E0704', '#1A0D07', '#5B2E16', '#F5E9D7', '#FF7A1A', '#D9A441', '#FF4F8B', '#FFC93C'].map((c) => <span key={c} style={{ background: c }}><i className="mono">{c}</i></span>)}</div>
        <a className="btn" href="/">See it live <span className="arrow">→</span></a>
      </section>
    </div>
  );
}
