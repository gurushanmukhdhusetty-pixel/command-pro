import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Img from './Img';
import Icon from './Icon';
import { byId, LINES } from '../data/catalog';
import { useStore } from '../lib/store';
import { useRates } from '../lib/rates';
import { priceProduct, PURITY } from '../lib/pricing';
import { grams, rupee } from '../lib/format';

export default function QuickView() {
  const { quick, setQuick, add, toggleSave, saved } = useStore();
  const { rates } = useRates();
  const p = quick && byId(quick);
  useEffect(() => {
    document.documentElement.classList.toggle('modal-open', !!p);
    const k = (e) => e.key === 'Escape' && setQuick(null);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [p, setQuick]);
  if (!p) return null;
  const price = priceProduct(p, rates.silver);
  return (
    <div className="qv" onMouseDown={(e) => e.target === e.currentTarget && setQuick(null)}>
      <div className="qv-box" role="dialog" aria-label={p.name}>
        <button className="qv-x" onClick={() => setQuick(null)} aria-label="Close">
          <Icon name="close" />
        </button>
        <div className="qv-img">
          <Img id={p.id} alt={p.name} sizes="(max-width: 820px) 100vw, 45vw" eager />
        </div>
        <div className="qv-info">
          <small className="eyebrow">{LINES[p.line].name}</small>
          <h3>{p.name}</h3>
          <p className="qv-pieces">{p.pieces}</p>
          <div className="qv-price">{rupee(price.total)}</div>
          <p className="muted small">
            {grams(p.weight)} · {PURITY[p.purity].label} · incl. 3% GST at {rupee(rates.silver)}/g
          </p>
          <p>{p.description}</p>
          <div className="qv-actions">
            <button className="btn btn-dark" onClick={() => (add(p.id, { size: p.sizes?.[1] || '' }), setQuick(null))}>
              Add to bag
            </button>
            <button className={`btn btn-icon ${saved.includes(p.id) ? 'on' : ''}`} onClick={() => toggleSave(p.id)} aria-label="Save">
              <Icon name="heart" />
            </button>
          </div>
          <Link to={`/piece/${p.id}`} viewTransition className="link-arrow" onClick={() => setQuick(null)}>
            Full details &amp; price breakdown <Icon name="arrow" size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
