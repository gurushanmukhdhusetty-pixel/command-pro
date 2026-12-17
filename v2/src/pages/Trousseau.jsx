import { useMemo, useRef } from 'react';
import Img from '../components/Img';
import Icon from '../components/Icon';
import Odometer from '../components/Odometer';
import { Lines, usePageMotion, useMeta } from '../lib/motion';
import { useRates } from '../lib/rates';
import { useStore } from '../lib/store';
import { priceProduct } from '../lib/pricing';
import { grams, rupee } from '../lib/format';
import { load, save } from '../lib/storage';
import { PRODUCTS, byId } from '../data/catalog';
import { STORE } from '../config';
import { useState, useEffect } from 'react';

const SLOTS = [
  ['set', 'The statement set', 'Choker or haaram with its matching pieces'],
  ['necklace', 'A second necklace', 'For the mehendi, sangeet or reception'],
  ['earrings', 'Earrings', 'Jhumkas for the muhurtham'],
  ['bangles', 'Bangles', 'Kadas to stack with glass bangles'],
  ['rings', 'Hand & rings', 'Haath phool and statement rings'],
  ['pendant', 'Pendant', 'Something light for the days after'],
  ['pooja', 'Silver for the ceremony', 'Kalash, diyas and thali for the rituals'],
];

export default function Trousseau() {
  const root = useRef();
  const { rates } = useRates();
  const { addMany } = useStore();
  const [pick, setPick] = useState(() => load('vch2.trousseau', {}));
  useEffect(() => save('vch2.trousseau', pick), [pick]);
  useMeta('Bridal trousseau builder', 'Build your bridal silver trousseau and see the live total.');
  usePageMotion(root);
  const opts = useMemo(() => {
    const m = {};
    for (const [k] of SLOTS) m[k] = PRODUCTS.filter((p) => (k === 'pooja' ? p.line === 'home' && p.category !== 'Coins' : p.slot === k));
    return m;
  }, []);
  const chosen = Object.entries(pick).flatMap(([, ids]) => ids).map(byId).filter(Boolean);
  const total = chosen.reduce((s, p) => s + priceProduct(p, rates.silver).total, 0);
  const weight = chosen.reduce((s, p) => s + p.weight, 0);
  const toggle = (slot, id) =>
    setPick((pk) => {
      const cur = pk[slot] || [];
      const multi = slot === 'pooja';
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : multi ? [...cur, id] : [id];
      return { ...pk, [slot]: next };
    });
  const msg = encodeURIComponent(
    `Namaste Krishna Jewelers! Here is my bridal trousseau:\n\n${chosen.map((p, i) => `${i + 1}. ${p.name} — ${rupee(priceProduct(p, rates.silver).total)}`).join('\n')}\n\nTotal ${rupee(total)} (${grams(weight)} silver) at ${rupee(rates.silver)}/g. I'd like to book a bridal appointment.`,
  );
  return (
    <div className="page trousseau" ref={root}>
      <section className="tr-hero">
        <div className="wrap">
          <p className="eyebrow">Bridal trousseau builder</p>
          <Lines as="h1" className="display" immediate>
            Build your <em>bridal</em> silver
          </Lines>
          <p className="shop-lead">Choose one piece for each moment — the total updates live with today’s silver rate. Send it to us and we’ll have everything ready for your appointment.</p>
        </div>
      </section>
      <div className="wrap tr-grid">
        <div className="tr-slots">
          {SLOTS.map(([k, t, d], si) =>
            opts[k].length ? (
              <section key={k} className="tr-slot" data-reveal>
                <header>
                  <span className="tr-n">{String(si + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{t}</h3>
                    <small>{d}</small>
                  </div>
                  {(pick[k] || []).length > 0 && <span className="tr-done"><Icon name="sparkle" size={14} /> chosen</span>}
                </header>
                <div className="tr-opts">
                  {opts[k].map((p) => {
                    const on = (pick[k] || []).includes(p.id);
                    return (
                      <button key={p.id} className={`tr-opt ${on ? 'on' : ''}`} onClick={() => toggle(k, p.id)} aria-pressed={on}>
                        <span className="tr-img">
                          <Img id={p.id} alt="" sizes="180px" />
                          <i>{on ? '✓' : '+'}</i>
                        </span>
                        <b>{p.name}</b>
                        <small>{rupee(priceProduct(p, rates.silver).total)}</small>
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : null,
          )}
        </div>
        <aside className="tr-sum">
          <small className="eyebrow">Your trousseau</small>
          <Odometer value={total} className="tr-total" />
          <p className="muted small">
            {chosen.length} pieces · {grams(weight)} silver · incl. GST at {rupee(rates.silver)}/g
          </p>
          <div className="tr-thumbs">
            {chosen.length ? chosen.map((p) => <Img key={p.id} id={p.id} alt={p.name} sizes="64px" />) : <span className="muted small">Choose pieces on the left to begin.</span>}
          </div>
          <button className="btn btn-dark" disabled={!chosen.length} onClick={() => addMany(chosen.map((p) => p.id))}>
            Add all to bag
          </button>
          <a className={`btn btn-wa ${chosen.length ? '' : 'disabled'}`} href={chosen.length ? `https://wa.me/${STORE.whatsapp}?text=${msg}` : undefined} target="_blank" rel="noreferrer">
            <Icon name="whatsapp" /> Send to Krishna
          </a>
          {chosen.length > 0 && (
            <button className="link" onClick={() => setPick({})}>
              Start again
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
