import React from 'react';
import { Link } from 'react-router-dom';
import { useHospital } from './HospitalContext';
import { AppointmentSection } from '../sections/AppointmentSection';
import { useTimeOfDay } from '../components/LivingBuilding';
import { HospitalScene } from '../components/HospitalScene';
import { DoctorsByDepartment } from '../components/DoctorsByDepartment';
import { ABOUT, MISSION, VISION, IMPACT, LEADERSHIP, PHARMACY, WHATSAPP, WHATSAPP_HELP } from '../content/brochure';
import './home.css';

const EMERGENCY_TEL = '+918867755541';
const APPOINTMENT_TEL = '+917411019161';

/** Kannada names for the specialities strip, matched by keyword. */
const KN: Array<[RegExp, string]> = [
  [/neuro/i, 'ನರರೋಗ ಚಿಕಿತ್ಸೆ'], [/ortho/i, 'ಮೂಳೆ ಚಿಕಿತ್ಸೆ'], [/gyn|obst/i, 'ಪ್ರಸೂತಿ ಮತ್ತು ಸ್ತ್ರೀರೋಗ'], [/paed|pediat/i, 'ಮಕ್ಕಳ ಚಿಕಿತ್ಸೆ'],
  [/medicine/i, 'ಸಾಮಾನ್ಯ ವೈದ್ಯಕೀಯ'], [/\bENT\b|ear, nose/i, 'ಕಿವಿ, ಮೂಗು, ಗಂಟಲು'], [/uro/i, 'ಮೂತ್ರಶಾಸ್ತ್ರ'],
  [/nephro/i, 'ಮೂತ್ರಪಿಂಡ ಚಿಕಿತ್ಸೆ'], [/pulmo/i, 'ಶ್ವಾಸಕೋಶ ಚಿಕಿತ್ಸೆ'], [/derma/i, 'ಚರ್ಮ ಚಿಕಿತ್ಸೆ'],
  [/dent|maxill/i, 'ದಂತ ಚಿಕಿತ್ಸೆ'], [/surg/i, 'ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ'],
];
const knFor = (name: string) => { const n = name.replace(/^Department of /, ''); return KN.find(([re]) => re.test(n))?.[1] ?? ''; };

