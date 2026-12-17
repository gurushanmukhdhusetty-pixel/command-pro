import { useMemo, useRef, useState } from 'react';
import Icon from '../components/Icon';
import { Lines, usePageMotion, useMeta } from '../lib/motion';
import { STORE } from '../config';

// Open/closed right now, in Hyderabad time.
function useOpenNow() {
  return useMemo(() => {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    const d = now.getDay();
    const m = now.getHours() * 60 + now.getMinutes();
    const [o, c] = d === 0 ? [11 * 60, 18 * 60] : [10 * 60 + 30, 20 * 60 + 30];
    return m >= o && m < c;
  }, []);
}

export default function Visit() {
  const root = useRef();
  const open = useOpenNow();
  const [f, setF] = useState({ name: '', phone: '', date: '', time: '11:30', purpose: 'Bridal jewellery', notes: '' });
  useMeta('Visit Krishna Jewelers', 'Visit our showroom near Charminar, Hyderabad, or book a private viewing.');
  usePageMotion(root);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    const msg = `Namaste Krishna Jewelers! I'd like to book a visit.\nName: ${f.name}\nPhone: ${f.phone}\nWhen: ${f.date} at ${f.time}\nFor: ${f.purpose}${f.notes ? `\nNotes: ${f.notes}` : ''}`;
    window.open(`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  };
  return (
    <div className="page visit" ref={root}>
      <section className="tr-hero">
        <div className="wrap">
          <p className="eyebrow">
            <span className={`open-dot ${open ? 'on' : ''}`} /> {open ? 'Open now' : 'Closed now'} · Hyderabad
          </p>
          <Lines as="h1" className="display" immediate>
            Visit the <em>showroom</em>
          </Lines>
        </div>
      </section>
      <div className="wrap visit-grid">
        <div className="visit-info" data-reveal>
          <div>
            <small className="eyebrow">Address</small>
            <p className="lg">
              {STORE.address.map((l) => (
                <span key={l}>
                  {l}
                  <br />
                </span>
              ))}
            </p>
            <a className="link-arrow" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE.mapQuery)}`} target="_blank" rel="noreferrer">
              Get directions <Icon name="arrow" size={16} />
            </a>
          </div>
          <div>
            <small className="eyebrow">Hours</small>
            {STORE.hours.map(([d, h]) => (
              <p key={d} className="lg">
                {d} · {h}
              </p>
            ))}
          </div>
          <div>
            <small className="eyebrow">Call or WhatsApp</small>
            <p className="lg">
              <a href={`tel:${STORE.phone}`}>{STORE.phoneDisplay}</a>
            </p>
            <p>
              <a href={`mailto:${STORE.email}`}>{STORE.email}</a>
            </p>
          </div>
          <div className="map">
            <iframe title="Map to Krishna Jewelers" loading="lazy" src={`https://www.google.com/maps?q=${encodeURIComponent(STORE.mapQuery)}&output=embed`} />
          </div>
        </div>
        <form className="form" onSubmit={submit} data-reveal>
          <h2 className="h3">Book a private viewing</h2>
          <p className="muted small">Bridal appointments include a private room and time with our karigar for custom work.</p>
          <div className="form-row">
            <label className="field">
              <small>Name</small>
              <input className="input" required value={f.name} onChange={set('name')} autoComplete="name" />
            </label>
            <label className="field">
              <small>Phone</small>
              <input className="input" required type="tel" inputMode="tel" pattern="[0-9+ ]{10,15}" value={f.phone} onChange={set('phone')} autoComplete="tel" />
            </label>
          </div>
          <div className="form-row">
            <label className="field">
              <small>Date</small>
              <input className="input" required type="date" value={f.date} onChange={set('date')} min={new Date().toISOString().slice(0, 10)} />
            </label>
            <label className="field">
              <small>Time</small>
              <select className="select" value={f.time} onChange={set('time')}>
                {['11:00', '12:30', '14:00', '15:30', '17:00', '18:30', '19:30'].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="field">
            <small>I’m interested in</small>
            <select className="select" value={f.purpose} onChange={set('purpose')}>
              {['Bridal jewellery', 'Everyday silver', 'Pooja & home silver', 'Gold or silver bullion', 'Exchanging old silver', 'Custom order'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <small>Notes</small>
            <textarea className="input" rows="3" value={f.notes} onChange={set('notes')} placeholder="Wedding date, pieces you liked, budget…" />
          </label>
          <button className="btn btn-dark">Send request on WhatsApp</button>
        </form>
      </div>
    </div>
  );
}
