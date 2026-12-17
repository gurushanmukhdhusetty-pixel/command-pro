// Krishna v2 catalogue — only pieces with real photography (or photoreal studio renders).
export const LINES = {
  bridal: {
    id: 'bridal',
    name: 'Nizam Bridal',
    kicker: 'For the wedding',
    tagline: 'Heirloom oxidised silver for the mandap, the mehendi and every ceremony in between.',
    hero: 'lakshmi-temple-choker-set',
  },
  everyday: {
    id: 'everyday',
    name: 'Everyday Silver',
    kicker: 'For every day',
    tagline: 'Chokers, pendants and rings light enough to live in — and priced honestly on weight.',
    hero: 'everyday-choker-jhumka-set',
  },
  home: {
    id: 'home',
    name: 'Pooja & Home',
    kicker: 'For the altar',
    tagline: 'Pure 99.9 silver for the pooja room and the dining table, made to be passed down.',
    hero: 'ashtalakshmi-kalash',
  },
};

const x = (label, amount) => ({ label, amount });

// tags → gift finder (occasion: wedding, bride, home, baby, festival, self; style: oxidised, polished, temple)
export const PRODUCTS = [
  // ───────── Nizam Bridal ─────────
  { id: 'mandala-oxidised-bridal-set', name: 'Mandala Oxidised Bridal Set', line: 'bridal', category: 'Bridal Sets', slot: 'set', purity: 925, weight: 186, making: 140, extras: [x('Ghungroo work', 1200)], badge: 'Signature', tags: ['wedding', 'bride', 'oxidised'], pieces: 'Necklace · jhumkas · 4 bangles · pendant chain · ring', description: 'A complete oxidised trousseau — a mandala collar necklace, dome jhumkas, a stack of four carved bangles, a long mandala pendant chain and an adjustable ring.', details: ['Hand-oxidised 92.5 sterling silver', 'Adjustable thread closure', 'BIS hallmarked, HUID on every piece'] },
  { id: 'darpan-mirror-bridal-set', name: 'Darpan Mirror Bridal Set', line: 'bridal', category: 'Bridal Sets', slot: 'set', purity: 925, weight: 228, making: 150, extras: [x('Mirror (darpan) work', 1800), x('Ghungroo work', 1400)], badge: 'Signature', tags: ['wedding', 'bride', 'oxidised'], pieces: 'Collar · maang tikka · jhumkas · ear cuffs · bangles · ring', description: 'A square mirror-set collar with mini jhumka drops, with matching maang tikka, jhumkas, ear cuffs, ghungroo bangles and ring.', details: ['7-piece set', 'Hand-set mirror work', 'Ghungroo bangles'] },
  { id: 'lakshmi-temple-choker-set', name: 'Lakshmi Temple Choker Set', line: 'bridal', category: 'Bridal Sets', slot: 'set', purity: 925, weight: 158, making: 160, extras: [x('Ghungroo work', 1100)], badge: 'Temple work', tags: ['wedding', 'bride', 'temple'], pieces: 'Choker · jhumkas · jhumka tikka · ear chains', description: 'A wide temple choker of Lakshmi panels and rosettes with a ghungroo fringe, with jhumkas, a jhumka maang tikka and ear chains.', details: ['Repoussé Lakshmi panels', 'Black thread dori', 'Oxidised 92.5 silver'] },
  { id: 'rajwadi-choker-tikka-cuff', name: 'Rajwadi Choker, Tikka & Cuff', line: 'bridal', category: 'Bridal Sets', slot: 'set', purity: 925, weight: 214, making: 150, extras: [x('Kundan stones', 1600), x('Ghungroo work', 1300)], tags: ['wedding', 'bride', 'oxidised'], pieces: 'Choker · passa tikka · cuff · earrings', description: 'A Rajwadi kundan panel choker with a peacock passa tikka, a ghungroo cuff and earrings.', details: ['Kundan stones', 'Black thread dori', 'Oxidised 92.5 silver'] },
  { id: 'peacock-long-haaram-set', name: 'Peacock Long Haaram Set', line: 'bridal', category: 'Bridal Sets', slot: 'set', purity: 925, weight: 176, making: 140, extras: [], tags: ['wedding', 'bride', 'temple'], pieces: 'Long haaram · short necklace · studs · rings · bangles', description: 'A long haaram with a peacock pendant and a short collar, with studs, toe rings, a cocktail ring and lotus-bud bangles.', details: ['Long haaram + short necklace', 'Oxidised finish', 'Hook closures'] },
  { id: 'black-bead-choker-earchain-set', name: 'Black Bead Choker & Ear Chains', line: 'bridal', category: 'Bridal Sets', slot: 'set', purity: 925, weight: 136, making: 140, extras: [x('Black beads', 600)], badge: 'New in', tags: ['wedding', 'bride', 'oxidised', 'festival'], pieces: 'Choker · jhumkas with ear chains · maang tikka', description: 'A black bead choker with oxidised rosettes, mandala jhumkas with ear chains and a matching maang tikka.', details: ['Black glass beads', 'Oxidised finish', 'Adjustable'] },
  { id: 'peacock-pendant-long-set', name: 'Peacock Pendant Long Set', line: 'bridal', category: 'Bridal Sets', slot: 'set', purity: 925, weight: 148, making: 140, extras: [], tags: ['wedding', 'bride', 'temple'], pieces: 'Long necklace · jhumkas · ring · nose pin · kada', description: 'A long chain with a peacock mandala pendant, jhumkas, a cocktail ring, a nose pin and an open kada.', details: ['5 pieces', 'Oxidised finish'] },
  { id: 'ghungroo-collar-jhumka-set', name: 'Ghungroo Collar & Jhumkas', line: 'bridal', category: 'Necklaces', slot: 'necklace', purity: 925, weight: 122, making: 150, extras: [x('Ghungroo work', 900)], tags: ['wedding', 'bride', 'oxidised', 'festival'], pieces: 'Collar necklace · jhumkas', description: 'A heavy collar of crescent motifs finished in a cascade of ghungroos, with chandelier jhumkas.', details: ['Hook closure', 'Oxidised 92.5 silver'] },
  { id: 'charminar-oxidised-jhumkas', name: 'Charminar Arch Jhumkas', line: 'bridal', category: 'Earrings', slot: 'earrings', purity: 925, weight: 34.2, making: 160, extras: [x('Pearl drops', 900)], tags: ['bride', 'festival', 'self', 'polished'], pieces: 'Pair', description: 'Bell jhumkas engraved with the minaret arches of the Charminar, finished with a pearl fringe.', details: ['92.5 sterling silver', 'Pearl fringe', 'Push-back with ear-chain loop'] },
  { id: 'pearl-drop-bridal-jhumkas', name: 'Gold-Polish Pearl Jhumkas', line: 'bridal', category: 'Earrings', slot: 'earrings', purity: 925, weight: 28.5, making: 190, extras: [x('Ruby & pearl setting', 1400), x('1-micron gold polish', 950)], tags: ['bride', 'wedding', 'festival', 'temple'], pieces: 'Pair', description: 'Gold-polished jhumkas with a ruby flower stud and a cascade of pearls — light enough to wear through the muhurtham and the reception.', details: ['Gold polish over 92.5 silver', 'Lab ruby flower stud', 'Pearl fringe'] },
  { id: 'royal-carved-kada', name: 'Royal Carved Kada (Pair)', line: 'bridal', category: 'Bangles', slot: 'bangles', purity: 925, weight: 92, making: 110, extras: [], tags: ['bride', 'wedding', 'self', 'polished'], sizes: ['2.2', '2.4', '2.6', '2.8'], pieces: 'Pair', description: 'A pair of solid kadas with beaded rims and hand-carved floral bands — heavy, substantial and polished to a mirror finish.', details: ['Solid, not hollow', 'Screw-open', 'Pair'] },

  // ───────── Everyday Silver ─────────
  { id: 'everyday-choker-jhumka-set', name: 'Everyday Choker & Jhumkas', line: 'everyday', category: 'Necklaces', slot: 'necklace', purity: 925, weight: 33, making: 170, extras: [], tags: ['self', 'festival', 'oxidised'], pieces: 'Choker · jhumkas', description: 'A slim leaf-edge oxidised choker with small dome jhumkas — light enough for every day.', details: ['Adjustable chain', 'Oxidised finish'] },
  { id: 'mandala-pendant-chain', name: 'Mandala Pendant & Studs', line: 'everyday', category: 'Pendants', slot: 'pendant', purity: 925, weight: 31, making: 170, extras: [], tags: ['self', 'festival', 'oxidised'], pieces: 'Pendant on snake chain · studs', description: 'An openwork mandala pendant on a snake chain with matching cluster studs.', details: ['Snake chain, 18 in', 'Hook clasp'] },
  { id: 'kahani-story-choker', name: 'Kahani Story Choker', line: 'everyday', category: 'Necklaces', slot: 'necklace', purity: 925, weight: 56, making: 170, extras: [x('Pearl drops', 300)], badge: 'New in', tags: ['self', 'festival', 'oxidised'], pieces: 'Choker · earrings', description: 'A storytelling choker of tiny figures, umbrellas and birds with pearl drops — playful oxidised silver.', details: ['Pearl drops', 'Thread closure'] },
  { id: 'banjara-tribal-choker', name: 'Banjara Tribal Choker', line: 'everyday', category: 'Necklaces', slot: 'necklace', purity: 925, weight: 74, making: 150, extras: [x('Ghungroo work', 600)], tags: ['self', 'festival', 'oxidised'], pieces: 'Choker · earrings', description: 'A bold tribal-panel choker with a dense ghungroo fringe and matching drop earrings.', details: ['Adjustable', 'Oxidised 92.5 silver'] },
  { id: 'noor-mirror-choker', name: 'Mirror Panel Choker', line: 'everyday', category: 'Necklaces', slot: 'necklace', purity: 925, weight: 78, making: 150, extras: [x('Mirror work', 700)], tags: ['self', 'festival', 'oxidised'], pieces: 'Choker · earrings', description: 'Square mirror panels with ghungroo clusters on a black dori, with matching mirror earrings.', details: ['Mirror work', 'Adjustable dori'] },
  { id: 'mirror-hasli-jhumka-set', name: 'Mirror Hasli & Jhumkas', line: 'everyday', category: 'Necklaces', slot: 'necklace', purity: 925, weight: 64, making: 150, extras: [x('Mirror work', 600)], tags: ['self', 'festival', 'oxidised'], pieces: 'Hasli necklace · jhumkas', description: 'A hasli of beaded bars and round mirrors with ghungroo drops, with mini jhumkas.', details: ['Mirror work', 'Black thread dori'] },
  { id: 'haath-phool-ring-chain', name: 'Haath Phool Ring Chain', line: 'everyday', category: 'Rings', slot: 'rings', purity: 925, weight: 14, making: 190, extras: [], badge: 'Gift idea', tags: ['self', 'festival', 'bride', 'oxidised'], pieces: 'Two linked rings', description: 'A flower ring linked by a fine chain to a ghungroo statement ring — a modern haath phool.', details: ['Two adjustable rings', 'Ghungroo drops'] },

  // ───────── Pooja & Home ─────────
  { id: 'ashtalakshmi-kalash', name: 'Ashtalakshmi Kalash', line: 'home', category: 'Pooja Articles', purity: 999, weight: 262, making: 85, extras: [], badge: 'Signature', tags: ['home', 'festival', 'wedding'], pieces: 'Kalash · leaves · coconut', description: 'A hand-chased kalash with an arched band, a mango-leaf crown and a removable silver coconut.', details: ['99.9 fine silver', 'Height ~6.5 in', 'Gift box'] },
  { id: 'akhand-silver-diya', name: 'Akhand Silver Diya (Pair)', line: 'home', category: 'Lamps', purity: 999, weight: 82, making: 70, extras: [], tags: ['home', 'festival'], pieces: 'Pair', description: 'Deep-bowl diyas with a footed base and a long spout for a steady akhand jyoti — the classic Deepavali gift.', details: ['99.9 fine silver', 'Diameter ~2.8 in'] },
  { id: 'royal-pooja-thali-set', name: 'Royal Pooja Thali Set', line: 'home', category: 'Pooja Sets', purity: 999, weight: 420, making: 60, extras: [], tags: ['home', 'festival', 'wedding'], pieces: '7 pieces', description: 'A complete pooja thali — beaded-rim plate, diya, kumkum and haldi bowls, ghanti, uddharini and agarbatti stand.', details: ['99.9 fine silver', '9 in plate', 'Gift box'] },
  { id: 'five-wick-samai', name: 'Five-Wick Samai Lamp', line: 'home', category: 'Lamps', purity: 999, weight: 340, making: 80, extras: [], tags: ['home', 'festival', 'wedding'], pieces: 'Lamp', description: 'A traditional samai with five wick points, a lotus-turned stem and a hamsa finial. Unscrews in three parts.', details: ['Height ~10 in', '99.9 fine silver'] },
  { id: 'peacock-kumkum-bharani', name: 'Peacock Kumkum Bharani', line: 'home', category: 'Pooja Articles', purity: 999, weight: 64, making: 110, extras: [], tags: ['home', 'festival', 'bride'], pieces: 'Box', description: 'A domed kumkum box with peacock-feather chasing and a lotus-bud knob — the auspicious return gift.', details: ['Hinged dome lid', '99.9 fine silver'] },
  { id: 'engraved-silver-glass-pair', name: 'Engraved Silver Glasses (Pair)', line: 'home', category: 'Tableware', purity: 999, weight: 152, making: 45, extras: [], tags: ['home', 'wedding'], pieces: 'Pair', description: 'Hand-engraved tumblers with a Golconda-arch band — the classic Hyderabadi wedding and gruhapravesam gift.', details: ['200 ml each', 'Name engraving available'] },
  { id: 'annaprashan-bowl-spoon', name: 'Annaprashan Bowl & Spoon', line: 'home', category: 'Tableware', purity: 999, weight: 110, making: 65, extras: [], badge: 'Gift idea', tags: ['baby', 'home'], pieces: 'Bowl · spoon', description: 'Baby’s first silver — a rounded bowl and soft-edged spoon for the annaprashan ceremony.', details: ['Rounded, baby-safe edges', 'Free name engraving'] },
  { id: 'panchapatra-uddharini', name: 'Panchapatra & Uddharini', line: 'home', category: 'Pooja Articles', purity: 999, weight: 72, making: 60, extras: [], tags: ['home', 'festival'], pieces: 'Vessel · spoon', description: 'The sacred water vessel and long-handled spoon for daily pooja and sandhyavandanam.', details: ['99.9 fine silver', 'Height ~3 in'] },
  { id: 'lakshmi-ganesh-pooja-coin', name: 'Pooja Coin · 20 g', line: 'home', category: 'Coins', purity: 999, weight: 20, making: 25, extras: [], tags: ['festival', 'baby', 'home'], pieces: 'Coin', description: 'A 20 g fine-silver pooja coin with a lotus motif — a Dhanteras favourite.', details: ['Sealed pack', 'Certificate of purity'] },
];

