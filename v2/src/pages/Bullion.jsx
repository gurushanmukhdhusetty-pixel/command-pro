import { useRef, useState } from 'react';
import Img from '../components/Img';
import Odometer from '../components/Odometer';
import { SectionHead } from '../components/Bits';
import { Lines, usePageMotion, useMeta } from '../lib/motion';
import { useRates, statusLabel } from '../lib/rates';
import { useStore } from '../lib/store';
import { priceBullion } from '../lib/pricing';
import { grams, rupee, rupee2 } from '../lib/format';
import { BULLION } from '../data/catalog';

function Calculator() {
  const { rates } = useRates();
  const [metal, setMetal] = useState('silver');
  const [w, setW] = useState(100);
  const [mode, setMode] = useState('buy');
  const r = priceBullion({ metal, weight: +w || 0, purity: 999, premium: 0 }, rates);
  return (
    <div className="calc" data-reveal>
      <div className="seg-ctl">
        {[['silver', 'Silver 999'], ['gold', 'Gold 24K']].map(([v, l]) => (
          <button key={v} className={metal === v ? 'on' : ''} onClick={() => (setMetal(v), setW(v === 'gold' ? 10 : 100))}>
            {l}
          </button>
        ))}
      </div>
      <div className="seg-ctl sm">
        {[['buy', 'I’m buying'], ['sell', 'I’m selling']].map(([v, l]) => (
          <button key={v} className={mode === v ? 'on' : ''} onClick={() => setMode(v)}>
            {l}
          </button>
        ))}
      </div>
      <label className="field">
        <small>Weight in grams</small>
        <input className="input big" type="number" inputMode="decimal" min="0" value={w} onChange={(e) => setW(e.target.value)} />
      </label>
      <div className="chips">
        {(metal === 'gold' ? [1, 8, 10, 50, 100] : [10, 100, 500, 1000, 5000]).map((v) => (
          <button key={v} className={`chip ${+w === v ? 'on' : ''}`} onClick={() => setW(v)}>
            {grams(v)}
          </button>
        ))}
      </div>
      <div className="calc-out">
        <div>
          <span>Metal value at {metal === 'gold' ? `${rupee(rates.gold24)}/10 g` : `${rupee2(rates.silver)}/g`}</span>
          <b>{rupee(r.base)}</b>
        </div>
        {mode === 'buy' ? (
          <>
            <div>
              <span>GST 3%</span>
              <b>{rupee(r.gst)}</b>
            </div>
            <div className="t">
              <span>You pay (before coin/bar premium)</span>
              <b>{rupee(r.total)}</b>
            </div>
          </>
        ) : (
          <>
            <div>
              <span>Buyback spread</span>
              <b>−{(r.spread * 100).toFixed(1)}%</b>
            </div>
            <div className="t">
              <span>We pay you</span>
              <b>{rupee(r.buyback)}</b>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function Bullion() {
  const root = useRef();
  const { rates, status, source, change } = useRates();
  const { add } = useStore();
  const [metal, setMetal] = useState('all');
  useMeta('Gold & silver coins and bars', 'Sealed 999 silver and 24K gold coins and bars, priced live on the Hyderabad rate with assured buyback.');
  usePageMotion(root, [metal]);
  const list = BULLION.filter((b) => metal === 'all' || b.metal === metal);
  return (
    <div className="page bullion" ref={root}>
      <section className="bul-hero dark">
        <div className="wrap bul-hero-in">
          <div>
            <p className="eyebrow">Krishna bullion desk</p>
            <Lines as="h1" className="display" immediate>
              Coins &amp; <em>bars</em>
            </Lines>
            <p className="shop-lead">Sealed, serial-numbered 999 silver and 24K gold — priced to the minute on the Hyderabad rate, and bought back the same way.</p>
          </div>
          <div className="bul-rates">
            <div>
              <small>
                Silver 999 · 1 kg <span className={`pill ${status}`}>{statusLabel(status)}</span>
              </small>
              <Odometer value={rates.silver * 1000} />
              {change.silver && <span className={`chg ${change.silver.abs > 0 ? 'up' : change.silver.abs < 0 ? 'down' : ''}`}>{change.silver.abs >= 0 ? '▲' : '▼'} {rupee(Math.abs(change.silver.abs))} vs yesterday</span>}
            </div>
            <div>
              <small>Gold 24K · 10 g</small>
              <Odometer value={rates.gold24} />
              {change.gold24 && <span className={`chg ${change.gold24.abs > 0 ? 'up' : change.gold24.abs < 0 ? 'down' : ''}`}>{change.gold24.abs >= 0 ? '▲' : '▼'} {rupee(Math.abs(change.gold24.abs * 10))} vs yesterday</span>}
            </div>
            <p className="muted small">{source} · excl. GST</p>
          </div>
        </div>
      </section>
      <section className="sec wrap">
        <div className="row-head">
          <h2 className="h3">Buy at the live rate</h2>
          <div className="seg-ctl">
            {[['all', 'All'], ['silver', 'Silver'], ['gold', 'Gold']].map(([v, l]) => (
              <button key={v} className={metal === v ? 'on' : ''} onClick={() => setMetal(v)}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="bgrid">
          {list.map((b) => {
            const r = priceBullion(b, rates);
            return (
              <article key={b.id} className={`bcard ${b.metal}`} data-reveal>
                <div className="bcard-img">
                  <Img id={b.id} alt={b.name} sizes="(max-width: 820px) 50vw, 25vw" />
                </div>
                <div className="bcard-body">
                  <h3>{b.name}</h3>
                  <small>{b.metal === 'gold' ? '24K · 999.9 fine gold' : '999 fine silver'} · sealed</small>
                  <dl>
                    <div>
                      <dt>Metal value</dt>
                      <dd>{rupee(r.base)}</dd>
                    </div>
                    <div>
                      <dt>Minting premium</dt>
                      <dd>{rupee(r.premium)}</dd>
                    </div>
                    <div>
                      <dt>GST 3%</dt>
                      <dd>{rupee(r.gst)}</dd>
                    </div>
                  </dl>
                  <div className="bcard-foot">
                    <div>
                      <small>Buy</small>
                      <b>{rupee(r.total)}</b>
                    </div>
                    <div>
                      <small>We buy back</small>
                      <b className="muted">{rupee(r.buyback)}</b>
                    </div>
                  </div>
                  <button className="btn btn-dark btn-sm" onClick={() => add(b.id, { kind: 'bullion' })}>
                    Add to bag
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <section className="sec wrap split">
        <SectionHead eyebrow="Plan a purchase" title={<>Bullion <em>calculator</em></>} intro="Check any weight at this minute’s rate — buying or selling.">
          <ul className="rules" data-reveal>
            <li>
              <b>PAN for ₹2 lakh+</b> Required for purchases of ₹2,00,000 and above.
            </li>
            <li>
              <b>No cash at ₹2 lakh+</b> Payments of ₹2 lakh or more by UPI, NEFT, RTGS or card only.
            </li>
            <li>
              <b>Assured buyback</b> Sealed Krishna bullion bought back at the live rate less 1% (gold) or 2.5% (silver).
            </li>
            <li>
              <b>Insured delivery</b> Free insured delivery in Hyderabad above ₹50,000.
            </li>
          </ul>
        </SectionHead>
        <Calculator />
      </section>
    </div>
  );
}
