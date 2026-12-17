import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Img from '../components/Img';
import Icon from '../components/Icon';
import PriceDecoded from '../components/PriceDecoded';
import ProductCard from '../components/ProductCard';
import { Accordion } from '../components/Bits';
import { Lines, usePageMotion, useMeta } from '../lib/motion';
import { useRates } from '../lib/rates';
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
  const { rates, status } = useRates();
  const { add, toggleSave, saved, viewed, recent, locks, lock, unlock } = useStore();
  const [size, setSize] = useState('');
  const [slide, setSlide] = useState(0);
  const [lb, setLb] = useState(false);
  useMeta(p?.name, p?.description);
  usePageMotion(root, [id]);
  useEffect(() => {
    if (!p) return;
    viewed(p.id);
    setSize(p.sizes?.[1] || p.sizes?.[0] || '');
    setSlide(0);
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
    `Namaste Krishna Jewelers! I'd like to order:\n${p.name}${size ? ` (size ${size})` : ''}\n${grams(p.weight)}, ${PURITY[p.purity].label}\nPrice shown: ${rupee(price.total)} at silver ${rupee2(rate)}/g${lk ? ` (rate locked until ${until})` : ''}\n${location.href}`,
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
    <div className="page piece pp" ref={root}>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <div className="pp-grid">
        <div className="pp-gallery">
          <div className="pp-frames" onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
            <figure className="pp-frame">
              <div className="pp-lens" ref={lens} onMouseMove={moveLens} onClick={() => setLb(true)} data-cursor="Zoom">
                <Img id={p.id} alt={p.name} sizes="(max-width: 820px) 100vw, 58vw" eager />
              </div>
            </figure>
            <figure className="pp-frame pp-detail" onClick={() => setLb(true)} data-cursor="Zoom">
              <Img id={p.id} alt={`${p.name} — detail`} sizes="(max-width: 820px) 100vw, 58vw" />
              <figcaption>Detail</figcaption>
            </figure>
          </div>
          <div className="pp-dots" aria-hidden="true">
            <i className={slide === 0 ? 'on' : ''} />
            <i className={slide === 1 ? 'on' : ''} />
          </div>
        </div>
        <div className="pp-info">
          <div className="pp-sticky">
            <nav className="pp-crumbs">
              <Link to={`/shop/${p.line}`} viewTransition>
                {LINES[p.line].name}
              </Link>
            </nav>
            <Lines as="h1" className="pp-name" immediate key={p.id}>
              {p.name}
            </Lines>
            <p className="pp-pieces">{p.pieces}</p>
            <div className="pp-price">
              <span key={price.total} className="flash">
                {rupee(price.total)}
              </span>
              <small>Inclusive of all taxes</small>
            </div>
            <p className="pp-rate">
              <i className={`dot-live ${lk ? 'locked' : status}`} />
              {lk ? `Today’s rate held at ${rupee2(rate)}/g until ${until}` : `Priced on today’s Hyderabad silver rate, ${rupee2(rate)}/g`}
            </p>
            {p.sizes && (
              <div className="pp-sizes">
                <small>Size</small>
                <div>
                  {p.sizes.map((s) => (
                    <button key={s} className={size === s ? 'on' : ''} onClick={() => setSize(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <button className="pp-add" onClick={() => add(p.id, { size, qty: 1 })}>
              Add to bag
            </button>
            <div className="pp-links">
              <a href={`https://wa.me/${STORE.whatsapp}?text=${wa}`} target="_blank" rel="noreferrer">
                <Icon name="whatsapp" size={16} stroke={1.3} /> Order via WhatsApp
              </a>
              {lk ? (
                <button onClick={() => unlock(p.id)}>
                  <Icon name="lock" size={15} stroke={1.3} /> Rate held · <Countdown until={lk.until} />
                </button>
              ) : (
                <button onClick={() => lock(p.id, rates.silver, PRICING.lockMinutes)}>
                  <Icon name="lock" size={15} stroke={1.3} /> Hold today’s rate
                </button>
              )}
              <button onClick={() => toggleSave(p.id)} className={saved.includes(p.id) ? 'on' : ''}>
                <Icon name="heart" size={15} stroke={1.3} /> {saved.includes(p.id) ? 'Saved' : 'Save'}
              </button>
            </div>
            <p className="pp-desc">{p.description}</p>
            <Accordion
              open={-1}
              items={[
                ['How this price is made', <PriceDecoded key="pd" p={p} rate={rate} />],
                [
                  'Details',
                  <dl key="dl" className="pp-dl">
                    <div>
                      <dt>Weight</dt>
                      <dd>{grams(p.weight)} (approx.)</dd>
                    </div>
                    <div>
                      <dt>Metal</dt>
                      <dd>{PURITY[p.purity].label}</dd>
                    </div>
                    <div>
                      <dt>Hallmark</dt>
                      <dd>BIS hallmarked · 6-digit HUID</dd>
                    </div>
                    <div>
                      <dt>Includes</dt>
                      <dd>{p.pieces}</dd>
                    </div>
                    {p.details.map((d) => (
                      <div key={d}>
                        <dt>·</dt>
                        <dd>{d}</dd>
                      </div>
                    ))}
                  </dl>,
                ],
                ['Exchange value', `Should you ever exchange this piece with us, its silver alone is worth about ${rupee(ex.net)} at today’s rate (${grams(ex.fine)} of fine silver, less ${PRICING.exchangeDeductionPct}% melting loss).`],
                ['Care', 'Keep in the pouch provided, away from perfume and moisture. Oxidised pieces should be wiped dry rather than polished — the darkened recesses are part of the design. Complimentary cleaning at the showroom, always.'],
                ['Delivery & returns', 'Complimentary insured delivery across India. Unworn pieces may be returned within 7 days. Handmade pieces vary slightly in weight; your invoice reflects the exact piece.'],
              ]}
            />
            <ul className="pp-promise">
              <li>Complimentary insured delivery</li>
              <li>BIS hallmarked</li>
              <li>Lifetime exchange</li>
            </ul>
          </div>
        </div>
      </div>
      <section className="pp-more">
        <div className="wrap">
          <p className="eyebrow">From {LINES[p.line].name}</p>
          <h2 className="h2">
            You may also <em>admire</em>
          </h2>
          <div className="grid look pp-related">
            {related.slice(0, 3).map((r) => (
              <ProductCard key={r.id} p={r} sizes="(max-width: 820px) 50vw, 33vw" />
            ))}
          </div>
          {seen.length > 0 && (
            <>
              <p className="eyebrow pp-seen-h">Recently viewed</p>
              <div className="pp-seen">
                {seen.map((r) => (
                  <Link key={r.id} to={`/piece/${r.id}`} viewTransition>
                    <Img id={r.id} alt={r.name} sizes="120px" />
                    <span>{r.name}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
      <div className="buybar">
        <div>
          <small>{p.name}</small>
          <b>{rupee(price.total)}</b>
        </div>
        <button className="pp-add sm" onClick={() => add(p.id, { size, qty: 1 })}>
          Add to bag
        </button>
      </div>
      {lb && <Lightbox id={p.id} alt={p.name} onClose={() => setLb(false)} />}
    </div>
  );
}
