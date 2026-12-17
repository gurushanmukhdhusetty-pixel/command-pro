import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import { useReducedMotion } from './media';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
ScrollTrigger.config({ ignoreMobileResize: true });

const LenisCtx = createContext(null);
export const useLenis = () => useContext(LenisCtx);

export function SmoothScroll({ children }) {
  const reduced = useReducedMotion();
  const [lenis, setLenis] = useState(null);
  useEffect(() => {
    document.documentElement.classList.toggle('motion', !reduced);
    if (reduced) return;
    const l = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), wheelMultiplier: 1 });
    l.on('scroll', ScrollTrigger.update);
    const raf = (time) => l.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    setLenis(l);
    // pause smooth scrolling while a modal / menu / search is open
    const mo = new MutationObserver(() => {
      const c = document.documentElement.classList;
      if (c.contains('modal-open') || c.contains('menu-open') || c.contains('search-open') || c.contains('is-loading')) l.stop();
      else l.start();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => {
      mo.disconnect();
      gsap.ticker.remove(raf);
      l.destroy();
      setLenis(null);
    };
  }, [reduced]);
  return <LenisCtx.Provider value={lenis}>{children}</LenisCtx.Provider>;
}

// Scroll to top on navigation, then let ScrollTrigger re-measure the new page.
export function RouteEffects() {
  const { pathname, hash } = useLocation();
  const lenis = useLenis();
  useEffect(() => {
    if (hash) return;
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    const t = setTimeout(() => ScrollTrigger.refresh(), 350);
    return () => clearTimeout(t);
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

// Headline that rises line-by-line from a mask when it enters the viewport.
export function Lines({ as: Tag = 'h2', className = '', delay = 0, immediate = false, children, ...rest }) {
  const ref = useRef();
  const reduced = useReducedMotion();
  useGSAP(
    () => {
      if (reduced || !ref.current) return;
      const split = SplitText.create(ref.current, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'ln',
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 115,
            duration: 1.25,
            ease: 'expo.out',
            stagger: 0.09,
            delay,
            scrollTrigger: immediate ? undefined : { trigger: ref.current, start: 'top 90%', once: true },
          });
        },
      });
      return () => split.revert();
    },
    { dependencies: [reduced], scope: ref },
  );
  return (
    <Tag ref={ref} className={`lines ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

// Fade-up for every [data-reveal] element, and parallax for [data-speed] images, within a page.
export function usePageMotion(scope, deps = []) {
  const reduced = useReducedMotion();
  useGSAP(
    () => {
      if (reduced) return;
      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 92%',
        once: true,
        onEnter: (els) => gsap.fromTo(els, { y: 46, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1, ease: 'power3.out', stagger: 0.08, overwrite: true }),
      });
      gsap.utils.toArray('[data-speed]').forEach((el) => {
        const s = parseFloat(el.dataset.speed) || 0.15;
        gsap.fromTo(el, { yPercent: -s * 50 }, { yPercent: s * 50, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    },
    { scope, dependencies: [reduced, ...deps] },
  );
}

export function useMeta(title, description) {
  useEffect(() => {
    document.title = title ? `${title} · Krishna Jewelers` : 'Krishna Jewelers · Royal Silver, Hyderabad';
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
}

export { gsap, ScrollTrigger, useGSAP };
