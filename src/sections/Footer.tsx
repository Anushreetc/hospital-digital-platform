import React from 'react';
import { Link } from 'react-router-dom';
import { HospitalInfo } from '../types';
import { PHONES, AMBULANCE_NOTE } from '../content/brochure';

interface Props {
  hospitalInfo: HospitalInfo;
}

/** Site footer: who we are, the three numbers, and the main links. */
export const Footer: React.FC<Props> = ({ hospitalInfo }) => {
  const ambulance = hospitalInfo.ambulancePhone || '+91 93530 61993';
  return (
    <footer className="ft">
      <div className="ft-wrap">
        <div className="ft-brand">
          <Link to="/" className="ft-logo" aria-label="We Care, home">
            <img src="/images/wecare-official-logo.png" alt="" />
            <span><b>We Care</b><small>Multi Speciality Hospital &amp; ICU</small></span>
          </Link>
          <p>Emergency, intensive care and specialist treatment in Doddaballapur, open 24 hours a day.</p>
          <address>D'Cross Main Road, near Federal Bank,<br />Doddaballapur, Bengaluru Rural 561203</address>
        </div>

        <div className="ft-calls">
          <a className="er" href={`tel:${PHONES.emergency.tel}`}><small>Emergency, 24×7</small>{PHONES.emergency.label} / {PHONES.emergency2.label}</a>
          <a href={`tel:${PHONES.appointments.tel}`}><small>Appointments</small>{PHONES.appointments.label}</a>
          <a href={`tel:${ambulance.replace(/[^\d+]/g, '')}`}><small>Ambulance · {AMBULANCE_NOTE.toLowerCase()}</small>{ambulance.replace(/^\+91\s*/, '')}</a>
          <a href={`mailto:${hospitalInfo.email}`}><small>Email</small>{hospitalInfo.email}</a>
        </div>

        <nav className="ft-links" aria-label="Footer">
          <div>
            <h2>Patients</h2>
            <Link to="/doctors">Find a doctor</Link>
            <Link to="/appointment">Request appointment</Link>
            <Link to="/track">Track my booking</Link>
            <Link to="/login">Patient login</Link>
          </div>
          <div>
            <h2>Hospital</h2>
            <Link to="/specialities">Specialities</Link>
            <Link to="/rooms">Rooms &amp; admission</Link>
            <Link to="/patient-guide">Patient guide</Link>
            <Link to="/a-closer-look">Discover We Care</Link>
            <Link to="/contact">Contact &amp; directions</Link>
          </div>
        </nav>
      </div>
      <div className="ft-base">
        <p>© {new Date().getFullYear()} We Care Multi Speciality Hospital &amp; ICU, Doddaballapur.</p>
        <p>This website helps you request appointments and find information. In an emergency, call {PHONES.emergency.label} or 108.</p>
      </div>
    </footer>
  );
};
