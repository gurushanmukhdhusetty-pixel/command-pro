import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Icon from './Icon';
import Img from './Img';
import { Monogram, Wordmark } from './Logo';
import { useRates, statusLabel } from '../lib/rates';
import { useStore } from '../lib/store';
import { rupee, timeAgo } from '../lib/format';
import { LINES, PRODUCTS } from '../data/catalog';

function Delta({ c, unit = '' }) {
  if (!c || c.abs === 0) return <span className="delta flat">—</span>;
  const up = c.abs > 0;
  return (
    <span className={`delta ${up ? 'up' : 'down'}`}>
      {up ? '▲' : '▼'} {rupee(Math.abs(c.abs))}
      {unit}
    </span>
  );
}

export function RateStrip() {
  const { rates, change, status, updatedAt, source } = useRates();
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick((x) => x + 1), 20000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="strip">
      <Link to="/rates" viewTransition className={`strip-live ${status}`}>
        <i /> {statusLabel(status)}
      </Link>
      <div className="strip-rates">
        <span>
          Silver 999 <b>{rupee(rates.silver)}/g</b>
        </span>
        <span>
          <b>{rupee(rates.silver * 1000)}/kg</b> <Delta c={change.silver} />
        </span>
        <span>
          Gold 24K <b>{rupee(rates.gold24)}/10g</b> <Delta c={change.gold24 && { abs: change.gold24.abs * 10 }} />
        </span>
        <span>
          22K <b>{rupee(rates.gold22)}/10g</b>
        </span>
        <span className="strip-src">
          {source} · excl. GST · {timeAgo(updatedAt)}
        </span>
      </div>
    </div>
  );
}

function Mega({ open, onClose }) {
  return (
    <div className={`mega ${open ? 'open' : ''}`} onMouseLeave={onClose}>
      <div className="mega-inner">
        {Object.values(LINES).map((l) => (
          <Link key={l.id} to={`/shop/${l.id}`} viewTransition className="mega-card" onClick={onClose}>
            <div className="mega-img">
              <Img id={l.hero} alt={l.name} sizes="300px" />
            </div>
            <small>{l.kicker}</small>
            <b>{l.name}</b>
            <span>{PRODUCTS.filter((p) => p.line === l.id).length} pieces</span>
          </Link>
        ))}
        <div className="mega-links">
          <small>Explore</small>
          <Link to="/shop" viewTransition onClick={onClose}>
            Shop all silver
          </Link>
          <Link to="/trousseau" viewTransition onClick={onClose}>
            Build a bridal trousseau
          </Link>
          <Link to="/gifts" viewTransition onClick={onClose}>
            Gift finder
          </Link>
          <Link to="/bullion" viewTransition onClick={onClose}>
            Coins &amp; bars
          </Link>
          <Link to="/rates#exchange" viewTransition onClick={onClose}>
            Old silver exchange
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Header() {
  const { pathname } = useLocation();
  const { count, setSearchOpen, saved } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [menu, setMenu] = useState(false);
  const overHero = pathname === '/' && !scrolled;
  const closeT = useRef();
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > window.innerHeight * 0.85);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [pathname]);
  useEffect(() => {
    setMenu(false);
    setMega(false);
  }, [pathname]);
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', menu);
  }, [menu]);
  return (
    <>
      <header className={`hdr ${overHero ? 'over' : ''} ${mega ? 'mega-on' : ''}`}>
        <RateStrip />
        <div className="hdr-bar">
          <nav className="hdr-nav">
            <button className={`hdr-link ${mega ? 'on' : ''}`} onMouseEnter={() => (clearTimeout(closeT.current), setMega(true))} onClick={() => setMega((m) => !m)} aria-expanded={mega}>
              Collections
            </button>
            <NavLink to="/shop" viewTransition className="hdr-link" end>
              Shop
            </NavLink>
            <NavLink to="/bullion" viewTransition className="hdr-link">
              Bullion
            </NavLink>
            <NavLink to="/rates" viewTransition className="hdr-link">
              Live rates
            </NavLink>
            <NavLink to="/trousseau" viewTransition className="hdr-link">
              Trousseau
            </NavLink>
          </nav>
          <Link to="/" viewTransition className="hdr-brand" aria-label="Krishna Jewelers home">
            <Monogram size={38} />
            <Wordmark />
          </Link>
          <div className="hdr-tools">
            <NavLink to="/gifts" viewTransition className="hdr-link hide-m">
              Gifts
            </NavLink>
            <NavLink to="/visit" viewTransition className="hdr-link hide-m">
              Visit
            </NavLink>
            <button className="hdr-ico" onClick={() => setSearchOpen(true)} aria-label="Search">
              <Icon name="search" />
            </button>
            <Link to="/saved" viewTransition className="hdr-ico hide-m" aria-label="Saved">
              <Icon name="heart" />
              {saved.length > 0 && <b>{saved.length}</b>}
            </Link>
            <Link to="/bag" viewTransition className="hdr-ico" aria-label="Bag">
              <Icon name="bag" />
              {count > 0 && <b>{count}</b>}
            </Link>
            <button className={`hdr-burger ${menu ? 'x' : ''}`} onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>
              <span />
              <span />
            </button>
          </div>
        </div>
        <Mega open={mega} onClose={() => (closeT.current = setTimeout(() => setMega(false), 120))} />
      </header>
      <MobileMenu open={menu} />
    </>
  );
}

function MobileMenu({ open }) {
  const { rates } = useRates();
  const links = [
    ['/shop/bridal', 'Nizam Bridal'],
    ['/shop/everyday', 'Everyday Silver'],
    ['/shop/home', 'Pooja & Home'],
    ['/shop', 'Shop all'],
    ['/bullion', 'Coins & bars'],
    ['/rates', 'Live rates'],
    ['/trousseau', 'Trousseau builder'],
    ['/gifts', 'Gift finder'],
    ['/visit', 'Visit the store'],
  ];
  return (
    <div className={`mmenu ${open ? 'open' : ''}`} aria-hidden={!open}>
      <nav>
        {links.map(([to, l], i) => (
          <Link key={to} to={to} viewTransition style={{ transitionDelay: open ? `${120 + i * 45}ms` : '0ms' }}>
            <small>{String(i + 1).padStart(2, '0')}</small>
            {l}
          </Link>
        ))}
      </nav>
      <div className="mmenu-foot">
        <span>Silver 999 · {rupee(rates.silver * 1000)}/kg</span>
        <span>Gold 24K · {rupee(rates.gold24)}/10g</span>
      </div>
    </div>
  );
}

export function TabBar() {
  const { count } = useStore();
  const items = [
    ['/', 'Home', 'home'],
    ['/shop', 'Shop', 'grid'],
    ['/rates', 'Rates', 'chart'],
    ['/saved', 'Saved', 'heart'],
    ['/bag', 'Bag', 'bag'],
  ];
  return (
    <nav className="tabbar" aria-label="Primary">
      {items.map(([to, l, ic]) => (
        <NavLink key={to} to={to} end={to === '/'} viewTransition>
          <Icon name={ic} size={21} />
          <span>{l}</span>
          {ic === 'bag' && count > 0 && <b>{count}</b>}
        </NavLink>
      ))}
    </nav>
  );
}