export const HomePage: React.FC = () => {
  const time = useTimeOfDay();
  const { departments, doctors, preselectedDoctorId, handleBookDoctorDirectly } = useHospital();

  const bookWith = (doctorId: string) => {
    handleBookDoctorDirectly(doctorId);
    document.getElementById('appointment')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const specs = departments.map(d => ({ id: d.id, en: d.name.replace(/^Department of /, ''), kn: knFor(d.name) }));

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
          <a className="wc-btn wc-btn-primary" href="#appointment">Book appointment</a>
          <a className="scene-er" href={`tel:${EMERGENCY_TEL}`}><span>Emergency 24×7</span><b>88677 55541</b></a>
        </div>
        <p className="scene-hint">Point at a floor to look inside. Click it to see more.</p>
      </HospitalScene>
      <div className="scene-phone-actions">
        <a className="wc-btn wc-btn-primary" href="#appointment">Book appointment</a>
        <a className="scene-er" href={`tel:${EMERGENCY_TEL}`}><span>Emergency 24×7</span><b>88677 55541</b></a>
      </div>

      {/* 2. Specialities, moving slowly so the whole range is visible without scrolling */}
      {specs.length > 0 && (
        <section className="wc-strip" aria-label="Our specialities">
          <div className="wc-strip-track">
            {[0, 1].map(copy => (
              <ul key={copy} aria-hidden={copy === 1}>
                {specs.map(s => (
                  <li key={`${copy}-${s.id}`}>
                    <Link to="/specialities" tabIndex={copy === 1 ? -1 : undefined}>
                      {s.en}{s.kn && <span className="kn" lang="kn">{s.kn}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </section>
      )}

      {/* 3. About: who we are, in the brochure's words and numbers */}
      <section className="wc-about" aria-labelledby="wc-about-title">
        <div className="wc-wrap">
          <div className="wc-about-main">
            <h2 id="wc-about-title">World-class healthcare in your neighbourhood</h2>
            <p className="wc-about-lead">{ABOUT}</p>
            <div className="wc-about-mv">
              <div>
                <h3>Our mission</h3>
                <ul>{MISSION.map(m => <li key={m}>{m}</li>)}</ul>
              </div>
              <div>
                <h3>Our vision</h3>
                <ul>{VISION.map(v => <li key={v}>{v}</li>)}</ul>
              </div>
            </div>
          </div>
          <aside className="wc-impact" aria-label="Lives we have touched">
            <h3>Lives we have touched</h3>
            <dl>
              {IMPACT.map(i => (
                <div key={i.label}><dt>{i.label}</dt><dd>{i.value}</dd></div>
              ))}
            </dl>
          </aside>
          <div className="wc-leaders">
            <h3>Hospital leadership</h3>
            <ul>
              {LEADERSHIP.map(l => (
                <li key={l.name}>
                  <span className="wc-leader-photo" aria-hidden="true">{l.initials}</span>
                  <div>
                    <b>{l.name}</b>
                    <small>{l.role}</small>
                    <a href={`tel:${l.tel}`}>{l.phone}</a>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4. Doctors, by department */}
      <section className="wc-docs" aria-labelledby="wc-doc-title">
        <div className="wc-wrap">
          <div className="wc-head">
            <div>
              <h2 id="wc-doc-title">Our doctors</h2>
              <p className="wc-intro">Every specialist at the hospital. Filter by department, then book.</p>
            </div>
            <Link className="wc-btn wc-btn-outline" to="/doctors">All doctors</Link>
          </div>
          <DoctorsByDepartment departments={departments} doctors={doctors} onBook={bookWith} />
        </div>
      </section>

      {/* 5. Care that reaches home: pharmacy, home care, WhatsApp */}
      <section className="wc-beyond" aria-labelledby="wc-beyond-title">
        <div className="wc-wrap">
          <div className="wc-head">
            <div>
              <h2 id="wc-beyond-title">Care beyond the hospital</h2>
              <p className="wc-intro">Medicines, nursing and tests at your door, and the hospital one message away.</p>
            </div>
          </div>
          <div className="wc-beyond-grid">
            <article>
              <h3>{PHARMACY.name}</h3>
              <p className="wc-beyond-sub">The hospital pharmacy</p>
              <ul>{PHARMACY.points.map(p => <li key={p}>{p}</li>)}</ul>
              <a className="wc-btn wc-btn-outline" href={`tel:${EMERGENCY_TEL}`}>Call to order: 88677 55541</a>
            </article>
            <article>
              <h3>Care at home</h3>
              <p className="wc-beyond-sub">Our team comes to you</p>
              <ul>
                <li>Nursing: dressing, injections, catheter and tracheostomy care</li>
                <li>Blood, urine and other samples collected from home</li>
                <li>Physiotherapy at home with a plan made for you</li>
                <li>Oxygen concentrator, wheelchair, patient cot and more, to rent or buy</li>
              </ul>
              <Link className="wc-btn wc-btn-outline" to="/patient-guide#home-care">All home care services</Link>
            </article>
            <article className="wa">
              <h3>We are one tap away</h3>
              <p className="wc-beyond-sub">On WhatsApp, {WHATSAPP.label}</p>
              <ul className="wc-wa-list">{WHATSAPP_HELP.map(w => <li key={w}>{w}</li>)}</ul>
              <a className="wc-btn wc-btn-primary" href={WHATSAPP.link} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
            </article>
          </div>
        </div>
      </section>

      {/* 6. Booking: the real booking form */}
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

      {/* 7. Visit */}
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
