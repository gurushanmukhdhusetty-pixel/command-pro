import { useRef } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { Lines, usePageMotion, useMeta } from '../lib/motion';
import { useStore } from '../lib/store';
import { byId } from '../data/catalog';

export default function Saved() {
  const root = useRef();
  const { saved } = useStore();
  const list = saved.map(byId).filter(Boolean);
  useMeta('Saved pieces');
  usePageMotion(root, [list.length]);
  return (
    <div className="page saved" ref={root}>
      <div className="wrap">
        <section className="tr-hero slim">
          <p className="eyebrow">Saved for later</p>
          <Lines as="h1" className="display" immediate>
            Your <em>saved</em> pieces
          </Lines>
        </section>
        {list.length ? (
          <div className="grid">
            {list.map((p) => (
              <ProductCard key={p.id} p={p} sizes="(max-width: 820px) 50vw, 25vw" />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>Tap the ♥ on any piece to save it here.</p>
            <Link to="/shop" viewTransition className="btn btn-dark">
              Browse silver
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
