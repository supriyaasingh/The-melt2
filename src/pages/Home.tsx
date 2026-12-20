import { useEffect } from 'react';
import { Nav } from '../components/Nav';
import { Cursor } from '../components/Cursor';
import { CartDrawer } from '../components/CartDrawer';
import { Loader } from '../components/Loader';
import { Tape } from '../components/Tape';
import { Footer } from '../components/Footer';
import { Hero } from '../sections/Hero';
import { ProductWorlds } from '../sections/ProductWorlds';
import { Configurator } from '../sections/Configurator';
import { Ritual } from '../sections/Ritual';
import { Founders } from '../sections/Founders';
import { Gifting } from '../sections/Gifting';
import { Join } from '../sections/Join';
import { Drip } from '../components/Drip';
import { ScrollTrigger, useSmoothScroll } from '../lib/motion';

export default function Home() {
  useSmoothScroll();
  useEffect(() => {
    // refresh pinned sections once fonts & images have settled
    const r = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(r);
    addEventListener('load', r);
    return () => removeEventListener('load', r);
  }, []);
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Loader />
      <Cursor />
      <Nav />
      <CartDrawer />
      <main id="main">
        <Hero />
        <div className="tape-cross" style={{ position: 'relative', zIndex: 7, background: 'var(--cocoa-900)', padding: '1.2rem 0 2.4rem', overflow: 'hidden' }}>
          <Tape items={['Warning: may cause serious cravings', 'Hand-poured in small batches', 'Drop · Crack · Obsess']} tilt={-2.5} />
        </div>
        <ProductWorlds />
        <Configurator />
        <Ritual />
        <Founders />
        <Drip color="var(--paper)" bg="var(--caramel)" />
        <Gifting />
        <Join />
      </main>
      <Footer />
      <p id="live" className="sr-only" aria-live="polite" />
    </>
  );
}
