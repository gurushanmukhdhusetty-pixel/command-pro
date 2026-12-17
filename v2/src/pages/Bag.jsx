import { useRef } from 'react';
import { Link } from 'react-router-dom';
import Img from '../components/Img';
import Icon from '../components/Icon';
import { Lines, usePageMotion, useMeta } from '../lib/motion';
import { useRates } from '../lib/rates';
import { useStore } from '../lib/store';
import { priceBullion, priceProduct } from '../lib/pricing';
import { grams, rupee, rupee2 } from '../lib/format';
import { BULLION, byId } from '../data/catalog';
import { STORE } from '../config';

export default function Bag() {
  const root = useRef();
  const { rates } = useRates();
  const { cart, setQty, clear, locks } = useStore();
  useMeta('Your bag');
  usePageMotion(root, [cart.length]);
  const lines = cart
    .map((c) => {
      if (c.kind === 'bullion') {
        const b = BULLION.find((x) => x.id === c.id);
        if (!b) return null;
        const r = priceBullion(b, rates);
        return { c, id: b.id, name: b.name, meta: `${b.metal === 'gold' ? '24K gold' : '999 silver'} · ${grams(b.weight)}`, unit: r.total, gst: r.gst, to: '/bullion' };
      }
      const p = byId(c.id);
      if (!p) return null;
      const lk = locks[p.id] && locks[p.id].until > Date.now() ? locks[p.id] : null;
      const r = priceProduct(p, lk ? lk.rate : rates.silver);
      return { c, id: p.id, name: p.name, meta: `${grams(p.weight)}${c.size ? ` · size ${c.size}` : ''}${lk ? ` · rate locked at ${rupee2(lk.rate)}/g` : ''}`, unit: r.total, gst: r.gst, to: `/piece/${p.id}` };
    })
    .filter(Boolean);
  const total = lines.reduce((s, l) => s + l.unit * l.c.qty, 0);
  const gst = lines.reduce((s, l) => s + l.gst * l.c.qty, 0);
  const ship = total >= 5000 || !total ? 0 : 150;
  const msg = encodeURIComponent(
    `Namaste Krishna Jewelers! I'd like to place an order:\n\n${lines.map((l, i) => `${i + 1}. ${l.name} (${l.meta}) × ${l.c.qty} — ${rupee(l.unit * l.c.qty)}`).join('\n')}\n\nEstimated total ${rupee(total + ship)} incl. GST\nSilver ${rupee2(rates.silver)}/g · Gold 24K ${rupee(rates.gold24)}/10g`,
  );
  return (
    <div className="page bag" ref={root}>
      <div className="wrap">
        <section className="tr-hero slim">
          <p className="eyebrow">Your selection</p>
          <Lines as="h1" className="display" immediate>
            Your <em>bag</em>
          </Lines>
        </section>
        {!lines.length ? (
          <div className="empty">
            <p>Your bag is empty.</p>
            <Link to="/shop" viewTransition className="btn btn-dark">
              Discover silver
            </Link>
          </div>
        ) : (
          <div className="bag-grid">
            <div>
              {lines.map((l) => (
                <div key={l.c.key} className="bag-row" data-reveal>
                  <Link to={l.to} viewTransition className="bag-img">
                    <Img id={l.id} alt={l.name} sizes="110px" />
                  </Link>
                  <div className="bag-info">
                    <Link to={l.to} viewTransition>
                      <b>{l.name}</b>
                    </Link>
                    <small>{l.meta}</small>
                    <div className="qty sm">
                      <button onClick={() => setQty(l.c.key, l.c.qty - 1)} aria-label="Less">
                        <Icon name="minus" size={14} />
                      </button>
                      <span>{l.c.qty}</span>
                      <button onClick={() => setQty(l.c.key, l.c.qty + 1)} aria-label="More">
                        <Icon name="plus" size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="bag-price">
                    <b>{rupee(l.unit * l.c.qty)}</b>
                    <button className="link" onClick={() => setQty(l.c.key, 0)}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
              <button className="link" onClick={clear}>
                Clear bag
              </button>
            </div>
            <aside className="sum">
              <h3 className="h4">Summary</h3>
              <div>
                <span>Items</span>
                <b>{lines.reduce((s, l) => s + l.c.qty, 0)}</b>
              </div>
              <div>
                <span>Includes GST</span>
                <b>{rupee(gst)}</b>
              </div>
              <div>
                <span>Insured delivery</span>
                <b>{ship ? rupee(ship) : 'Free'}</b>
              </div>
              <div className="t">
                <span>Estimated total</span>
                <b>{rupee(total + ship)}</b>
              </div>
              <p className="muted small">
                Prices follow the live rate until you confirm and pay. Your invoice uses actual weights.
                {total >= 200000 && ' PAN is required for orders of ₹2 lakh and above.'}
              </p>
              <a className="btn btn-wa" href={`https://wa.me/${STORE.whatsapp}?text=${msg}`} target="_blank" rel="noreferrer">
                <Icon name="whatsapp" /> Confirm on WhatsApp
              </a>
              <Link to="/visit" viewTransition className="btn btn-line">
                Reserve &amp; collect in store
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
