// Pricing engine — mirrors how Indian silver jewellers bill:
// metal value (weight × rate × purity) + making + stones/finishes + HUID hallmark, then 3% GST.
import { PRICING } from '../config';

export const PURITY = {
  999: { label: '99.9 Fine silver', short: '99.9', factor: 1 },
  925: { label: '92.5 Sterling silver', short: '92.5', factor: 0.925 },
};

export function priceProduct(p, silverRate, shift = 0) {
  const rate = silverRate * (1 + shift);
  const factor = PURITY[p.purity]?.factor ?? 0.925;
  const metal = p.weight * rate * factor;
  const making = p.weight * p.making;
  const extras = (p.extras || []).map((e) => ({ label: e.label, amount: +e.amount }));
  const extrasTotal = extras.reduce((s, e) => s + e.amount, 0);
  const hallmark = PRICING.hallmarkFee;
  const taxable = metal + making + extrasTotal + hallmark;
  const gst = (taxable * PRICING.gstPct) / 100;
  return { rate, factor, metal, making, extras, extrasTotal, hallmark, taxable, gst, total: Math.round(taxable + gst) };
}

export function priceBullion(b, rates) {
  const perGram = b.metal === 'gold' ? rates.gold24 / 10 : rates.silver;
  const base = perGram * b.weight * (b.purity / 999);
  const gst = ((base + b.premium) * PRICING.gstPct) / 100;
  const spread = b.metal === 'gold' ? 0.01 : 0.025;
  return { base, premium: b.premium, gst, total: Math.round(base + b.premium + gst), buyback: Math.round(base * (1 - spread)), spread };
}

export const EXCHANGE_PURITY = [
  { id: '999', label: '99.9 — coins, bars, pooja silver', factor: 0.999 },
  { id: '925', label: '92.5 — sterling jewellery', factor: 0.925 },
  { id: '900', label: '90 — older articles', factor: 0.9 },
  { id: '800', label: '80 — old payals & kadas', factor: 0.8 },
  { id: '700', label: 'Not sure — estimate at 70', factor: 0.7 },
];

export function exchangeValue(weight, factor, silverRate) {
  const fine = weight * factor;
  const gross = fine * silverRate;
  const deduction = (gross * PRICING.exchangeDeductionPct) / 100;
  return { fine, gross, deduction, net: Math.round(gross - deduction) };
}
