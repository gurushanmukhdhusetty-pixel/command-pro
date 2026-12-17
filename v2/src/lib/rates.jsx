import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { FALLBACK_RATES } from '../config';
import { load, save } from './storage';

const Ctx = createContext(null);
const POLL_MS = 60_000;
const RETRY_MS = 15_000;
const sane = (r) => r && r.silver > 30 && r.silver < 2000 && r.gold24 > 20000 && r.gold24 < 1000000;

async function fetchJSON(url, ms = 9000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
    if (!r.ok) throw new Error(String(r.status));
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}

function change(series, key) {
  if (!series || series.length < 2) return null;
  const [a, b] = series;
  const d = a[key] - b[key];
  return { abs: d, pct: b[key] ? (d / b[key]) * 100 : 0 };
}

export function RatesProvider({ children }) {
  const cached = load('vch2.rates', null);
  const [data, setData] = useState(cached?.data || { india: FALLBACK_RATES });
  const [status, setStatus] = useState(cached ? 'cached' : 'loading');
  const [updatedAt, setUpdatedAt] = useState(cached?.at || null);
  const [prev, setPrev] = useState(null);
  const dataRef = useRef(data);

  const refresh = useCallback(async () => {
    try {
      const d = await fetchJSON('/api/rates');
      if (!sane(d.india)) throw new Error('no rates');
      setPrev(dataRef.current.india);
      dataRef.current = d;
      setData(d);
      const at = Date.now();
      setUpdatedAt(at);
      setStatus('live');
      save('vch2.rates', { data: d, at });
      return true;
    } catch {
      setStatus((s) => (s === 'live' ? 'live' : cached ? 'cached' : 'fallback'));
      return false;
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let timer;
    let alive = true;
    const loop = async () => {
      const ok = await refresh();
      if (alive) timer = setTimeout(loop, ok ? POLL_MS : RETRY_MS);
    };
    loop();
    const onVis = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      alive = false;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [refresh]);

  const value = useMemo(() => {
    const india = sane(data.india) ? data.india : FALLBACK_RATES;
    const h = data.history || {};
    return {
      rates: { silver: india.silver, gold24: india.gold24, gold22: india.gold22 || india.gold24 * 0.916 },
      source: india.source,
      asOf: india.asOf,
      ibja: data.ibja || null,
      spot: data.spot || null,
      intl: data.intl || null,
      history: { silver: h.silver || [], gold: h.gold || [], months: h.months || [] },
      change: { silver: change(h.silver, 'kg'), gold24: change(h.gold, 'g24') },
      prev,
      status,
      updatedAt,
      refresh,
    };
  }, [data, prev, status, updatedAt, refresh]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useRates = () => useContext(Ctx);
export const statusLabel = (s) => ({ live: 'Live', cached: 'Last known', fallback: 'Indicative', loading: 'Updating' })[s] || 'Live';
