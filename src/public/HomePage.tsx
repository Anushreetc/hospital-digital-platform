import React from 'react';
import { Link } from 'react-router-dom';
import { useHospital } from './HospitalContext';
import { AppointmentSection } from '../sections/AppointmentSection';
import { useTimeOfDay } from '../components/LivingBuilding';
import { HospitalScene } from '../components/HospitalScene';
import { DirectoryBoard } from '../components/DirectoryBoard';
import { IMPACT, WHATSAPP, WHATSAPP_HELP } from '../content/brochure';
import './home.css';

const EMERGENCY_TEL = '+918867755541';
const APPOINTMENT_TEL = '+917411019161';
const IMPACT_LINE = IMPACT.filter(i => i.label !== 'staff');

export const HomePage: React.FC = () => {
  const time = useTimeOfDay();
  const { departments, doctors, preselectedDoctorId } = useHospital();

  return (
    <div className="wc-home">
      {/* 1. Hero: the hospital's own street, at the real time of day */}
      <HospitalScene time={time}>
        <div className="scene-brand">
          <div>
            <p className="kn" lang="kn">ವಿ ಕೇರ್ ಮಲ್ಟಿ ಸ್ಪೆಷಾಲಿಟಿ ಆಸ್ಪತ್ರೆ ಮತ್ತು ಐಸಿಯು</p>
            <h1 id="wc-title">We Care<span>Multi Speciality Hospital &amp; ICU</span></h1>
            <p className="scene-tag">Because life matters · <span className="kn" lang="kn">ಏಕೆಂದರೆ ಜೀವ ಮುಖ್ಯ</span></p>
          </div>
        </div>
        <p className="scene-where">D'Cross Main Road, Doddaballapur · Open 24×7</p>
        <div className="scene-actions">
          <a className="wc-btn wc-btn-primary" href="#doctors">Find a doctor</a>
          <a className="scene-er" href={`tel:${EMERGENCY_TEL}`}><span>Emergency 24×7</span><b>88677 55541</b></a>
        </div>
        <ul className="scene-impact" aria-label="Lives we have touched">
          {IMPACT_LINE.map(i => <li key={i.label}><b>{i.value}</b> {i.label}</li>)}
        </ul>
        <p className="scene-hint">Point at a floor to look inside. Click it for photos.</p>
      </HospitalScene>
      <div className="scene-phone-actions">
        <a className="wc-btn wc-btn-primary" href="#doctors">Find a doctor</a>
        <a className="scene-er" href={`tel:${EMERGENCY_TEL}`}><span>Emergency 24×7</span><b>88677 55541</b></a>
      </div>

      {/* 2. Departments and doctors: the lobby directory board */}
      <section className="wc-board" id="doctors" aria-labelledby="wc-doc-title">
        <div className="wc-wrap">
          <div className="wc-head">
            <div>
              <h2 id="wc-doc-title">Find your doctor</h2>
              <p className="wc-intro">Choose a department on the board to meet its doctor, see the OPD days and book a free time.</p>
            </div>
          </div>
          <DirectoryBoard departments={departments} doctors={doctors} />
        </div>
      </section>

      {/* 3. Care that reaches home: pharmacy, WhatsApp, home visits */}
      <section className="wc-beyond" aria-labelledby="wc-beyond-title">
        <div className="wc-wrap">
          <div className="wc-head">
            <div>
              <h2 id="wc-beyond-title">Care beyond the hospital</h2>
              <p className="wc-intro">Medicines delivered, nursing at home, and the hospital one message away.</p>
            </div>
          </div>
          <div className="cb-grid">
            <article className="cb-pharma">
              <img src="/images/vedh-pharma.webp" alt="The Vedh Pharma counter at the hospital entrance" loading="lazy" />
              <div className="cb-pharma-text">
                <h3>Vedh Pharma</h3>
                <p>Inside the hospital, open 24×7. Free doorstep delivery within 5 km.</p>
                <a className="wc-link" href={`tel:${EMERGENCY_TEL}`}>Call to order · 88677 55541</a>
              </div>
              <span className="cb-tag" aria-label="Up to 10 percent off on medicines above 750 rupees"><small>Up to</small><b>10%</b><small>off above ₹750</small></span>
            </article>

            <article className="cb-wa">
              <div className="cb-phone" aria-hidden="true">
                <div className="cb-phone-bar"><span /> We Care Multi Speciality Hospital<small>online</small></div>
                <p className="cb-bubble">How may I assist you?</p>
                <ul>{WHATSAPP_HELP.map(w => <li key={w}>{w}</li>)}</ul>
              </div>
              <div>
                <h3>We are one tap away</h3>
                <p>Book, ask about home care or the pharmacy, or request a callback on WhatsApp.</p>
                <a className="wc-btn wc-btn-primary" href={WHATSAPP.link} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
              </div>
            </article>

            <article className="cb-home">
              <h3>Care at home</h3>
              <p className="cb-home-sub">Book a home visit</p>
              <ul className="cb-check">
                <li>Nursing: dressing, injections, catheter and tracheostomy care</li>
                <li>Blood, urine and other samples collected</li>
                <li>Physiotherapy with a plan made for you</li>
                <li>Oxygen concentrator, wheelchair, cot: rent or buy</li>
              </ul>
              <Link className="wc-link" to="/patient-guide#home-care">All home care services</Link>
            </article>
          </div>
        </div>
      </section>

      {/* 4. Booking: the real booking form */}
      <div className="wc-book">
        <AppointmentSection
          departments={departments}
          doctors={doctors}
          preselectedDoctorId={preselectedDoctorId}
          heading={
            <div className="wc-book-head">
              <h2>Book an appointment</h2>
              <p className="wc-intro">Choose a doctor, date and time. Reception confirms your visit. You can also call <a className="wc-link" href={`tel:${APPOINTMENT_TEL}`}>74110 19161</a>. Already booked? <Link className="wc-link" to="/track">Track my booking</Link>.</p>
            </div>
          }
        />
      </div>

      {/* 5. Visit */}
      <section className="wc-visit" aria-labelledby="wc-visit-title">
        <div className="wc-wrap">
          <div>
            <h2 id="wc-visit-title">Visit or call</h2>
            <div className="wc-contacts">
              <div className="wc-contact er"><small>Emergency, 24×7</small><a href={`tel:${EMERGENCY_TEL}`}>88677 55541</a><p>Also 74114 43282</p></div>
              <div className="wc-contact"><small>Appointments</small><a href={`tel:${APPOINTMENT_TEL}`}>74110 19161</a><p>nandiwecare0@gmail.com</p></div>
              <div className="wc-contact"><small>Address</small><b>D'Cross Main Road, near Federal Bank</b><p>Doddaballapur, Bengaluru Rural 561203 · <a className="wc-link" href="https://maps.google.com/?q=We+Care+Multispeciality+Hospital+and+ICU+Doddaballapura" target="_blank" rel="noreferrer">Get directions</a></p></div>
            </div>
          </div>
          <div className="wc-map">
            <iframe
              title="Map to We Care Hospital, Doddaballapur"
              src="https://maps.google.com/maps?q=We+Care+Multispeciality+Hospital+and+ICU+Doddaballapura&t=&z=16&ie=UTF8&iwloc=&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
