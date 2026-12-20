import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart, cartCount } from '../lib/cart';
import { lockScroll, scrollToId } from '../lib/motion';
import { Wordmark } from './Wordmark';
import './nav.css';

const LINKS = [
  { id: 'shop', label: 'Shop', n: '01' },
  { id: 'build', label: 'Build a bomb', n: '02' },
  { id: 'ritual', label: 'The ritual', n: '03' },
  { id: 'founders', label: 'Our story', n: '04' },
  { id: 'gifting', label: 'Gifting', n: '05' },
];

export function Nav() {
  const lines = useCart((s) => s.lines);
  const pulse = useCart((s) => s.pulse);
  const setOpen = useCart((s) => s.setOpen);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const count = cartCount(lines);

  useEffect(() => {
    let last = scrollY;
    const on = () => {
      const y = scrollY;
      setScrolled(y > 40);
      setHidden(y > last && y > 600);
      last = y;
    };
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    lockScroll(menu);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [menu]);

  const go = (id: string) => {
    setMenu(false);
    setTimeout(() => scrollToId(id), menu ? 350 : 0);
  };

  return (
    <>
      <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${hidden && !menu ? 'is-hidden' : ''} ${menu ? 'is-menu' : ''}`}>
        <a href="/" className="nav__brand" aria-label="The Melt Society — home">
          <Wordmark />
        </a>
        <nav className="nav__links" aria-label="Primary">
          {LINKS.slice(0, 4).map((l) => (
            <button key={l.id} onClick={() => go(l.id)} className="nav__link">
              <span className="nav__link-in" data-text={l.label}>{l.label}</span>
            </button>
          ))}
        </nav>
        <div className="nav__right">
          <button className="nav__bag" onClick={() => setOpen(true)} aria-label={`Open bag, ${count} item${count === 1 ? '' : 's'}`}>
            <span className="mono">Bag</span>
            <motion.span key={pulse} className="nav__count" initial={{ scale: pulse ? 1.6 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }}>
              {count}
            </motion.span>
          </button>
          <button className="nav__burger" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="menu" aria-label={menu ? 'Close menu' : 'Open menu'}>
            <span /><span />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div
            id="menu"
            className="menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: 'inset(0 0 100% 0 round 0 0 50% 50%)' }}
            animate={{ clipPath: 'inset(0 0 0% 0 round 0 0 0% 0%)' }}
            exit={{ clipPath: 'inset(0 0 100% 0 round 0 0 50% 50%)' }}
            transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
          >
            <ul className="menu__list">
              {LINKS.map((l, i) => (
                <motion.li key={l.id} initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '110%' }} transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
                  <button onClick={() => go(l.id)} className="menu__link">
                    <span className="mono">{l.n}</span>
                    <span className="display">{l.label}</span>
                  </button>
                </motion.li>
              ))}
            </ul>
            <div className="menu__foot mono">
              <span>Hand-made in small batches</span>
              <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram ↗</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
