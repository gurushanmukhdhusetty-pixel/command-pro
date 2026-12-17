import { useRef } from 'react';
import { Accordion } from '../components/Bits';
import { Lines, usePageMotion, useMeta } from '../lib/motion';

const QA = [
  ['How is the price of a piece calculated?', 'Silver value (weight × today’s Hyderabad rate × purity) + making charges + any stones or finishes + ₹45 BIS hallmarking, then 3% GST. Every piece shows this breakdown, live.'],
  ['Where does the silver rate come from?', 'We use the Hyderabad city market rate — the same rate Google and local jewellers quote — refreshed every few minutes. If it is unavailable we fall back to the IBJA national benchmark and mark prices accordingly.'],
  ['What does “lock price” do?', 'It holds today’s silver rate on a piece for 15 minutes while you confirm your order on WhatsApp or at the store.'],
  ['What is the difference between 92.5 and 99.9 silver?', '99.9 (fine) silver is almost pure — used for pooja articles, coins and bars. 92.5 (sterling) is alloyed with 7.5% copper for strength, which jewellery needs to hold its shape and stones.'],
  ['Is every piece hallmarked?', 'Yes. Every piece is BIS hallmarked with a 6-digit HUID that you can verify on the BIS CARE app.'],
  ['Will my invoice match the website?', 'Silver moves through the day, so prices are indicative until billed. Handmade pieces can vary ±3% in weight; your invoice uses the actual weighed piece.'],
  ['Exchange & buyback', 'Exchange any Krishna piece at the day’s silver value of its metal content, less 5% melting loss (making and GST are not refunded). Sealed Krishna bullion is bought back at the live rate less 1% (gold) or 2.5% (silver).'],
  ['Returns', 'Unworn, non-customised pieces can be returned within 7 days. Engraved and made-to-order pieces are exchange-only.'],
  ['Do you deliver outside Hyderabad?', 'Yes — fully insured delivery across India, free above ₹5,000.'],
  ['What do I need for bullion purchases?', 'PAN for purchases of ₹2 lakh or more. Payments of ₹2 lakh and above cannot be made in cash.'],
];

export default function Faq() {
  const root = useRef();
  useMeta('FAQ & policies');
  usePageMotion(root);
  return (
    <div className="page faq" ref={root}>
      <div className="wrap narrow">
        <section className="tr-hero slim">
          <p className="eyebrow">Good to know</p>
          <Lines as="h1" className="display" immediate>
            Questions &amp; <em>policies</em>
          </Lines>
        </section>
        <Accordion items={QA} />
      </div>
    </div>
  );
}
