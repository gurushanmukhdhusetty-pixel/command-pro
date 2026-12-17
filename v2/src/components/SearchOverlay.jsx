import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Img from './Img';
import Icon from './Icon';
import { PRODUCTS, BULLION, LINES } from '../data/catalog';
import { useStore } from '../lib/store';
import { useRates } from '../lib/rates';
import { priceProduct } from '../lib/pricing';
import { rupee } from '../lib/format';

const PAGES = [
  ['Today’s silver rate', '/rates', 'Live Hyderabad silver & gold rates, 10-day history'],
  ['Old silver exchange calculator', '/rates#exchange', 'What your old silver is worth today'],
  ['Bridal trousseau builder', '/trousseau', 'Build your wedding set with a live total'],
  ['Gift finder', '/gifts', 'Find the right silver gift in three taps'],
  ['Coins & bars', '/bullion', 'Gold and silver bullion with buyback prices'],
  ['Visit the store', '/visit', 'Address, hours and appointments'],
  ['FAQ & policies', '/faq', 'Hallmarking, exchange, returns, shipping'],
];

function score(q, text) {
  const t = text.toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .reduce((s, w) => (t.includes(w) ? s + (t.startsWith(w) ? 3 : 1) : s - 5), 0);
}

export default function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore();
  const { rates } = useRates();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef();
  const nav = useNavigate();
  useEffect(() => {
    const key = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [setSearchOpen]);
  useEffect(() => {
    if (searchOpen) {
      setQ('');
      setSel(0);
      setTimeout(() => input.current?.focus(), 60);
    }
    document.documentElement.classList.toggle('search-open', searchOpen);
  }, [searchOpen]);
  const results = useMemo(() => {
    const pieces = PRODUCTS.map((p) => ({ kind: 'piece', p, s: q ? score(q, `${p.name} ${p.category} ${LINES[p.line].name} ${p.pieces} ${p.tags.join(' ')}`) : 1 }));
    const bars = BULLION.map((b) => ({ kind: 'bullion', b, s: q ? score(q, `${b.name} ${b.metal} bullion coin bar`) : -1 }));
    const pages = PAGES.map(([t, to, d]) => ({ kind: 'page', t, to, d, s: q ? score(q, `${t} ${d}`) : -1 }));
    return [...pieces, ...bars, ...pages].filter((r) => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 9);
  }, [q]);
  const go = (r) => {
    setSearchOpen(false);
    nav(r.kind === 'piece' ? `/piece/${r.p.id}` : r.kind === 'bullion' ? '/bullion' : r.to, { viewTransition: true });
  };
  if (!searchOpen) return null;
  return (
    <div className="search" onMouseDown={(e) => e.target === e.currentTarget && setSearchOpen(false)}>
      <div className="search-box" role="dialog" aria-label="Search">
        <div className="search-input">
          <Icon name="search" size={22} />
          <input
            ref={input}
            value={q}
            placeholder="Search jhumkas, chokers, kalash, coins…"
            onChange={(e) => (setQ(e.target.value), setSel(0))}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') (e.preventDefault(), setSel((s) => Math.min(results.length - 1, s + 1)));
              if (e.key === 'ArrowUp') (e.preventDefault(), setSel((s) => Math.max(0, s - 1)));
              if (e.key === 'Enter' && results[sel]) go(results[sel]);
            }}
          />
          <kbd>esc</kbd>
        </div>
        <ul className="search-res">
          {results.map((r, i) => (
            <li key={i}>
              <button className={i === sel ? 'on' : ''} onMouseEnter={() => setSel(i)} onClick={() => go(r)}>
                {r.kind === 'page' ? (
                  <span className="sr-ico">
                    <Icon name="arrow" />
                  </span>
                ) : (
                  <span className="sr-img">
                    <Img id={r.kind === 'piece' ? r.p.id : r.b.id} sizes="56px" />
                  </span>
                )}
                <span className="sr-t">
                  <b>{r.kind === 'piece' ? r.p.name : r.kind === 'bullion' ? r.b.name : r.t}</b>
                  <small>{r.kind === 'piece' ? `${LINES[r.p.line].name} · ${r.p.category}` : r.kind === 'bullion' ? 'Bullion' : r.d}</small>
                </span>
                {r.kind === 'piece' && <span className="sr-p">{rupee(priceProduct(r.p, rates.silver).total)}</span>}
              </button>
            </li>
          ))}
          {!results.length && <li className="search-empty">No matches — try “jhumka”, “choker”, “kalash” or “coin”.</li>}
        </ul>
      </div>
    </div>
  );
}
