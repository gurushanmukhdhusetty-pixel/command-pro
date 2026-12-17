import { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import Img from '../components/Img';
import Icon from '../components/Icon';
import { Lines, usePageMotion, useMeta } from '../lib/motion';
import { useRates } from '../lib/rates';
import { priceProduct } from '../lib/pricing';
import { rupee } from '../lib/format';
import { LINES, PRODUCTS } from '../data/catalog';
import NotFound from './NotFound';

const SORTS = [
  ['featured', 'Featured'],
  ['low', 'Price: low to high'],
  ['high', 'Price: high to low'],
  ['heavy', 'Heaviest first'],
  ['light', 'Lightest first'],
];

export default function Shop() {
  const { line } = useParams();
  const L = line ? LINES[line] : null;
  const root = useRef();
  const { rates } = useRates();
  const [cat, setCat] = useState('all');
  const [purity, setPurity] = useState('all');
  const [max, setMax] = useState(0);
  const [sort, setSort] = useState('featured');
  const [sheet, setSheet] = useState(false);
  useMeta(L ? L.name : 'Shop all silver', L ? L.tagline : 'Every Krishna piece, priced live on the Hyderabad silver rate.');

  const pool = useMemo(() => PRODUCTS.filter((p) => !L || p.line === L.id).map((p) => ({ p, price: priceProduct(p, rates.silver).total })), [L, rates.silver]);
  const cats = [...new Set(pool.map(({ p }) => p.category))];
  const ceil = Math.ceil(Math.max(...pool.map((x) => x.price), 1000) / 5000) * 5000;
  const limit = max || ceil;
  const list = pool
    .filter(({ p }) => cat === 'all' || p.category === cat)
    .filter(({ p }) => purity === 'all' || String(p.purity) === purity)
    .filter(({ price }) => price <= limit)
    .sort((a, b) => (sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : sort === 'heavy' ? b.p.weight - a.p.weight : sort === 'light' ? a.p.weight - b.p.weight : 0));
  usePageMotion(root, [line, cat, purity, sort, list.length]);
  if (line && !L) return <NotFound />;

  const reset = () => (setCat('all'), setPurity('all'), setMax(0), setSort('featured'));
  const filters = (
    <>
      <div className="flt">
        <small>Category</small>
        <div className="chips">
          {['all', ...cats].map((c) => (
            <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>
              {c === 'all' ? 'All' : c}
            </button>
          ))}
        </div>
      </div>
      <div className="flt">
        <small>Purity</small>
        <div className="chips">
          {[['all', 'Any'], ['925', '92.5 sterling'], ['999', '99.9 fine']].map(([v, l]) => (
            <button key={v} className={`chip ${purity === v ? 'on' : ''}`} onClick={() => setPurity(v)}>
              {l}
            </button>
          ))}
        </div>
      </div>
      <div className="flt">
        <small>
          Up to <b>{rupee(limit)}</b>
        </small>
        <input type="range" min={5000} max={ceil} step={5000} value={limit} onChange={(e) => setMax(+e.target.value)} aria-label="Maximum price" />
      </div>
    </>
  );

  return (
    <div className="page shop" ref={root}>
      <section className={`shop-hero ${L ? 'has-img dark' : ''}`}>
        {L && (
          <div className="shop-hero-img">
            <Img id={L.hero} alt={L.name} sizes="100vw" eager />
          </div>
        )}
        <div className="wrap shop-hero-in">
          <p className="eyebrow">{L ? L.kicker : 'The full collection'}</p>
          <Lines as="h1" className="display" immediate key={line || 'all'}>
            {L ? L.name : <>All <em>silver</em></>}
          </Lines>
          <p className="shop-lead">{L ? L.tagline : 'Every piece below is re-priced from today’s Hyderabad silver rate — weight, purity, making and GST included.'}</p>
        </div>
      </section>
      <div className="wrap">
        <nav className="line-tabs">
          <Link to="/shop" viewTransition className={!L ? 'on' : ''}>
            All <sup>{PRODUCTS.length}</sup>
          </Link>
          {Object.values(LINES).map((l) => (
            <Link key={l.id} to={`/shop/${l.id}`} viewTransition className={L?.id === l.id ? 'on' : ''}>
              {l.name} <sup>{PRODUCTS.filter((p) => p.line === l.id).length}</sup>
            </Link>
          ))}
        </nav>
        <div className="shop-bar">
          <div className="shop-filters hide-m">{filters}</div>
          <button className="btn btn-line show-m" onClick={() => setSheet(true)}>
            Filter &amp; sort
          </button>
          <div className="shop-sort">
            <span className="muted">{list.length} pieces</span>
            <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
              {SORTS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>
        {list.length ? (
          <div className="grid look">
            {list.map(({ p }, i) => (
              <ProductCard key={p.id} p={p} sizes={i % 3 === 0 ? "(max-width: 820px) 100vw, 33vw" : "(max-width: 820px) 50vw, 33vw"} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>No pieces match these filters.</p>
            <button className="btn btn-line" onClick={reset}>
              Reset filters
            </button>
          </div>
        )}
      </div>
      <div className={`sheet ${sheet ? 'open' : ''}`} onClick={(e) => e.target === e.currentTarget && setSheet(false)}>
        <div className="sheet-box">
          <div className="sheet-head">
            <b>Filter &amp; sort</b>
            <button onClick={() => setSheet(false)} aria-label="Close">
              <Icon name="close" />
            </button>
          </div>
          {filters}
          <div className="flt">
            <small>Sort</small>
            <div className="chips">
              {SORTS.map(([v, l]) => (
                <button key={v} className={`chip ${sort === v ? 'on' : ''}`} onClick={() => setSort(v)}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="sheet-foot">
            <button className="btn btn-line" onClick={reset}>
              Reset
            </button>
            <button className="btn btn-dark" onClick={() => setSheet(false)}>
              Show {list.length} pieces
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
