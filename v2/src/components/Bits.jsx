import { useRef, useState } from 'react';
import gsap from 'gsap';
import { Lines } from '../lib/motion';
import { useFinePointer } from '../lib/media';
import Icon from './Icon';

export function SectionHead({ index, eyebrow, title, intro, align = 'left', children }) {
  return (
    <div className={`shead ${align}`}>
      <div className="shead-meta" data-reveal>
        {index && <span className="shead-idx">{index}</span>}
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      </div>
      <Lines className="h2">{title}</Lines>
      {intro && (
        <p className="shead-intro" data-reveal>
          {intro}
        </p>
      )}
      {children}
    </div>
  );
}

export function Magnetic({ children, strength = 0.35 }) {
  const ref = useRef();
  const fine = useFinePointer();
  if (!fine) return children;
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    gsap.to(ref.current, { x: (e.clientX - r.left - r.width / 2) * strength, y: (e.clientY - r.top - r.height / 2) * strength, duration: 0.6, ease: 'power3.out' });
  };
  const leave = () => gsap.to(ref.current, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' });
  return (
    <span ref={ref} className="magnetic" onMouseMove={move} onMouseLeave={leave}>
      {children}
    </span>
  );
}

export function Accordion({ items, open: initial = 0 }) {
  const [open, setOpen] = useState(initial);
  return (
    <div className="acc">
      {items.map(([q, a], i) => (
        <div key={q} className={`acc-item ${open === i ? 'open' : ''}`}>
          <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
            <span>{q}</span>
            <Icon name={open === i ? 'minus' : 'plus'} size={18} />
          </button>
          <div className="acc-body">
            <div>{typeof a === 'string' ? <p>{a}</p> : a}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Marquee({ items }) {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((k) => (
          <div key={k}>
            {items.map((t) => (
              <span key={t}>
                {t}
                <i>✦</i>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
