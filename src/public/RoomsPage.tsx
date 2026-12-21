import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, ChevronDown } from 'lucide-react';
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

/** Rooms & admission: one room at a time, with its real description, amenities and daily charge. */
export const RoomsPage: React.FC = () => {
  const { hospitalInfo } = useHospital();
  const rooms: Room[] = [...((hospitalInfo as any).roomTariffs ?? [])].sort((a, b) => rank(a) - rank(b));
  const stays = rooms.filter(r => !isIcu(r));
  const icu = rooms.find(isIcu);
  const [i, setI] = useState(0);
  const [compare, setCompare] = useState(false);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  useEffect(() => { document.title = 'Rooms & admission | We Care Hospital, Doddaballapur'; }, []);

  const room = stays[Math.min(i, stays.length - 1)];
  const key = (e: React.KeyboardEvent, n: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next = (n + (e.key === 'ArrowRight' ? 1 : stays.length - 1)) % stays.length;
    setI(next); tabs.current[next]?.focus();
  };
  const has = (r: Room, re: RegExp) => r.features.some(f => re.test(f));
  const vh = (hospitalInfo as any).visitingHours;

  return (
    <div className="ws rm">
      <nav className="ws-crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/patient-guide">Patient guide</Link><span>/</span>Rooms</nav>
      <div className="ws-wrap">
        <header className="ws-intro rm-intro">
          <h1>Rooms &amp; Admission</h1>
          <p className="rm-links"><Link className="ws-link" to="/patient-guide">Insurance and cashless</Link>{vh && <a className="ws-link" href="#visiting">Visiting hours</a>}</p>
        </header>

        {room && (
          <>
            <div className="rm-tabs" role="tablist" aria-label="Room type">
              {stays.map((r, n) => (
                <button key={r.category} ref={el => { tabs.current[n] = el; }} type="button" role="tab" id={`rm-tab-${n}`} aria-controls="rm-panel"
                  aria-selected={n === i} tabIndex={n === i ? 0 : -1} onClick={() => setI(n)} onKeyDown={e => key(e, n)}>{short(r.category)}</button>
              ))}
              {icu && <a href="#icu" className="rm-tab-icu">Intensive care</a>}
            </div>

            <section className="rm-feature" id="rm-panel" role="tabpanel" aria-labelledby={`rm-tab-${i}`} key={room.category}>
              <figure className="rm-photo">
                <div className="rm-photo-empty">
                  <MedArt name="bed" size={88} />
                  <p>Photos of the {short(room.category).toLowerCase()} are being taken.</p>
                  <small>Ask reception to see the room before admission.</small>
                </div>
              </figure>
              <div className="rm-info">
                <p className="ws-label">Inpatient care</p>
                <h2 className="ws-serif">{short(room.category)}</h2>
                <p className="rm-desc">{room.description}</p>
                <ul className="rm-amenities">
                  {room.features.map(f => <li key={f}>{amenityIcon(f)}<span>{f.replace(/\s*\(AC\)/, '')}</span></li>)}
                </ul>
                {room.pricePerDay ? (
                  <p className="rm-price"><b>{rupees(room.pricePerDay)}</b> per day <small>Room charge only. Treatment, medicines and tests are billed separately.</small></p>
                ) : null}
                <div className="rm-actions">
                  <a className="ws-btn ws-btn-primary" href={`tel:${PHONES.appointments.tel}`}><Phone size={18} aria-hidden="true" /> Call the admission desk</a>
                </div>
                <p className="rm-note">Availability is confirmed by the admission desk.</p>
              </div>
            </section>
          </>
        )}
      </div>

      <section className="rm-plan" aria-labelledby="plan-t">
        <div className="ws-wrap rm-plan-row">
          <h2 id="plan-t" className="ws-serif">Planning your admission?</h2>
          <div className="rm-plan-links">
            <Link className="ws-link" to="/patient-guide">Admission steps and documents</Link>
            <Link className="ws-link" to="/patient-guide">Insurance and cashless</Link>
            <a className="ws-link" href={`tel:${PHONES.appointments.tel}`}>Admission desk: {PHONES.appointments.label}</a>
          </div>
        </div>
      </section>

      <div className="ws-wrap">
        {icu && (
          <section className="rm-icu" id="icu" aria-labelledby="icu-t">
            <div>
              <p className="ws-label">Critical care</p>
              <h2 id="icu-t" className="ws-serif">Intensive care unit</h2>
              <p>{icu.description} Admission to the ICU is decided by our doctors, not booked like a room.</p>
              <ul className="rm-amenities">{icu.features.map(f => <li key={f}>{amenityIcon(f)}<span>{f.replace(/\s*\(AC\)/, '')}</span></li>)}</ul>
              {icu.pricePerDay ? <p className="rm-price"><b>{rupees(icu.pricePerDay)}</b> per day <small>Bed charge only.</small></p> : null}
            </div>
            <div className="rm-icu-side">
              <a className="ws-btn ws-btn-er" href={`tel:${PHONES.emergency.tel}`}><Phone size={18} aria-hidden="true" /> Emergency {PHONES.emergency.label}</a>
              {vh?.icu && <p>ICU visiting: <b>{vh.icu}</b></p>}
              <Link className="ws-link" to="/a-closer-look#theatre">See the theatre and ICU</Link>
            </div>
          </section>
        )}

        {stays.length > 1 && (
          <section className="rm-compare">
            <button type="button" aria-expanded={compare} onClick={() => setCompare(c => !c)} className="rm-compare-toggle">
              Compare rooms <ChevronDown size={20} aria-hidden="true" />
            </button>
            {compare && (
              <div className="rm-table-wrap">
                <table className="rm-table">
                  <thead><tr><th scope="col"><span className="sr-only">Feature</span></th>{stays.map(r => <th key={r.category} scope="col">{short(r.category)}</th>)}</tr></thead>
                  <tbody>
                    <tr><th scope="row">Air conditioning</th>{stays.map(r => <td key={r.category}>{has(r, /air|ac\b/i) ? 'Yes' : 'No'}</td>)}</tr>
                    <tr><th scope="row">Private bathroom</th>{stays.map(r => <td key={r.category}>{has(r, /private.*bath/i) ? 'Yes' : has(r, /shared/i) ? 'Shared' : '—'}</td>)}</tr>
                    <tr><th scope="row">Attendant bed</th>{stays.map(r => <td key={r.category}>{has(r, /attendant/i) ? 'Yes' : 'No'}</td>)}</tr>
                    <tr><th scope="row">Daily room charge</th>{stays.map(r => <td key={r.category}>{rupees(r.pricePerDay) || 'Call'}</td>)}</tr>
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {vh && (
          <section className="rm-visit" id="visiting" aria-labelledby="vh-t">
            <h2 id="vh-t" className="ws-serif">Visiting hours</h2>
            <table className="rm-table">
              <tbody>
                {vh.general && <tr><th scope="row">Wards and rooms</th><td>{vh.general}</td></tr>}
                {vh.icu && <tr><th scope="row">Intensive care</th><td>{vh.icu}</td></tr>}
                {vh.maxVisitors && <tr><th scope="row">Visitors per patient</th><td>Up to {vh.maxVisitors} at a time</td></tr>}
              </tbody>
            </table>
            {Array.isArray(vh.restrictions) && <ul className="rm-rules">{vh.restrictions.map((r: string) => <li key={r}>{r}</li>)}</ul>}
          </section>
        )}
      </div>
    </div>
  );
};
