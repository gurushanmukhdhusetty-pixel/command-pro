// Store details — replace the placeholders with Krishna Jewelers' real details.
export const STORE = {
  name: 'Krishna Jewelers',
  city: 'Hyderabad',
  phoneDisplay: '+91 90000 00000',
  phone: '+919000000000',
  whatsapp: '919000000000', // digits only, with country code
  email: 'hello@krishnajewelers.in',
  address: ['Krishna Jewelers', 'Pathergatti Road, near Charminar', 'Hyderabad, Telangana 500002'],
  mapQuery: 'Pathergatti Road, Charminar, Hyderabad',
  hours: [
    ['Mon – Sat', '10:30 am – 8:30 pm'],
    ['Sunday', '11:00 am – 6:00 pm'],
  ],
  gstin: '36XXXXXXXXXXXZX',
};

export const PRICING = {
  gstPct: 3, // GST on jewellery & bullion
  hallmarkFee: 45, // BIS HUID fee per piece
  exchangeDeductionPct: 5, // melting / testing loss on old silver exchange
  lockMinutes: 15, // "lock this price" window
};

// Used only if every live source is unreachable and nothing is cached (Hyderabad, 17 Dec 2026)
export const FALLBACK_RATES = { silver: 165, gold24: 127640, gold22: 117000, source: 'Hyderabad rate · 17 Dec 2026', asOf: 'Dec 17, 2026' };
