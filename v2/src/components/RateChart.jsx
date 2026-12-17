import { useMemo, useState } from 'react';
import { rupee } from '../lib/format';

// Real price history (oldest → newest) as an area chart with hover read-out.
export default function RateChart({ points, unit = '/kg', height = 280 }) {
  const W = 900, H = height, P = { l: 12, r: 70, t: 24, b: 34 };
  const [hover, setHover] = useState(null);
  const d = useMemo(() => {
    if (!points?.length) return null;
    const vals = points.map((p) => p.v);
    const min = Math.min(...vals), max = Math.max(...vals);
    const pad = (max - min) * 0.25 || max * 0.02;
    const lo = min - pad, hi = max + pad;
    const x = (i) => P.l + (i / Math.max(1, points.length - 1)) * (W - P.l - P.r);
    const y = (v) => P.t + (1 - (v - lo) / (hi - lo)) * (H - P.t - P.b);
    const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
    const ticks = [0, 0.5, 1].map((k) => lo + k * (hi - lo));
    return { x, y, line, ticks, area: `${line} L${x(points.length - 1)},${H - P.b} L${x(0)},${H - P.b}Z` };
  }, [points, H]);
  if (!d) return <div className="chart-empty">History will appear once the live feed responds.</div>;
  const last = points.length - 1;
  const h = hover ?? last;
  return (
    <svg
      className="chart"
      viewBox={`0 0 ${W} ${H}`}
      onMouseLeave={() => setHover(null)}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const fx = ((e.clientX - r.left) / r.width) * W;
        const i = Math.round(((fx - P.l) / (W - P.l - P.r)) * (points.length - 1));
        setHover(Math.max(0, Math.min(last, i)));
      }}>
      <defs>
        <linearGradient id="rc-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity=".22" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      {d.ticks.map((v, i) => (
        <g key={i}>
          <line x1={P.l} x2={W - P.r} y1={d.y(v)} y2={d.y(v)} className="grid" />
          <text x={W - P.r + 8} y={d.y(v) + 4} className="axis">
            {rupee(v)}
          </text>
        </g>
      ))}
      <path d={d.area} fill="url(#rc-fill)" />
      <path d={d.line} fill="none" stroke="currentColor" strokeWidth="2" />
      {points.map((p, i) => (
        <circle key={i} cx={d.x(i)} cy={d.y(p.v)} r={i === h ? 5 : 2.5} className={i === h ? 'pt on' : 'pt'} />
      ))}
      <text x={P.l} y={H - 10} className="axis">
        {points[0].label}
      </text>
      <text x={W - P.r} y={H - 10} className="axis" textAnchor="end">
        {points[last].label}
      </text>
      <g transform={`translate(${Math.min(Math.max(d.x(h), 90), W - P.r - 90)}, ${P.t - 6})`}>
        <text textAnchor="middle" className="tip">
          {points[h].label} · {rupee(points[h].v)}
          {unit}
        </text>
      </g>
    </svg>
  );
}
