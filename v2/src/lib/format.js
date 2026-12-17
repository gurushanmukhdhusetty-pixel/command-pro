const inr0 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num0 = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const num2 = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
export const rupee = (v) => inr0.format(Math.round(v || 0));
export const rupee2 = (v) => inr2.format(v || 0);
export const int = (v) => num0.format(Math.round(v || 0));
export const n2 = (v) => num2.format(v || 0);
export const grams = (g) => (g >= 1000 ? `${n2(g / 1000)} kg` : `${n2(g)} g`);
export const pct = (v, d = 1) => `${v > 0 ? '+' : ''}${v.toFixed(d)}%`;
export function timeAgo(ts) {
  if (!ts) return '—';
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 20) return 'just now';
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  return new Date(ts).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' });
}
