import { useEffect, useState } from 'react';

export const img = (id, size = 'lg') => `/products/${id}-1${size === 'sm' ? '-sm' : ''}.webp`;
export const srcSet = (id) => `/products/${id}-1-sm.webp 500w, /products/${id}-1.webp 1000w`;

export function useMedia(q) {
  const get = () => typeof window !== 'undefined' && window.matchMedia(q).matches;
  const [m, setM] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
}
export const useIsMobile = () => useMedia('(max-width: 820px)');
export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)');
export const useFinePointer = () => useMedia('(hover: hover) and (pointer: fine)');
