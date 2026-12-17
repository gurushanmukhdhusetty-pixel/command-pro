import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Img from '../components/Img';
import Icon from '../components/Icon';
import Odometer from '../components/Odometer';
import PriceDecoded from '../components/PriceDecoded';
import ProductCard from '../components/ProductCard';
import { Accordion, Magnetic } from '../components/Bits';
import { Lines, usePageMotion, useMeta } from '../lib/motion';
import { useRates, statusLabel } from '../lib/rates';
import { useStore } from '../lib/store';
import { priceProduct, PURITY, exchangeValue } from '../lib/pricing';
import { grams, rupee, rupee2 } from '../lib/format';
import { img } from '../lib/media';
import { byId, LINES, PRODUCTS } from '../data/catalog';
import { PRICING, STORE } from '../config';
import NotFound from './NotFound';

function Countdown({ until }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.round((until - now) / 1000));
  return (
    <b>
      {Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}
    </b>
  );
}

function Lightbox({ id, alt, onClose }) {
  const [zoom, setZoom] = useState(false);
  useEffect(() => {
    document.documentElement.classList.add('modal-open');
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => {
      document.documentElement.classList.remove('modal-open');
      window.removeEventListener('keydown', k);
    };
  }, [onClose]);
  return (
    <div className={`lightbox ${zoom ? 'zoom' : ''}`} data-lenis-prevent>
      <button className="lb-x" onClick={onClose} aria-label="Close">
        <Icon name="close" />
      </button>
      <div className="lb-scroll" onClick={() => setZoom((z) => !z)} data-cursor={zoom ? 'Zoom out' : 'Zoom in'}>
        <img src={img(id)} alt={alt} />
      </div>
      <p className="lb-hint">{zoom ? 'Drag or scroll to look around · tap to zoom out' : 'Tap to zoom'}</p>
    </div>
  );
}

