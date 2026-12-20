import { prefersReducedMotion } from './motion';
import { useCart, type CartLine } from './cart';

/** Adds to the bag with a "chocolate flies into the bag" arc animation. */
export function addToBag(line: Omit<CartLine, 'qty'>, from?: HTMLElement | null, img?: string) {
  const cart = useCart.getState();
  const bag = document.querySelector<HTMLElement>('.nav__bag');
  if (!from || !bag || !img || prefersReducedMotion()) {
    cart.add(line);
    announce(`${line.name} added to your bag`);
    return;
  }
  const a = from.getBoundingClientRect();
  const b = bag.getBoundingClientRect();
  const el = document.createElement('img');
  el.src = img;
  el.alt = '';
  Object.assign(el.style, { position: 'fixed', left: `${a.left + a.width / 2 - 50}px`, top: `${a.top + a.height / 2 - 50}px`, width: '100px', height: '100px', zIndex: '999', pointerEvents: 'none', objectFit: 'contain' });
  document.body.appendChild(el);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const anim = el.animate(
    [
      { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 160}px) scale(.8) rotate(160deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.18) rotate(320deg)`, opacity: 0.6 },
    ],
    { duration: 850, easing: 'cubic-bezier(.5,0,.3,1)' },
  );
  anim.onfinish = () => {
    el.remove();
    cart.add(line);
    announce(`${line.name} added to your bag`);
  };
}

function announce(msg: string) {
  const live = document.getElementById('live');
  if (live) {
    live.textContent = '';
    setTimeout(() => (live.textContent = msg), 30);
  }
}
