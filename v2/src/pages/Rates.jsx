import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Odometer from '../components/Odometer';
import RateChart from '../components/RateChart';
import Icon from '../components/Icon';
import { SectionHead } from '../components/Bits';
import { Lines, usePageMotion, useMeta } from '../lib/motion';
import { useRates, statusLabel } from '../lib/rates';
import { EXCHANGE_PURITY, exchangeValue } from '../lib/pricing';
import { grams, rupee, rupee2, timeAgo } from '../lib/format';
import { PRICING, STORE } from '../config';

function Exchange() {
  const { rates } = useRates();
  const [w, setW] = useState(250);
  const [pid, setPid] = useState('925');
  const pur = EXCHANGE_PURITY.find((x) => x.id === pid);
  const r = exchangeValue(+w || 0, pur.factor, rates.silver);
  const msg = encodeURIComponent(`Namaste Krishna Jewelers! I'd like to exchange old silver: about ${grams(+w || 0)} (${pur.label}). Your calculator shows ~${rupee(r.net)} today.`);
  return (
    <section className="sec exchange" id="exchange">
      <div className="wrap split">
        <SectionHead eyebrow="Old silver exchange" title={<>What is your <em>old silver</em> worth?</>} intro={`Bring old payals, kadas, coins or utensils. We test purity on an XRF machine in front of you and pay the day’s rate, less ${PRICING.exchangeDeductionPct}% melting loss — in cash value or against new pieces.`} />
        <div className="calc" data-reveal>
          <label className="field">
            <small>Approximate weight (grams)</small>
            <input className="input big" type="number" inputMode="decimal" min="0" value={w} onChange={(e) => setW(e.target.value)} />
          </label>
          <div className="chips">
            {[50, 100, 250, 500, 1000].map((v) => (
              <button key={v} className={`chip ${+w === v ? 'on' : ''}`} onClick={() => setW(v)}>
                {grams(v)}
              </button>
            ))}
          </div>
          <label className="field">
            <small>Purity</small>
            <select className="select" value={pid} onChange={(e) => setPid(e.target.value)}>
              {EXCHANGE_PURITY.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.label}
                </option>
              ))}
            </select>
          </label>
          <div className="calc-out">
            <div>
              <span>Fine silver content</span>
              <b>{grams(r.fine)}</b>
            </div>
            <div>
              <span>Value at {rupee2(rates.silver)}/g</span>
              <b>{rupee(r.gross)}</b>
            </div>
            <div>
              <span>Melting &amp; testing ({PRICING.exchangeDeductionPct}%)</span>
              <b>−{rupee(r.deduction)}</b>
            </div>
            <div className="t">
              <span>Indicative value today</span>
              <b>{rupee(r.net)}</b>
            </div>
          </div>
          <a className="btn btn-wa" href={`https://wa.me/${STORE.whatsapp}?text=${msg}`} target="_blank" rel="noreferrer">
            <Icon name="whatsapp" /> Book an exchange
          </a>
          <p className="muted small">Final value after purity testing at the counter.</p>
        </div>
      </div>
    </section>
  );
}