export default function Piece() {
  const { id } = useParams();
  const p = byId(id);
  const root = useRef();
  const lens = useRef();
  const { rates, status, source } = useRates();
  const { add, toggleSave, saved, viewed, recent, locks, lock, unlock } = useStore();
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [lb, setLb] = useState(false);
  useMeta(p?.name, p?.description);
  usePageMotion(root, [id]);
  useEffect(() => {
    if (!p) return;
    viewed(p.id);
    setSize(p.sizes?.[1] || p.sizes?.[0] || '');
    setQty(1);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!p) return <NotFound />;

  const lk = locks[p.id] && locks[p.id].until > Date.now() ? locks[p.id] : null;
  const rate = lk ? lk.rate : rates.silver;
  const price = priceProduct(p, rate);
  const ex = exchangeValue(p.weight, PURITY[p.purity].factor, rates.silver);
  const related = PRODUCTS.filter((x) => x.line === p.line && x.id !== p.id).slice(0, 4);
  const seen = recent.filter((r) => r !== p.id).map(byId).filter(Boolean).slice(0, 4);
  const until = lk && new Date(lk.until).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  const wa = encodeURIComponent(
    `Namaste Krishna Jewelers! I'd like to order:\n${p.name}${size ? ` (size ${size})` : ''} × ${qty}\n${grams(p.weight)}, ${PURITY[p.purity].label}\nPrice shown: ${rupee(price.total * qty)} at silver ${rupee2(rate)}/g${lk ? ` (rate locked until ${until})` : ''}\n${location.href}`,
  );
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    image: `${location.origin}${img(p.id)}`,
    description: p.description,
    brand: { '@type': 'Brand', name: 'Krishna Jewelers' },
    material: PURITY[p.purity].label,
    weight: { '@type': 'QuantitativeValue', value: p.weight, unitCode: 'GRM' },
    offers: { '@type': 'Offer', priceCurrency: 'INR', price: price.total, availability: 'https://schema.org/InStock' },
  };
  const moveLens = (e) => {
    const r = lens.current.getBoundingClientRect();
    lens.current.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`);
    lens.current.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div className="page piece" ref={root}>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <div className="wrap piece-grid">
        <div className="piece-media">
          <div className="piece-lens" ref={lens} onMouseMove={moveLens} onClick={() => setLb(true)} data-cursor="Zoom">
            <Img id={p.id} alt={p.name} sizes="(max-width: 820px) 100vw, 55vw" eager style={{ viewTransitionName: 'piece-img' }} />
          </div>
          <p className="piece-hint">Hover to look closer · click for full screen</p>
        </div>
        <div className="piece-info">
          <nav className="crumbs">
            <Link to="/shop" viewTransition>
              Shop
            </Link>
            <span>/</span>
            <Link to={`/shop/${p.line}`} viewTransition>
              {LINES[p.line].name}
            </Link>
          </nav>
          <p className="eyebrow">{p.category}</p>
          <Lines as="h1" className="piece-name" immediate key={p.id}>
            {p.name}
          </Lines>
          <p className="piece-pieces">{p.pieces}</p>
          <div className="piece-price">
            <Odometer value={price.total * qty} />
            <span className={`pill ${lk ? 'locked' : status}`}>
              <i /> {lk ? 'Rate locked' : statusLabel(status)}
            </span>
          </div>
          <p className="muted small">
            Incl. {PRICING.gstPct}% GST · silver {rupee2(rate)}/g · {lk ? `locked until ${until}` : source}
          </p>
          <div className="specs">
            <div>
              <small>Weight</small>
              <b>{grams(p.weight)}</b>
            </div>
            <div>
              <small>Purity</small>
              <b>{PURITY[p.purity].short}</b>
            </div>
            <div>
              <small>Hallmark</small>
              <b>BIS · HUID</b>
            </div>
            <div>
              <small>Made in</small>
              <b>Hyderabad</b>
            </div>
          </div>
          {p.sizes && (
            <div className="flt">
              <small>Size</small>
              <div className="chips">
                {p.sizes.map((s) => (
                  <button key={s} className={`chip ${size === s ? 'on' : ''}`} onClick={() => setSize(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="buy">
            <div className="qty">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Less">
                <Icon name="minus" size={16} />
              </button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} aria-label="More">
                <Icon name="plus" size={16} />
              </button>
            </div>
            <Magnetic strength={0.2}>
              <button className="btn btn-dark btn-wide" onClick={() => add(p.id, { size, qty })}>
                Add to bag · {rupee(price.total * qty)}
              </button>
            </Magnetic>
            <button className={`btn btn-icon ${saved.includes(p.id) ? 'on' : ''}`} onClick={() => toggleSave(p.id)} aria-label="Save">
              <Icon name="heart" />
            </button>
          </div>
          <div className="buy-2">
            <a className="btn btn-wa" href={`https://wa.me/${STORE.whatsapp}?text=${wa}`} target="_blank" rel="noreferrer">
              <Icon name="whatsapp" /> Order on WhatsApp
            </a>
            {lk ? (
              <button className="btn btn-line" onClick={() => unlock(p.id)}>
                <Icon name="lock" size={16} /> Locked · <Countdown until={lk.until} />
              </button>
            ) : (
              <button className="btn btn-line" onClick={() => lock(p.id, rates.silver, PRICING.lockMinutes)}>
                <Icon name="lock" size={16} /> Lock price {PRICING.lockMinutes} min
              </button>
            )}
          </div>
          <div className="piece-decoded">
            <h3 className="h4">The price, decoded</h3>
            <PriceDecoded p={p} rate={rate} />
          </div>
          <Accordion
            items={[
              ['About this piece', <><p>{p.description}</p><ul className="ticks">{p.details.map((d) => <li key={d}>{d}</li>)}</ul></>],
              ['Exchange value today', `If you exchange this piece with us later, its silver alone is worth about ${rupee(ex.net)} at today’s rate (${grams(ex.fine)} fine silver, less ${PRICING.exchangeDeductionPct}% melting loss). Making and GST are not refundable.`],
              ['Care', 'Store in the zip pouch provided, away from perfume and moisture. Oxidised pieces should be wiped dry, not polished — the dark recesses are part of the design. Free cleaning at the store, any time.'],
              ['Delivery & returns', 'Fully insured delivery across India, free above ₹5,000. Unworn pieces can be returned within 7 days. Your invoice uses the actual weighed piece (handmade pieces vary ±3%).'],
            ]}
          />
        </div>
      </div>
      <section className="sec wrap">
        <div className="row-head">
          <h2 className="h3">Complete the look</h2>
          <Link to={`/shop/${p.line}`} viewTransition className="link-arrow">
            {LINES[p.line].name} <Icon name="arrow" size={16} />
          </Link>
        </div>
        <div className="grid">
          {related.map((r) => (
            <ProductCard key={r.id} p={r} sizes="(max-width: 820px) 50vw, 25vw" />
          ))}
        </div>
        {seen.length > 0 && (
          <>
            <div className="row-head">
              <h2 className="h3">Recently viewed</h2>
            </div>
            <div className="grid">
              {seen.map((r) => (
                <ProductCard key={r.id} p={r} sizes="(max-width: 820px) 50vw, 25vw" />
              ))}
            </div>
          </>
        )}
      </section>
      <div className="buybar">
        <div>
          <small>{p.name}</small>
          <b>{rupee(price.total * qty)}</b>
        </div>
        <button className="btn btn-dark" onClick={() => add(p.id, { size, qty })}>
          Add to bag
        </button>
      </div>
      {lb && <Lightbox id={p.id} alt={p.name} onClose={() => setLb(false)} />}
    </div>
  );
}
