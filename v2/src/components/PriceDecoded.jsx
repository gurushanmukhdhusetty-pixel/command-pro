import { useState } from 'react';
import { priceProduct, PURITY } from '../lib/pricing';
import { rupee, rupee2 } from '../lib/format';
import { PRICING } from '../config';

// Stacked bar of where the money goes, with a "what if silver moves" slider.
export default function PriceDecoded({ p, rate, compact = false }) {
  const [shift, setShift] = useState(0);
  const base = priceProduct(p, rate);
  const pr = priceProduct(p, rate, shift / 100);
  const segs = [
    { k: 'metal', label: 'Silver value', v: pr.metal, note: `${p.weight} g × ${rupee2(pr.rate)}/g${PURITY[p.purity].factor < 1 ? ` × ${PURITY[p.purity].factor * 100}% purity` : ' · 99.9 fine'}` },
    { k: 'making', label: 'Craftsmanship', v: pr.making, note: `₹${p.making}/g making` },
    ...(pr.extrasTotal ? [{ k: 'extras', label: 'Stones & finishes', v: pr.extrasTotal, note: pr.extras.map((e) => e.label).join(', ') }] : []),
    { k: 'hall', label: 'BIS hallmark', v: pr.hallmark, note: 'HUID per piece' },
    { k: 'gst', label: `GST ${PRICING.gstPct}%`, v: pr.gst, note: 'CGST 1.5% + SGST 1.5%' },
  ];
  const diff = pr.total - base.total;
  return (
    <div className={`decoded ${compact ? 'compact' : ''}`}>
      <div className="dec-bar" role="img" aria-label="Price breakdown">
        {segs.map((s) => (
          <span key={s.k} className={`seg seg-${s.k}`} style={{ flexGrow: Math.max(s.v, pr.total * 0.012) }} title={`${s.label}: ${rupee(s.v)}`} />
        ))}
      </div>
      <ul className="dec-list">
        {segs.map((s) => (
          <li key={s.k}>
            <i className={`dot seg-${s.k}`} />
            <span>
              {s.label}
              <small>{s.note}</small>
            </span>
            <b>{rupee(s.v)}</b>
            <em>{((s.v / pr.total) * 100).toFixed(0)}%</em>
          </li>
        ))}
        <li className="dec-total">
          <span>Total</span>
          <b>{rupee(pr.total)}</b>
        </li>
      </ul>
      {!compact && (
        <div className="dec-whatif">
          <label htmlFor={`wi-${p.id}`}>
            What if silver moves <b>{shift > 0 ? `+${shift}` : shift}%</b>
            {shift !== 0 && (
              <span className={diff > 0 ? 'up' : 'down'}>
                {' '}
                → {diff > 0 ? '+' : '−'}
                {rupee(Math.abs(diff))}
              </span>
            )}
          </label>
          <input id={`wi-${p.id}`} type="range" min="-15" max="15" step="1" value={shift} onChange={(e) => setShift(+e.target.value)} />
          <div className="dec-scale">
            <span>−15%</span>
            <span>today</span>
            <span>+15%</span>
          </div>
        </div>
      )}
    </div>
  );
}
