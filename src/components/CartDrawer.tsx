import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart, cartTotal, FREE_SHIPPING } from '../lib/cart';
import { lockScroll } from '../lib/motion';
import { inr, productImg } from '../content/products';
import './cart.css';

export function CartDrawer() {
  const { lines, open, setOpen, setQty, remove } = useCart();
  const total = cartTotal(lines);
  const toFree = Math.max(0, FREE_SHIPPING - total);
  const panel = useRef<HTMLDivElement>(null);
  const [soon, setSoon] = useState(false);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('button, a, input');
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    addEventListener('keydown', key);
    return () => { removeEventListener('keydown', key); prev?.focus(); };
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="cart__scrim" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside
            ref={panel}
            tabIndex={-1}
            className="cart"
            role="dialog"
            aria-modal="true"
            aria-label="Your bag"
            initial={{ x: '104%' }}
            animate={{ x: 0 }}
            exit={{ x: '104%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 32 }}
          >
            <header className="cart__head">
              <h2 className="display">Your <span className="serif">stash</span></h2>
              <button className="cart__close mono" onClick={() => setOpen(false)}>Close ✕</button>
            </header>

            <div className="cart__ship" aria-live="polite">
              <p className="mono">{toFree > 0 ? <>{inr(toFree)} away from free delivery</> : <>Free delivery unlocked ✦</>}</p>
              <div className="cart__meter"><motion.span initial={false} animate={{ scaleX: Math.min(1, total / FREE_SHIPPING) }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} /></div>
            </div>

            {lines.length === 0 ? (
              <div className="cart__empty">
                <p className="display">Nothing<br />melting<br /><span className="serif">yet.</span></p>
                <button className="btn" onClick={() => setOpen(false)}>Find your bomb <span className="arrow">→</span></button>
              </div>
            ) : (
              <ul className="cart__lines">
                <AnimatePresence initial={false}>
                  {lines.map((l) => (
                    <motion.li key={l.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 60 }} className="cart__line">
                      <img src={productImg(l.variant, false, 600)} alt="" width={84} height={84} loading="lazy" />
                      <div>
                        <p className="cart__name">{l.name}</p>
                        {l.meta && <p className="cart__meta mono">{l.meta}</p>}
                        <div className="cart__qty">
                          <button aria-label={`Fewer ${l.name}`} onClick={() => setQty(l.id, l.qty - 1)}>−</button>
                          <span aria-live="polite">{l.qty}</span>
                          <button aria-label={`More ${l.name}`} onClick={() => setQty(l.id, l.qty + 1)}>+</button>
                        </div>
                      </div>
                      <div className="cart__right">
                        <p className="mono">{inr(l.price * l.qty)}</p>
                        <button className="cart__remove mono" onClick={() => remove(l.id)}>Remove</button>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}

            {lines.length > 0 && (
              <footer className="cart__foot">
                <div className="cart__total">
                  <span className="mono">Subtotal</span>
                  <span className="display">{inr(total)}</span>
                </div>
                <button className="btn cart__checkout" onClick={() => setSoon(true)}>
                  Checkout <span className="arrow">→</span>
                </button>
                {soon && <p className="cart__soon" role="status">Checkout is being built next. Your bag is saved on this device.</p>}
                <p className="mono cart__fine">Ships in insulated, melt-proof boxes.</p>
              </footer>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
