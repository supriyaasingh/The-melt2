import { scrollToId } from '../lib/motion';
import './footer.css';

export function Footer() {
  return (
    <footer className="foot">
      <div className="foot__cols">
        <div>
          <p className="mono foot__k">Shop</p>
          <ul>
            <li><button onClick={() => scrollToId('w-bombs')}>Hot chocolate bombs</button></li>
            <li><button onClick={() => scrollToId('w-coffee')}>Coffee bombs</button></li>
            <li><button onClick={() => scrollToId('w-dark')}>Dark creations</button></li>
            <li><button onClick={() => scrollToId('gifting')}>Gift boxes</button></li>
          </ul>
        </div>
        <div>
          <p className="mono foot__k">Help</p>
          <ul>
            <li><a href="#">Shipping &amp; melt-proof packaging</a></li>
            <li><a href="#">Allergens &amp; ingredients</a></li>
            <li><a href="#">Bulk &amp; corporate orders</a></li>
            <li><a href="#">Contact us</a></li>
          </ul>
        </div>
        <div>
          <p className="mono foot__k">Follow the drip</p>
          <ul>
            <li><a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram ↗</a></li>
            <li><a href="https://youtube.com" target="_blank" rel="noreferrer">YouTube ↗</a></li>
            <li><a href="https://wa.me" target="_blank" rel="noreferrer">WhatsApp ↗</a></li>
          </ul>
        </div>
        <p className="foot__tag hand">made by hand.<br />eaten too fast.</p>
      </div>

      <div className="foot__mark" aria-hidden>
        <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax meet">
          <defs>
            <filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b" /><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" /></filter>
          </defs>
          <g filter="url(#goo)" fill="#FF7A1A">
            <text x="600" y="190" textAnchor="middle" className="foot__svgtext">MELT SOCIETY</text>
            {[90, 210, 330, 420, 560, 700, 790, 930, 1060].map((x, i) => (
              <ellipse key={x} cx={x} cy={200} rx={13} ry={28} className="foot__drop" style={{ animationDelay: `${(i * 0.73) % 3}s`, animationDuration: `${3.2 + (i % 4) * 0.6}s` }} />
            ))}
          </g>
        </svg>
      </div>

      <div className="foot__base mono">
        <span>© {new Date().getFullYear()} The Melt Society</span>
        <span>Contains milk, soy &amp; joy. May contain nuts.</span>
        <a href="/admin">Team login</a>
      </div>
    </footer>
  );
}