export const CATEGORIES = [...new Set(PRODUCTS.map((p) => p.category))];
export const byId = (id) => PRODUCTS.find((p) => p.id === id);

export const BULLION = [
  { id: 'ag-coin-10', metal: 'silver', form: 'coin', weight: 10, purity: 999, premium: 180, name: 'Silver Coin · 10 g' },
  { id: 'ag-coin-20', metal: 'silver', form: 'coin', weight: 20, purity: 999, premium: 260, name: 'Silver Coin · 20 g' },
  { id: 'ag-coin-50', metal: 'silver', form: 'coin', weight: 50, purity: 999, premium: 450, name: 'Silver Coin · 50 g' },
  { id: 'ag-coin-100', metal: 'silver', form: 'coin', weight: 100, purity: 999, premium: 700, name: 'Silver Coin · 100 g' },
  { id: 'ag-bar-100', metal: 'silver', form: 'bar', weight: 100, purity: 999, premium: 500, name: 'Silver Bar · 100 g' },
  { id: 'ag-bar-500', metal: 'silver', form: 'bar', weight: 500, purity: 999, premium: 1200, name: 'Silver Bar · 500 g' },
  { id: 'ag-bar-1000', metal: 'silver', form: 'bar', weight: 1000, purity: 999, premium: 1800, name: 'Silver Bar · 1 kg' },
  { id: 'au-coin-1', metal: 'gold', form: 'coin', weight: 1, purity: 999, premium: 350, name: 'Gold Coin · 1 g' },
  { id: 'au-coin-2', metal: 'gold', form: 'coin', weight: 2, purity: 999, premium: 450, name: 'Gold Coin · 2 g' },
  { id: 'au-coin-5', metal: 'gold', form: 'coin', weight: 5, purity: 999, premium: 650, name: 'Gold Coin · 5 g' },
  { id: 'au-coin-8', metal: 'gold', form: 'coin', weight: 8, purity: 999, premium: 800, name: 'Gold Coin · 8 g (1 sovereign)' },
  { id: 'au-coin-10', metal: 'gold', form: 'coin', weight: 10, purity: 999, premium: 950, name: 'Gold Coin · 10 g' },
  { id: 'au-bar-20', metal: 'gold', form: 'bar', weight: 20, purity: 999, premium: 1200, name: 'Gold Bar · 20 g' },
  { id: 'au-bar-50', metal: 'gold', form: 'bar', weight: 50, purity: 999, premium: 2000, name: 'Gold Bar · 50 g' },
  { id: 'au-bar-100', metal: 'gold', form: 'bar', weight: 100, purity: 999, premium: 3200, name: 'Gold Bar · 100 g' },
];
