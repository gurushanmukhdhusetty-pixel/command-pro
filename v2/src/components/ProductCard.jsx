import { Link } from 'react-router-dom';
import Img from './Img';
import Icon from './Icon';
import { useRates } from '../lib/rates';
import { useStore } from '../lib/store';
import { priceProduct, PURITY } from '../lib/pricing';
import { grams, rupee } from '../lib/format';

export default function ProductCard({ p, sizes, index }) {
  const { rates } = useRates();
  const { saved, toggleSave, setQuick } = useStore();
  const price = priceProduct(p, rates.silver);
  const on = saved.includes(p.id);
  return (
    <article className="card" data-reveal>
      <div className="card-media">
        <Link to={`/piece/${p.id}`} viewTransition className="card-img" data-cursor="View" aria-label={p.name}>
          <Img id={p.id} alt={p.name} sizes={sizes} />
        </Link>
        {p.badge && <span className="card-badge">{p.badge}</span>}
        <button className={`card-save ${on ? 'on' : ''}`} onClick={() => toggleSave(p.id)} aria-label={on ? 'Remove from saved' : 'Save'}>
          <Icon name="heart" size={18} />
        </button>
        <button className="card-quick" onClick={() => setQuick(p.id)}>
          Quick view
        </button>
      </div>
      <div className="card-body">
        <div className="card-meta">
          {index != null && <span>{String(index + 1).padStart(2, '0')}</span>}
          <span>{p.category}</span>
          <span>
            {grams(p.weight)} · {PURITY[p.purity].short}
          </span>
        </div>
        <Link to={`/piece/${p.id}`} viewTransition className="card-name">
          {p.name}
        </Link>
        <div className="card-price">
          <span key={price.total} className="flash">
            {rupee(price.total)}
          </span>
          <small>incl. GST</small>
        </div>
      </div>
    </article>
  );
}
