import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Img from '../components/Img';
import Icon from '../components/Icon';
import Odometer from '../components/Odometer';
import PriceDecoded from '../components/PriceDecoded';
import RateChart from '../components/RateChart';
import { SectionHead, Magnetic, Marquee } from '../components/Bits';
import { Lines, usePageMotion, useMeta, gsap, useGSAP, ScrollTrigger } from '../lib/motion';
import { useRates, statusLabel } from '../lib/rates';
import { priceProduct, priceBullion } from '../lib/pricing';
import { rupee, rupee2, timeAgo } from '../lib/format';
import { useIsMobile, useReducedMotion } from '../lib/media';
import { LINES, PRODUCTS, BULLION, byId } from '../data/catalog';
import { STORE } from '../config';

const Vault = lazy(() => import('../gl/Vault'));
const HERO_ID = 'mandala-oxidised-bridal-set';
const VAULT_IDS = ['darpan-mirror-bridal-set', 'lakshmi-temple-choker-set', 'ghungroo-collar-jhumka-set', 'peacock-pendant-long-set', 'rajwadi-choker-tikka-cuff', 'black-bead-choker-earchain-set', 'noor-mirror-choker', 'mirror-hasli-jhumka-set', 'kahani-story-choker', 'peacock-long-haaram-set', 'banjara-tribal-choker', 'mandala-pendant-chain'];
const DECODE_IDS = ['darpan-mirror-bridal-set', 'charminar-oxidised-jhumkas', 'everyday-choker-jhumka-set', 'ashtalakshmi-kalash', 'haath-phool-ring-chain'];
const ARCH = 'M650 830 V560 C650 470 716 418 800 366 C884 418 950 470 950 560 V830 Z';

function useReady() {
  const [ready, setReady] = useState(() => !!window.__vchReady);
  useEffect(() => {
    if (ready) return;
    const on = () => setReady(true);
    window.addEventListener('vch:ready', on, { once: true });
    return () => window.removeEventListener('vch:ready', on);
  }, [ready]);
  return ready;
}

