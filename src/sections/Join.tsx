import { useState } from 'react';
import { motion } from 'framer-motion';
import { Tape } from '../components/Tape';
import './join.css';

export function Join() {
  const [state, setState] = useState<'idle' | 'done'>('idle');
  const [email, setEmail] = useState('');
  return (
    <section className="join" aria-labelledby="join-title">
      <Tape items={['Members get first dibs', 'Secret flavours', 'Birthday bomb on us', 'No spam, only chocolate']} tone="ruby" tilt={2} speed={30} />
      <div className="join__in">
        <h2 id="join-title" className="display join__h">Join the<br /><span className="serif">society.</span></h2>
        <div className="join__form-wrap">
          <p className="join__lede">Drops sell out fast. Members hear first, get the occasional secret flavour, and get a free bomb on their birthday.</p>
          {state === 'done' ? (
            <motion.p className="join__done display" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} role="status">You're in. <span className="serif">Welcome.</span></motion.p>
          ) : (
            <form className="join__form" onSubmit={(e) => { e.preventDefault(); if (email.includes('@')) setState('done'); }}>
              <label htmlFor="join-email" className="sr-only">Email address</label>
              <input id="join-email" type="email" required placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              <button className="btn" type="submit">Join <span className="arrow">→</span></button>
            </form>
          )}
          <p className="mono join__fine">Unsubscribe any time. We'd be sad, but we'd get it.</p>
        </div>
      </div>
    </section>
  );
}
