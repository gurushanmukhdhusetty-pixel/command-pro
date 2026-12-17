import { Link } from 'react-router-dom';
import { STORE } from '../config';
import { Monogram } from './Logo';

export default function Footer() {
  return (
    <footer className="ftr dark">
      <div className="wrap ftr-top">
        <div className="ftr-brand">
          <Monogram size={52} />
          <p>Royal silver from Hyderabad, priced live on the day’s market rate — with every rupee on the label.</p>
          <a className="btn btn-light" href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noreferrer">
            Chat on WhatsApp
          </a>
        </div>
        <div className="ftr-cols">
          <div>
            <h4>Collections</h4>
            <Link to="/shop/bridal">Nizam Bridal</Link>
            <Link to="/shop/everyday">Everyday Silver</Link>
            <Link to="/shop/home">Pooja &amp; Home</Link>
            <Link to="/bullion">Coins &amp; bars</Link>
          </div>
          <div>
            <h4>Services</h4>
            <Link to="/rates">Today’s silver rate</Link>
            <Link to="/rates#exchange">Old silver exchange</Link>
            <Link to="/trousseau">Trousseau builder</Link>
            <Link to="/gifts">Gift finder</Link>
            <Link to="/faq">FAQ &amp; policies</Link>
          </div>
          <div>
            <h4>Visit</h4>
            {STORE.address.map((l) => (
              <span key={l}>{l}</span>
            ))}
            <a href={`tel:${STORE.phone}`}>{STORE.phoneDisplay}</a>
            {STORE.hours.map(([d, h]) => (
              <span key={d}>
                {d} · {h}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="ftr-word" aria-hidden="true">
        KRISHNA
      </div>
      <div className="wrap ftr-base">
        <span>
          © {new Date().getFullYear()} Krishna Jewelers, Hyderabad · GSTIN {STORE.gstin}
        </span>
        <span>Prices follow the Hyderabad silver &amp; gold rate and are confirmed at billing on actual weight.</span>
      </div>
    </footer>
  );
}
