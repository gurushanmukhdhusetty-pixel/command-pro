// Krishna v2 · /api/rates — live Hyderabad silver & gold rates + real history.
// Priority: store board rate (env) → Goodreturns Hyderabad city rate (what Google shows) → IBJA benchmark.
// Also returns 10-day daily history, monthly open/close/high/low, and international spot for reference.
// All INR rates exclude GST. Cached at the edge for 5 minutes.
const TIMEOUT = 8000;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36';

async function get(url, json = false) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': UA, Accept: json ? 'application/json' : 'text/html', 'Accept-Language': 'en-IN,en;q=0.9' } });
    if (!r.ok) throw new Error(`${new URL(url).host} ${r.status}`);
    return json ? r.json() : r.text();
  } finally {
    clearTimeout(t);
  }
}

const num = (s) => +String(s).replace(/,/g, '');
export const text = (h) =>
  h
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x20b9;|&#8377;/gi, '₹')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ');

export function parseGoodreturns(silverHtml, goldHtml) {
  const st = text(silverHtml);
  const gt = text(goldHtml);
  const sSec = st.slice(st.indexOf('for Last 10 Days'), st.indexOf('for Last 10 Days') + 3000);
  const silver = [...sSec.matchAll(/([A-Z][a-z]{2} \d{1,2}, \d{4}) ₹([\d,]+) ₹([\d,]+) ₹([\d,]+)/g)].map((m) => ({ date: m[1], kg: num(m[4]) }));
  const gSec = gt.slice(gt.indexOf('for Last 10 Days'), gt.indexOf('for Last 10 Days') + 3000);
  const gold = [...gSec.matchAll(/([A-Z][a-z]{2} \d{1,2}, \d{4}) ₹([\d,]+)(?: \([^)]*\))? ₹([\d,]+)/g)].map((m) => ({ date: m[1], g24: num(m[2]), g22: num(m[3]) }));
  const months = [
    ...st.matchAll(/Silver Price Movement in Hyderabad, ([A-Za-z]+ \d{4}) Silver Rates 1 Kg 1 [A-Za-z]+ rate ([\d,]+) \d{1,2} [A-Za-z]+ rate ([\d,]+) Highest rate in [A-Za-z]+ ([\d,]+) \(([^)]*)\) Lowest rate in [A-Za-z]+ ([\d,]+) \(([^)]*)\)/g),
  ].map((m) => ({ month: m[1], open: num(m[2]), close: num(m[3]), high: num(m[4]), highOn: m[5], low: num(m[6]), lowOn: m[7] }));
  const g24now = gt.match(/24K Gold \/g ₹([\d,]+)/);
  const g22now = gt.match(/22K Gold \/g ₹([\d,]+)/);
  if (!silver.length || !g24now) throw new Error('goodreturns: pattern not found');
  return {
    india: {
      silver: silver[0].kg / 1000,
      gold24: num(g24now[1]) * 10,
      gold22: g22now ? num(g22now[1]) * 10 : null,
      asOf: silver[0].date,
      source: 'Goodreturns · Hyderabad',
    },
    history: { silver, gold, months },
  };
}

async function goodreturns() {
  const [s, g] = await Promise.all([get('https://www.goodreturns.in/silver-rates/hyderabad.html'), get('https://www.goodreturns.in/gold-rates/hyderabad.html')]);
  return parseGoodreturns(s, g);
}

async function ibja() {
  const h = await get('https://ibjarates.com/');
  const f = (id) => {
    const m = h.match(new RegExp(`id="${id}"[^>]*>\\s*([\\d,.]+)\\s*<`));
    return m ? num(m[1]) : NaN;
  };
  const silverKg = f('lblSilver999_PM') || f('lblSilver999_AM');
  const g999 = f('lblGold999_PM') || f('lblGold999_AM');
  const g916 = f('lblGold916_PM') || f('lblGold916_AM');
  if (!(silverKg > 0 && g999 > 0)) throw new Error('ibja: fields not found');
  return { silver: silverKg / 1000, gold24: g999, gold22: g916 || null, source: 'IBJA benchmark' };
}

