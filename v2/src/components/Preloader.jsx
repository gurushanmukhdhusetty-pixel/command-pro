import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Monogram } from './Logo';
import { useRates } from '../lib/rates';
import { rupee } from '../lib/format';
import { useReducedMotion } from '../lib/media';

// First visit of the session: monogram draws itself while today's silver rate counts up.
export default function Preloader() {
  const { rates } = useRates();
  const reduced = useReducedMotion();
  const ref = useRef();
  const num = useRef();
  const [done, setDone] = useState(() => {
    try {
      return sessionStorage.getItem('vch2.intro') === '1';
    } catch {
      return true;
    }
  });
  useEffect(() => {
    if (done || reduced) {
      window.__vchReady = true;
      window.dispatchEvent(new Event('vch:ready'));
      if (!done) setDone(true);
      return;
    }
    document.documentElement.classList.add('is-loading');
    const counter = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        try {
          sessionStorage.setItem('vch2.intro', '1');
        } catch {
          /* ignore */
        }
        document.documentElement.classList.remove('is-loading');
        setDone(true);
      },
    });
    tl.to(counter, {
      v: rates.silver * 1000,
      duration: 1.6,
      ease: 'power3.out',
      onUpdate: () => num.current && (num.current.textContent = rupee(counter.v)),
    })
      .from('.pre .mono path', { strokeDasharray: 240, strokeDashoffset: 240, duration: 1.4, ease: 'power2.inOut', stagger: 0.15 }, 0)
      .from('.pre .mono text, .pre-caption', { autoAlpha: 0, y: 8, duration: 0.6, stagger: 0.1 }, 0.5)
      .add(() => {
        window.__vchReady = true;
        window.dispatchEvent(new Event('vch:ready'));
      }, 1.85)
      .to(ref.current, { clipPath: 'inset(0 0 100% 0)', duration: 1.05, ease: 'expo.inOut' }, 1.85);
    return () => tl.kill();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (done) return null;
  return (
    <div className="pre" ref={ref} aria-hidden="true">
      <Monogram size={96} />
      <div className="pre-caption">
        <small>Hyderabad silver today</small>
        <b ref={num}>₹0</b>
        <span>per kg · 99.9</span>
      </div>
    </div>
  );
}
