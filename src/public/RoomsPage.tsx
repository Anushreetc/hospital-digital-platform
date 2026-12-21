import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { useHospital } from './HospitalContext';
import { MedArt } from '../components/MedArt';
import { PHONES } from '../content/brochure';

type Room = { category: string; description: string; features: string[]; pricePerDay?: number };

const isIcu = (r: Room) => /icu|intensive/i.test(r.category);
const rank = (r: Room) => (/semi/i.test(r.category) ? 1 : /general/i.test(r.category) ? 2 : isIcu(r) ? 3 : /private/i.test(r.category) ? 0 : 4);
const short = (c: string) => c.replace(/\s*\(ICU\)/i, '');
const rupees = (n?: number) => (n ? `₹${n.toLocaleString('en-IN')}` : '');

/** Small line icons for room amenities (drawn, consistent stroke). */
const amenityIcon = (f: string) => {
  const path = /air|ac\b/i.test(f) ? <><rect x="4" y="6" width="20" height="8" rx="2" /><path d="M8 18c0 2-2 2-2 4M14 18v4M20 18c0 2 2 2 2 4" /></>
    : /bath|washroom/i.test(f) ? <><path d="M4 14h20v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M7 14V6a2 2 0 0 1 4 0" /></>
    : /attendant|bed/i.test(f) ? <><path d="M3 20V8M3 16h22v4M3 13h6a2 2 0 0 0 0-4H3M11 16v-4h10a4 4 0 0 1 4 4" /></>
    : /nurs|staff|team|doctor/i.test(f) ? <><circle cx="14" cy="8" r="4" /><path d="M6 24c0-5 4-8 8-8s8 3 8 8M14 18v4M12 20h4" /></>
    : /monitor|vital|hemodynamic/i.test(f) ? <><path d="M3 15h5l3-6 4 10 3-6h7" /></>
    : /tv|television|call/i.test(f) ? <><rect x="3" y="6" width="22" height="14" rx="2" /><path d="M10 24h8" /></>
    : <><path d="M5 14l6 6L23 8" /></>;
  return <svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{path}</svg>;
};

/** Rooms & admission: the three room types side by side, the ICU apart, then planning and visiting. */
export const RoomsPage: React.FC = () => {
  const { hospitalInfo } = useHospital();
  const rooms: Room[] = [...((hospitalInfo as any).roomTariffs ?? [])].sort((a, b) => rank(a) - rank(b));
  const stays = rooms.filter(r => !isIcu(r));
  const icu = rooms.find(isIcu);
  const vh = (hospitalInfo as any).visitingHours;
  useEffect(() => { document.title = 'Rooms & admission | We Care Hospital, Doddaballapur'; }, []);

  return (
    <div className="pg">
      <header className="pg-hero">
        <div className="pg-wrap">
          <nav className="pg-crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/patient-guide">Patient guide</Link><span>/</span>Rooms</nav>
          <div className="pg-hero-row">
            <div>
              <h1>Rooms &amp; admission</h1>
              <p>Three room types for your stay, a 24×7 intensive care unit, and an admission desk to help you choose.</p>
            </div>
            <div className="pg-hero-actions">
              <a className="pg-btn" href={`tel:${PHONES.appointments.tel}`}><Phone size={18} aria-hidden="true" /> Admission desk {PHONES.appointments.label}</a>
              <Link className="pg-btn pg-btn-ghost" to="/patient-guide">Insurance &amp; cashless</Link>
            </div>
          </div>
        </div>
      </header>

      <div className="pg-wrap pg-body">
        <h2 className="pg-h2">Choose a room</h2>
        <ul className="rm2-grid">
          {stays.map(r => (
            <li key={r.category} className="rm2-card">
              <div className="rm2-head">
                <span className="rm2-icon"><MedArt name="bed" size={40} /></span>
                <h3>{short(r.category)}</h3>
                <p>{r.description}</p>
              </div>
              {r.pricePerDay ? <p className="rm2-price"><b>{rupees(r.pricePerDay)}</b><span>per day</span></p> : null}
              <ul className="rm2-feat">
                {r.features.map(f => <li key={f}>{amenityIcon(f)}<span>{f.replace(/\s*\(AC\)/, '')}</span></li>)}
              </ul>
              <a className="rm2-call" href={`tel:${PHONES.appointments.tel}`}><Phone size={17} aria-hidden="true" /> Ask about availability</a>
            </li>
          ))}
        </ul>
        <p className="pg-note">Room charge only. Treatment, medicines and tests are billed separately. Availability is confirmed by the admission desk.</p>

        {icu && (
          <section className="rm2-icu" id="icu" aria-labelledby="icu-t">
            <div>
              <p className="rm2-kicker">Critical care</p>
              <h2 id="icu-t">Intensive care unit</h2>
              <p>{icu.description} Admission to the ICU is decided by our doctors, not booked like a room.</p>
              <ul className="rm2-feat rm2-feat-dark">{icu.features.map(f => <li key={f}>{amenityIcon(f)}<span>{f.replace(/\s*\(AC\)/, '')}</span></li>)}</ul>
            </div>
            <div className="rm2-icu-side">
              {icu.pricePerDay ? <p className="rm2-price"><b>{rupees(icu.pricePerDay)}</b><span>per day, bed charge only</span></p> : null}
              {vh?.icu && <p>ICU visiting: <b>{vh.icu}</b></p>}
              <a className="pg-btn pg-btn-er" href={`tel:${PHONES.emergency.tel}`}><Phone size={18} aria-hidden="true" /> Emergency {PHONES.emergency.label}</a>
              <Link className="rm2-link" to="/a-closer-look#theatre">See the theatre and ICU</Link>
            </div>
          </section>
        )}

        <div className="rm2-pair">
          <section className="pg-card" aria-labelledby="plan-t">
            <h2 id="plan-t">Planning your admission</h2>
            <ol className="rm2-steps">
              <li><b>Call the admission desk</b><span>{PHONES.appointments.label}: we check availability and explain the charges.</span></li>
              <li><b>Bring your documents</b><span>ID proof, earlier reports and your insurance card, if you have one.</span></li>
              <li><b>Cashless insurance</b><span>The insurance desk helps with pre-authorisation. <Link to="/patient-guide">Read more</Link></span></li>
            </ol>
          </section>
          {vh && (
            <section className="pg-card" id="visiting" aria-labelledby="vh-t">
              <h2 id="vh-t">Visiting hours</h2>
              <dl className="rm2-hours">
                {vh.general && <div><dt>Wards and rooms</dt><dd>{vh.general}</dd></div>}
                {vh.icu && <div><dt>Intensive care</dt><dd>{vh.icu}</dd></div>}
                {vh.maxVisitors && <div><dt>Visitors per patient</dt><dd>Up to {vh.maxVisitors} at a time</dd></div>}
              </dl>
              {Array.isArray(vh.restrictions) && <ul className="rm2-rules">{vh.restrictions.map((r: string) => <li key={r}>{r}</li>)}</ul>}
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