function Hero() {
  const ref = useRef();
  const ready = useReady();
  const reduced = useReducedMotion();
  const { rates, status } = useRates();
  useGSAP(
    () => {
      if (reduced) return;
      gsap.set('.hero-img', { scale: 1.28 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top top', end: '+=120%', scrub: 0.8, pin: true, anticipatePin: 1 } });
      tl.to('.arch-hole, .arch-line', { scale: 9.5, svgOrigin: '800 600', ease: 'power2.in' }, 0)
        .to('.hero-img', { scale: 1, ease: 'none' }, 0)
        .to('.hero-copy', { yPercent: -60, autoAlpha: 0, ease: 'power1.in', duration: 0.45 }, 0)
        .to('.hero-foot', { autoAlpha: 0, duration: 0.2 }, 0)
        .fromTo('.hero-after', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.25 }, 0.75);
    },
    { scope: ref, dependencies: [reduced] },
  );
  return (
    <section className="hero" ref={ref}>
      <div className="hero-img">
        <Img id={HERO_ID} alt="Mandala oxidised bridal set by Krishna Jewelers" sizes="100vw" eager />
      </div>
      <svg className="hero-mask" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <mask id="arch-mask" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="9600" height="9000">
            <rect x="-4000" y="-4000" width="9600" height="9000" fill="white" />
            <path className="arch-hole" d={ARCH} fill="black" />
          </mask>
        </defs>
        <rect x="-4000" y="-4000" width="9600" height="9000" className="mask-fill" mask="url(#arch-mask)" />
        <path className="arch-line" d={ARCH} fill="none" vectorEffect="non-scaling-stroke" transform="translate(800 598) scale(1.06) translate(-800 -598)" />
      </svg>
      <div className="hero-copy">
        <p className="eyebrow">Royal silver · Hyderabad</p>
        <Lines as="h1" className="hero-title" immediate key={ready ? 'r' : 'w'} style={{ visibility: ready ? 'visible' : 'hidden' }}>
          Silver, the way <em>Hyderabad</em> wears it
        </Lines>
      </div>
      <div className="hero-foot">
        <Link to="/rates" viewTransition className={`hero-rate ${status}`}>
          <i />
          <span>
            Silver 999 today <b>{rupee(rates.silver * 1000)}</b>/kg
          </span>
          <small>{statusLabel(status)}</small>
        </Link>
        <span className="hero-scroll">
          Scroll to enter <i />
        </span>
      </div>
      <div className="hero-after">
        <p>Bridal sets, everyday pieces and pooja silver — priced live on the Hyderabad rate.</p>
        <Magnetic>
          <Link to="/shop" viewTransition className="btn btn-light">
            Enter the collection
          </Link>
        </Magnetic>
      </div>
    </section>
  );
}

function RateBand() {
  const { rates, change, history, status, source, updatedAt } = useRates();
  const pts = useMemo(() => [...history.silver].reverse().map((r) => ({ v: r.kg, label: r.date.replace(/, \d{4}$/, '') })), [history.silver]);
  const Chg = ({ c, mult = 1 }) =>
    c ? (
      <span className={`chg ${c.abs > 0 ? 'up' : c.abs < 0 ? 'down' : ''}`}>
        {c.abs > 0 ? '▲' : c.abs < 0 ? '▼' : '•'} {rupee(Math.abs(c.abs * mult))} · {Math.abs(c.pct).toFixed(2)}%
      </span>
    ) : (
      <span className="chg">vs yesterday</span>
    );
  return (
    <section className="sec rateband">
      <div className="wrap rb-grid">
        <SectionHead index="01" eyebrow="The market, live" title={<>Today’s silver, <em>to the rupee</em></>} intro={`Every price on this site moves with the Hyderabad silver and gold rate — ${source}. Updated ${timeAgo(updatedAt)}.`}>
          <Link to="/rates" viewTransition className="link-arrow" data-reveal>
            Full rate board &amp; exchange calculator <Icon name="arrow" size={16} />
          </Link>
        </SectionHead>
        <div className="rb-board" data-reveal>
          <div className="rb-cell big">
            <small>
              Silver 999 · per kg <span className={`pill ${status}`}>{statusLabel(status)}</span>
            </small>
            <Odometer value={rates.silver * 1000} />
            <Chg c={change.silver} />
          </div>
          <div className="rb-cell">
            <small>Silver 999 · per gram</small>
            <Odometer value={rates.silver} format={rupee2} />
          </div>
          <div className="rb-cell">
            <small>Silver 92.5 · per gram</small>
            <Odometer value={rates.silver * 0.925} format={rupee2} />
          </div>
          <div className="rb-cell">
            <small>Gold 24K · per 10 g</small>
            <Odometer value={rates.gold24} />
            <Chg c={change.gold24} mult={10} />
          </div>
          <div className="rb-cell">
            <small>Gold 22K · per 10 g</small>
            <Odometer value={rates.gold22} />
          </div>
          <div className="rb-chart">
            <small>Silver · last {pts.length || 10} days · ₹ per kg</small>
            <RateChart points={pts} height={210} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Houses() {
  const ref = useRef();
  const track = useRef();
  const mobile = useIsMobile();
  const reduced = useReducedMotion();
  const { rates } = useRates();
  useGSAP(
    () => {
      if (mobile || reduced) return;
      const dist = () => track.current.scrollWidth - window.innerWidth;
      gsap.to(track.current, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top top', end: () => `+=${dist()}`, scrub: 0.6, pin: true, invalidateOnRefresh: true, anticipatePin: 1 },
      });
    },
    { scope: ref, dependencies: [mobile, reduced] },
  );
  return (
    <section className="sec houses" ref={ref}>
      <div className="houses-track" ref={track}>
        <div className="house-intro">
          <span className="shead-idx">02</span>
          <p className="eyebrow">Three houses of silver</p>
          <h2 className="h2">
            From the <em>mandap</em> to the pooja room
          </h2>
          <p className="muted">One standard of craft, three ways to wear and keep it.{!mobile && ' Keep scrolling →'}</p>
        </div>
        {Object.values(LINES).map((l, i) => {
          const items = PRODUCTS.filter((p) => p.line === l.id);
          const from = Math.min(...items.map((p) => priceProduct(p, rates.silver).total));
          return (
            <Link key={l.id} to={`/shop/${l.id}`} viewTransition className="house" data-cursor="Explore">
              <div className="house-img">
                <Img id={l.hero} alt={l.name} sizes="(max-width: 820px) 90vw, 40vw" />
              </div>
              <div className="house-cap">
                <span className="house-n">0{i + 1}</span>
                <small>{l.kicker}</small>
                <h3>{l.name}</h3>
                <p>{l.tagline}</p>
                <span className="house-meta">
                  {items.length} pieces · from {rupee(from)}
                </span>
              </div>
            </Link>
          );
        })}
        <Link to="/shop" viewTransition className="house-end" data-cursor="Shop">
          <span>Shop all</span>
          <b>{PRODUCTS.length}</b>
          <span>pieces</span>
          <Icon name="arrow" size={36} stroke={1} />
        </Link>
      </div>
    </section>
  );
}

function VaultSection() {
  const ref = useRef();
  const progress = useRef(0);
  const mobile = useIsMobile();
  const reduced = useReducedMotion();
  const nav = useNavigate();
  const { rates } = useRates();
  const items = useMemo(() => VAULT_IDS.map(byId).filter(Boolean), []);
  const [focus, setFocus] = useState(0);
  const [webgl] = useState(() => {
    try {
      return !!document.createElement('canvas').getContext('webgl2');
    } catch {
      return false;
    }
  });
  const gl = webgl && !mobile;
  useGSAP(
    () => {
      if (!gl || reduced) return;
      ScrollTrigger.create({ trigger: ref.current, start: 'top top', end: '+=180%', pin: true, scrub: true, onUpdate: (self) => (progress.current = self.progress) });
    },
    { scope: ref, dependencies: [gl, reduced] },
  );
  const f = items[focus];
  return (
    <section className={`sec vault dark ${gl ? 'is-gl' : ''}`} ref={ref}>
      <div className="vault-head wrap">
        <div>
          <span className="shead-idx">03</span>
          <p className="eyebrow">The Vault</p>
          <h2 className="h2">
            Signature <em>pieces</em>
          </h2>
        </div>
        <p className="muted">{gl ? 'Drag or scroll to turn the vault · click a piece to open it' : 'Swipe through our signature oxidised silver'}</p>
      </div>
      {gl ? (
        <>
          <Suspense fallback={<div className="vault-gl" />}>
            <Vault items={items} progressRef={progress} onFocus={setFocus} onPick={(id) => nav(`/piece/${id}`, { viewTransition: true })} />
          </Suspense>
          {f && (
            <div className="vault-cap wrap" key={f.id}>
              <span className="vault-idx">
                {String(focus + 1).padStart(2, '0')} / {items.length}
              </span>
              <Link to={`/piece/${f.id}`} viewTransition className="vault-name">
                {f.name}
              </Link>
              <span className="vault-price">{rupee(priceProduct(f, rates.silver).total)}</span>
            </div>
          )}
        </>
      ) : (
        <div className="snap wrap">
          {items.map((p) => (
            <Link key={p.id} to={`/piece/${p.id}`} viewTransition className="snap-card">
              <Img id={p.id} alt={p.name} sizes="75vw" />
              <span>
                <b>{p.name}</b>
                <small>{rupee(priceProduct(p, rates.silver).total)}</small>
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

function Decoded() {
  const [id, setId] = useState(DECODE_IDS[0]);
  const { rates } = useRates();
  const p = byId(id);
  return (
    <section className="sec decoded-sec">
      <div className="wrap">
        <SectionHead index="04" eyebrow="The price, decoded" title={<>Every rupee, <em>on the label</em></>} intro="No hidden “wastage”. Pick a piece and see exactly what you pay for — then drag the slider to see how it moves with the silver market." />
        <div className="dc-grid" data-reveal>
          <div className="dc-picker">
            {DECODE_IDS.map((pid) => {
              const q = byId(pid);
              return (
                <button key={pid} className={pid === id ? 'on' : ''} onClick={() => setId(pid)}>
                  <span className="dc-thumb">
                    <Img id={pid} sizes="64px" />
                  </span>
                  <span>
                    <b>{q.name}</b>
                    <small>{q.weight} g</small>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="dc-img" key={id}>
            <Img id={id} alt={p.name} sizes="(max-width: 820px) 100vw, 30vw" />
          </div>
          <div className="dc-panel">
            <small className="eyebrow">{p.name}</small>
            <PriceDecoded p={p} rate={rates.silver} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Tools() {
  const tools = [
    ['/trousseau', 'Bridal trousseau builder', 'Choose a set, earrings, bangles and more — see the live total and send it to us in one tap.', 'black-bead-choker-earchain-set'],
    ['/gifts', 'Gift finder', 'Three quick questions — occasion, budget, style — and we’ll shortlist the right silver.', 'haath-phool-ring-chain'],
    ['/rates#exchange', 'Old silver exchange', 'Find out what your old payals, kadas and coins are worth at today’s rate.', 'ag-coin-100'],
  ];
  return (
    <section className="sec tools">
      <div className="wrap">
        <SectionHead index="05" eyebrow="Made for you" title={<>Tools that make <em>buying silver</em> simple</>} />
        <div className="tools-grid">
          {tools.map(([to, t, d, img], i) => (
            <Link key={to} to={to} viewTransition className="tool" data-reveal data-cursor="Open">
              <div className="tool-img">
                <Img id={img} alt="" sizes="(max-width: 820px) 100vw, 33vw" />
              </div>
              <span className="tool-n">0{i + 1}</span>
              <h3>{t}</h3>
              <p>{d}</p>
              <span className="link-arrow">
                Open <Icon name="arrow" size={16} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function BullionTeaser() {
  const { rates } = useRates();
  const bar = BULLION.find((b) => b.id === 'ag-bar-1000');
  const coin = BULLION.find((b) => b.id === 'au-coin-10');
  return (
    <section className="sec bt dark">
      <div className="wrap bt-grid">
        <div>
          <SectionHead index="06" eyebrow="Coins & bars" title={<>Invest in <em>metal</em></>} intro="999 silver coins and bars up to 1 kg, 24K gold from 1 g — sealed, serial-numbered and bought back at the live rate." />
          <div className="bt-prices" data-reveal>
            <div>
              <small>Silver bar · 1 kg</small>
              <b>{rupee(priceBullion(bar, rates).total)}</b>
            </div>
            <div>
              <small>Gold coin · 10 g</small>
              <b>{rupee(priceBullion(coin, rates).total)}</b>
            </div>
          </div>
          <Link to="/bullion" viewTransition className="btn btn-light" data-reveal>
            Explore bullion
          </Link>
        </div>
        <div className="bt-art">
          <div className="bt-a" data-speed="0.12">
            <Img id="au-bar-100" alt="24K gold bar" sizes="(max-width: 820px) 60vw, 26vw" />
          </div>
          <div className="bt-b" data-speed="-0.12">
            <Img id="ag-bar-1000" alt="1 kg silver bar" sizes="(max-width: 820px) 60vw, 26vw" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Promise() {
  const items = [
    ['Priced live', 'Every piece is re-priced from the Hyderabad silver rate, minute by minute.'],
    ['Every rupee shown', 'Metal, making, stones, hallmark and GST — itemised on every piece.'],
    ['BIS hallmarked', 'Each piece carries a 6-digit HUID you can verify on the BIS CARE app.'],
    ['Exchange anytime', 'Bring any Krishna piece back at the day’s silver value, less melting loss.'],
  ];
  return (
    <section className="sec promise">
      <div className="wrap">
        <SectionHead index="07" eyebrow="The Krishna promise" title={<>Silver you can <em>trust</em></>} />
        <div className="promise-grid">
          {items.map(([h, t], i) => (
            <div key={h} className="promise-item" data-reveal>
              <span>0{i + 1}</span>
              <h3>{h}</h3>
              <p>{t}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function VisitBand() {
  return (
    <section className="sec visitband">
      <div className="wrap vb">
        <Lines className="display-2">
          Come <em>see it</em> in silver
        </Lines>
        <div className="vb-info" data-reveal>
          <p>
            {STORE.address.slice(1).join(', ')}
            <br />
            {STORE.hours.map(([d, h]) => `${d} ${h}`).join(' · ')}
          </p>
          <div className="vb-actions">
            <Magnetic>
              <Link to="/visit" viewTransition className="btn btn-dark">
                Book a private viewing
              </Link>
            </Magnetic>
            <a className="btn btn-line" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE.mapQuery)}`} target="_blank" rel="noreferrer">
              Directions
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const root = useRef();
  useMeta(null, 'Royal oxidised and fine silver from Hyderabad — bridal sets, everyday pieces, pooja silver and bullion, priced live on today’s Hyderabad silver rate.');
  usePageMotion(root);
  return (
    <div ref={root} className="page home">
      <Hero />
      <RateBand />
      <Marquee items={['Hand-oxidised', 'Mirror work', 'Ghungroo', 'Temple repoussé', '92.5 sterling', '99.9 fine', 'BIS hallmarked', 'Made in Hyderabad']} />
      <Houses />
      <VaultSection />
      <Decoded />
      <Tools />
      <BullionTeaser />
      <Promise />
      <VisitBand />
    </div>
  );
}
