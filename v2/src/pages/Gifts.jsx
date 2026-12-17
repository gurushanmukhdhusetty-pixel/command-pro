import { useMemo, useRef, useState } from 'react';
import ProductCard from '../components/ProductCard';
import Icon from '../components/Icon';
import { Lines, usePageMotion, useMeta } from '../lib/motion';
import { useRates } from '../lib/rates';
import { priceProduct } from '../lib/pricing';
import { rupee } from '../lib/format';
import { PRODUCTS } from '../data/catalog';

const OCCASIONS = [
  ['wedding', 'A wedding gift', 'gift'],
  ['bride', 'For the bride', 'sparkle'],
  ['home', 'Housewarming', 'home'],
  ['baby', 'A new baby', 'heart'],
  ['festival', 'Festival & pooja', 'coin'],
  ['self', 'Just because', 'sparkle'],
];
const BUDGETS = [
  ['u15', 'Under ₹15,000', 0, 15000],
  ['15-40', '₹15,000 – ₹40,000', 15000, 40000],
  ['40-90', '₹40,000 – ₹90,000', 40000, 90000],
  ['90+', '₹90,000 and above', 90000, Infinity],
  ['any', 'Any budget', 0, Infinity],
];
const STYLES = [
  ['oxidised', 'Oxidised & tribal', 'Darkened recesses, mirrors, ghungroos'],
  ['temple', 'Temple & traditional', 'Lakshmi motifs, peacocks, gold polish'],
  ['polished', 'Polished & classic', 'Bright silver, clean lines'],
  ['any', 'Surprise me', 'Show the best match'],
];

export default function Gifts() {
  const root = useRef();
  const { rates } = useRates();
  const [step, setStep] = useState(0);
  const [a, setA] = useState({});
  useMeta('Silver gift finder', 'Find the right silver gift in three quick questions.');
  usePageMotion(root, [step]);
  const results = useMemo(() => {
    if (step < 3) return [];
    const b = BUDGETS.find((x) => x[0] === a.budget);
    return PRODUCTS.map((p) => {
      const price = priceProduct(p, rates.silver).total;
      let s = 0;
      const why = [];
      if (p.tags.includes(a.occasion)) (s += 5), why.push(OCCASIONS.find((o) => o[0] === a.occasion)[1]);
      if (price >= b[2] && price <= b[3]) (s += 4), why.push(`within ${b[1].toLowerCase()}`);
      else s -= Math.min(4, Math.abs(price - (price < b[2] ? b[2] : b[3])) / 15000);
      if (a.style === 'any' || p.tags.includes(a.style)) (s += 2), a.style !== 'any' && why.push(STYLES.find((x) => x[0] === a.style)[1].toLowerCase());
      return { p, s, why, price };
    })
      .sort((x, y) => y.s - x.s)
      .slice(0, 6);
  }, [step, a, rates.silver]);
  const choose = (k, v) => {
    setA((s) => ({ ...s, [k]: v }));
    setStep((s) => s + 1);
  };
  const Q = ({ n, title, children }) => (
    <section className="gq" data-reveal>
      <p className="eyebrow">Question {n} of 3</p>
      <h2 className="h2">{title}</h2>
      <div className="gq-opts">{children}</div>
    </section>
  );
  return (
    <div className="page gifts" ref={root}>
      <section className="tr-hero">
        <div className="wrap">
          <p className="eyebrow">Gift finder</p>
          <Lines as="h1" className="display" immediate>
            The right <em>silver</em> gift
          </Lines>
          <div className="g-steps">
            {['Occasion', 'Budget', 'Style', 'Your shortlist'].map((t, i) => (
              <button key={t} className={i === step ? 'on' : i < step ? 'done' : ''} disabled={i > step} onClick={() => setStep(i)}>
                <span>{i + 1}</span>
                {t}
              </button>
            ))}
          </div>
        </div>
      </section>
      <div className="wrap" key={step}>
        {step === 0 && (
          <Q n={1} title="What’s the occasion?">
            {OCCASIONS.map(([k, t, ic]) => (
              <button key={k} className={`gopt ${a.occasion === k ? 'on' : ''}`} onClick={() => choose('occasion', k)}>
                <Icon name={ic} size={28} stroke={1.2} />
                <b>{t}</b>
              </button>
            ))}
          </Q>
        )}
        {step === 1 && (
          <Q n={2} title="What would you like to spend?">
            {BUDGETS.map(([k, t]) => (
              <button key={k} className={`gopt ${a.budget === k ? 'on' : ''}`} onClick={() => choose('budget', k)}>
                <b>{t}</b>
              </button>
            ))}
          </Q>
        )}
        {step === 2 && (
          <Q n={3} title="Which style feels right?">
            {STYLES.map(([k, t, d]) => (
              <button key={k} className={`gopt ${a.style === k ? 'on' : ''}`} onClick={() => choose('style', k)}>
                <b>{t}</b>
                <small>{d}</small>
              </button>
            ))}
          </Q>
        )}
        {step === 3 && (
          <section className="gq">
            <div className="row-head">
              <h2 className="h2">
                Your <em>shortlist</em>
              </h2>
              <button className="btn btn-line" onClick={() => (setA({}), setStep(0))}>
                Start again
              </button>
            </div>
            <div className="grid">
              {results.map(({ p, why }) => (
                <div key={p.id} className="g-res">
                  <ProductCard p={p} sizes="(max-width: 820px) 50vw, 33vw" />
                  {why.length > 0 && <p className="g-why">✦ {why.join(' · ')}</p>}
                </div>
              ))}
            </div>
            <p className="muted small">Prices at today’s rate of {rupee(rates.silver)}/g, including GST.</p>
          </section>
        )}
      </div>
    </div>
  );
}
