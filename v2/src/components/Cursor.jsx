import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useFinePointer, useReducedMotion } from '../lib/media';

export default function Cursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const dot = useRef();
  const ring = useRef();
  const label = useRef();
  useEffect(() => {
    if (!fine || reduced) return;
    document.documentElement.classList.add('has-cursor');
    const xd = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power3' });
    const yd = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3' });
    const xr = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' });
    const yr = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' });
    const move = (e) => {
      document.documentElement.classList.add('cursor-on');
      xd(e.clientX);
      yd(e.clientY);
      xr(e.clientX);
      yr(e.clientY);
    };
    const over = (e) => {
      const t = e.target.closest?.('[data-cursor], a, button, input, select, textarea, label');
      const txt = t?.dataset?.cursor || '';
      ring.current.classList.toggle('big', !!txt);
      ring.current.classList.toggle('hover', !!t && !txt);
      label.current.textContent = txt;
    };
    const leave = () => ring.current.classList.add('gone');
    const enter = () => ring.current.classList.remove('gone');
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerover', over);
    document.addEventListener('pointerleave', leave);
    document.addEventListener('pointerenter', enter);
    return () => {
      document.documentElement.classList.remove('has-cursor', 'cursor-on');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', over);
      document.removeEventListener('pointerleave', leave);
      document.removeEventListener('pointerenter', enter);
    };
  }, [fine, reduced]);
  if (!fine || reduced) return null;
  return (
    <>
      <div className="cur-dot" ref={dot} />
      <div className="cur-ring" ref={ring}>
        <span ref={label} />
      </div>
    </>
  );
}