export default function Rates() {
  const root = useRef();
  const { rates, change, history, ibja, spot, intl, status, source, asOf, updatedAt, refresh } = useRates();
  const [metal, setMetal] = useState('silver');
  const [busy, setBusy] = useState(false);
  useMeta('Today’s silver rate in Hyderabad', 'Live Hyderabad silver and gold rates with 10-day history, monthly highs and lows, and an old-silver exchange calculator.');
  usePageMotion(root);
  const pts = useMemo(
    () =>
      metal === 'silver'
        ? [...history.silver].reverse().map((r) => ({ v: r.kg, label: r.date.replace(/, \d{4}$/, '') }))
        : [...history.gold].reverse().map((r) => ({ v: r.g24 * 10, label: r.date.replace(/, \d{4}$/, '') })),
    [history, metal],
  );
  const parity = intl?.silver ? intl.silver * 1.06 : null;
  const goldPrem = intl?.gold24 ? (rates.gold24 / intl.gold24 - 1) * 100 : null;
  const silverPrem = intl?.silver ? (rates.silver / intl.silver - 1) * 100 : null;
  return (
    <div className="page rates" ref={root}>
      <section className="rates-hero dark">
        <div className="wrap">
          <p className="eyebrow">Hyderabad · {asOf || 'today'}</p>
          <Lines as="h1" className="display" immediate>
            Today’s <em>silver</em> rate
          </Lines>
          <div className="board">
            <div className="board-main">
              <div className="board-top">
                <span className={`pill ${status}`}>
                  <i /> {statusLabel(status)} · {source}
                </span>
                <button
                  className="btn btn-sm btn-light"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    await refresh();
                    setBusy(false);
                  }}>
                  {busy ? 'Refreshing…' : 'Refresh'}
                </button>
              </div>
              <small>Silver 999 · per kg</small>
              <Odometer value={rates.silver * 1000} className="huge" />
              <div className="board-sub">
                {change.silver && (
                  <span className={`chg ${change.silver.abs > 0 ? 'up' : change.silver.abs < 0 ? 'down' : ''}`}>
                    {change.silver.abs > 0 ? '▲' : change.silver.abs < 0 ? '▼' : '•'} {rupee(Math.abs(change.silver.abs))} ({change.silver.pct.toFixed(2)}%) vs previous day
                  </span>
                )}
                <span>
                  {rupee2(rates.silver)}/g · 92.5: {rupee2(rates.silver * 0.925)}/g · updated {timeAgo(updatedAt)}
                </span>
              </div>
            </div>
            <div className="board-side">
              <div>
                <small>Gold 24K · 10 g</small>
                <Odometer value={rates.gold24} />
              </div>
              <div>
                <small>Gold 22K · 10 g</small>
                <Odometer value={rates.gold22} />
              </div>
              <div>
                <small>Gold 24K · per gram</small>
                <Odometer value={rates.gold24 / 10} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec wrap">
        <div className="row-head">
          <h2 className="h3">Last {pts.length || 10} days</h2>
          <div className="seg-ctl">
            {[['silver', 'Silver /kg'], ['gold', 'Gold 24K /10g']].map(([v, l]) => (
              <button key={v} className={metal === v ? 'on' : ''} onClick={() => setMetal(v)}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="chart-card" data-reveal>
          <RateChart points={pts} unit={metal === 'silver' ? '/kg' : '/10g'} />
        </div>
        {history.months.length > 0 && (
          <div className="months" data-reveal>
            <h3 className="h4">Silver month by month · ₹ per kg</h3>
            <div className="tbl-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Open</th>
                    <th>Close</th>
                    <th>High</th>
                    <th>Low</th>
                    <th>Change</th>
                  </tr>
                </thead>
                <tbody>
                  {history.months.map((m) => {
                    const c = ((m.close - m.open) / m.open) * 100;
                    return (
                      <tr key={m.month}>
                        <td>{m.month}</td>
                        <td>{rupee(m.open)}</td>
                        <td>{rupee(m.close)}</td>
                        <td>{rupee(m.high)}</td>
                        <td>{rupee(m.low)}</td>
                        <td className={c > 0 ? 'up' : c < 0 ? 'down' : ''}>
                          {c > 0 ? '+' : ''}
                          {c.toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      <section className="sec wrap split top">
        <SectionHead eyebrow="Where the rate comes from" title={<>The same rate <em>Hyderabad</em> quotes</>} intro="Like other Indian jewellers, we price on the local Hyderabad market rate (excluding GST). If it is unavailable we fall back to the IBJA national benchmark, and label the price accordingly." />
        <div className="sources" data-reveal>
          <div>
            <span>Hyderabad city rate</span>
            <b>{rupee2(rates.silver)}/g</b>
            <small>{source}</small>
          </div>
          <div>
            <span>IBJA national benchmark</span>
            <b>{ibja ? `${rupee2(ibja.silver)}/g` : '—'}</b>
            <small>India Bullion &amp; Jewellers Association</small>
          </div>
          <div>
            <span>International silver + 6% duty</span>
            <b>{parity ? `${rupee2(parity)}/g` : '—'}</b>
            <small>{spot?.xagUsd ? `$${spot.xagUsd.toFixed(2)}/oz × ₹${spot.usdInr.toFixed(2)}${silverPrem != null ? ` · Hyderabad premium ${silverPrem > 0 ? '+' : ''}${silverPrem.toFixed(1)}%` : ''}` : 'Spot feed unavailable'}</small>
          </div>
          <div>
            <span>International gold 24K</span>
            <b>{intl?.gold24 ? `${rupee(intl.gold24 / 10)}/g` : '—'}</b>
            <small>{intl?.goldSource ? `${intl.goldSource}${goldPrem != null ? ` · Hyderabad premium ${goldPrem > 0 ? '+' : ''}${goldPrem.toFixed(1)}%` : ''}` : 'Feed unavailable'}</small>
          </div>
          <Link to="/faq" viewTransition className="link-arrow">
            How pricing works <Icon name="arrow" size={16} />
          </Link>
        </div>
      </section>
      <Exchange />
    </div>
  );
}