// International gold in INR by carat (goldprice.dev, ~15-min delayed) — reference + last-resort fallback
async function goldprice() {
  const d = await get('https://api.goldprice.dev/v1/carat?currency=INR', true);
  const g24 = +d.price_gram_24k, g22 = +d.price_gram_22k;
  if (!(g24 > 0)) throw new Error('goldprice.dev: no data');
  return { gold24PerGram: g24, gold22PerGram: g22, delayedMinutes: d.delayed_minutes, at: d.timestamp, source: 'goldprice.dev' };
}

async function spot() {
  const [ag, au, fx] = await Promise.all([
    get('https://api.gold-api.com/price/XAG', true),
    get('https://api.gold-api.com/price/XAU', true),
    get('https://open.er-api.com/v6/latest/USD', true).then((d) => d.rates.INR),
  ]);
  return { xagUsd: +ag.price, xauUsd: +au.price, usdInr: +fx };
}

const sane = (r) => r && r.silver > 30 && r.silver < 2000 && r.gold24 > 20000 && r.gold24 < 1000000;

// Optional store board rate, set in Vercel → Settings → Environment Variables (₹ per gram / per 10 g)
function board() {
  const s = +(process.env.KJ_SILVER_PER_GRAM || process.env.VCH_SILVER_PER_GRAM);
  const g = +(process.env.KJ_GOLD24_PER_10G || process.env.VCH_GOLD24_PER_10G);
  if (!(s > 0)) return null;
  return { silver: s, gold24: g > 0 ? g : null, gold22: g > 0 ? g * 0.916 : null, source: 'Krishna store board rate' };
}

export default async function handler(req, res) {
  const [gr, ib, sp, gp] = await Promise.allSettled([goodreturns(), ibja(), spot(), goldprice()]);
  const grV = gr.status === 'fulfilled' ? gr.value : null;
  const ibV = ib.status === 'fulfilled' && sane(ib.value) ? ib.value : null;
  const spV = sp.status === 'fulfilled' ? sp.value : null;
  const gpV = gp.status === 'fulfilled' ? gp.value : null;
  // international reference: gold from goldprice.dev, silver from spot × USD/INR
  const intl = {
    gold24: gpV ? gpV.gold24PerGram * 10 : spV ? ((spV.xauUsd * spV.usdInr) / 31.1035) * 10 : null,
    gold22: gpV ? gpV.gold22PerGram * 10 : null,
    silver: spV ? (spV.xagUsd * spV.usdInr) / 31.1035 : null,
    goldSource: gpV ? `goldprice.dev · ${gpV.delayedMinutes}-min delay` : spV ? 'gold-api.com spot' : null,
    goldAt: gpV?.at || null,
  };
  // last resort: international + 6% import duty, clearly labelled
  const DUTY = 1.06;
  const intlMarket = intl.silver && intl.gold24 ? { silver: intl.silver * DUTY, gold24: intl.gold24 * DUTY, gold22: intl.gold22 ? intl.gold22 * DUTY : null, source: 'International rate + 6% duty' } : null;
  const market = grV && sane(grV.india) ? grV.india : ibV || (sane(intlMarket) ? intlMarket : null);
  const b = board();
  const india = b ? { ...market, ...Object.fromEntries(Object.entries(b).filter(([, v]) => v != null)) } : market;
  const body = {
    india: india || null,
    ibja: ibV,
    history: grV?.history || { silver: [], gold: [], months: [] },
    spot: spV,
    intl,
    at: Date.now(),
    errors: [gr, ib, sp, gp].filter((x) => x.status === 'rejected').map((x) => String(x.reason?.message || x.reason)),
  };
  if (!sane(india)) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json(body);
  }
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=900');
  res.status(200).json(body);
}
