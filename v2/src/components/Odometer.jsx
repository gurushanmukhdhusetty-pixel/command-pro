import { useEffect, useRef, useState } from 'react';
import { rupee } from '../lib/format';

// Rolling-digit number. Digits spin into place when first seen and whenever the value changes.
export default function Odometer({ value, format = rupee, className = '' }) {
  const ref = useRef();
  const [shown, setShown] = useState(false);
  const str = format(value);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setShown(true), io.disconnect()), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const chars = [...str];
  return (
    <span ref={ref} className={`odo ${className}`} aria-label={str} role="text">
      {chars.map((ch, i) => {
        const key = chars.length - i;
        if (!/\d/.test(ch))
          return (
            <span key={`s${key}`} className="odo-s" aria-hidden="true">
              {ch}
            </span>
          );
        const d = shown ? +ch : 0;
        return (
          <span key={`d${key}`} className="odo-d" aria-hidden="true">
            <span className="odo-col" style={{ transform: `translateY(${-d * 10}%)`, transitionDelay: `${(chars.length - i) * 35}ms` }}>
              {'0123456789'.split('').map((n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
