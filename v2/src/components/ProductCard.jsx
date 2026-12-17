import { Link } from 'react-router-dom';
import Img from './Img';
import Icon from './Icon';
import { useRates } from '../lib/rates';
import { useStore } from '../lib/store';
import { priceProduct } from '../lib/pricing';
import { rupee } from '../lib/format';

// Quiet, editorial product card: photograph, then one line of name and price.
export default function ProductCard({ p, sizes }) {
  const { rates } = useRates();
  const { saved, toggleSave, setQuick } = useStore();
  const price = priceProduct(p, rates.silver);
  const on = saved.includes(p.id);
  return (
    <article className="card" data-reveal>
      <div className="card-frame">
        <Link to={`/piece/${p.id}`} viewTransition className="card-media" data-cursor="View" aria-label={p.name}>
          <Img id={p.id} alt={p.name} sizes={sizes} />
        </Link>
        <button className={`card-save ${on ? 'on' : ''}`} onClick={() => toggleSave(p.id)} aria-label={on ? 'Remove from saved' : 'Save'}>
          <Icon name="heart" size={18} stroke={1.2} />
        </button>
        <button className="card-quick" onClick={() => setQuick(p.id)}>
          Quick view
        </button>
      </div>
      <div className="card-body">
        {p.badge && <span className="card-tag">{p.badge}</span>}
        <Link to={`/piece/${p.id}`} viewTransition className="card-name">
          {p.name}
        </Link>
        <span key={price.total} className="card-price flash">
          {rupee(price.total)}
        </span>
      </div>
    </article>
  );
}
