import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useHospital } from './HospitalContext';
import { AppointmentSection } from '../sections/AppointmentSection';
import { useTimeOfDay } from '../components/LivingBuilding';
import { HospitalScene } from '../components/HospitalScene';
import { DoctorCard } from '../components/DoctorCard';
import { useSchedules } from '../components/useSchedules';
import { nextOpd, localPhoto } from '../content/doctors';
import { IMPACT, WHATSAPP, WHATSAPP_HELP, cleanDept } from '../content/brochure';
import { Clock3, Scissors, BedDouble, Bike, Phone, ArrowRight, Pill, MessageCircle, Home } from 'lucide-react';
import './home.css';

const EMERGENCY_TEL = '+918867755541';
const APPOINTMENT_TEL = '+917411019161';
const SURGERIES = IMPACT.find(i => i.label === 'surgeries')?.value ?? '3,000';
const ADMISSIONS = IMPACT.find(i => i.label === 'admissions')?.value ?? '30,000+';

export const HomePage: React.FC = () => {
  const time = useTimeOfDay();
  const { departments, doctors, preselectedDoctorId } = useHospital();
  const sessions = useSchedules();
  const [dept, setDept] = useState('all');
  const deptName = (id: string) => cleanDept(departments.find(d => d.id === id)?.name ?? '');
  const withDoctors = departments.filter(d => doctors.some(x => x.departmentId === d.id));
  const sorted = [...doctors].sort((a, b) => Number(localPhoto(b.photoUrl)) - Number(localPhoto(a.photoUrl)));
  const shownDocs = dept === 'all' ? sorted.slice(0, 8) : sorted.filter(d => d.departmentId === dept);

  return (
    <div className="wc-home">
      {/* 1. Hero: the hospital's own building, at the real time of day */}
      <HospitalScene time={time}>
        <div className="hero-copy">
          <p className="hero-kn kn" lang="kn">ವಿ ಕೇರ್ ಮಲ್ಟಿ ಸ್ಪೆಷಾಲಿಟಿ ಆಸ್ಪತ್ರೆ ಮತ್ತು ಐಸಿಯು</p>
          <h1 id="wc-title" className="hero-title">Specialist care,<br />close to home.</h1>
          <p className="hero-sub">{departments.length ? `${departments.length} specialities` : 'Specialist doctors'}, a 24×7 ICU and emergency, all in one building.</p>
          <div className="hero-actions">
            <Link className="hero-btn hero-btn-primary" to="/doctors">Find a doctor</Link>
            <a className="hero-btn hero-btn-ghost" href={`tel:${EMERGENCY_TEL}`} aria-label="Call emergency, 88677 55541"><Phone className="hero-sm" size={18} aria-hidden="true" /><span className="hero-lg">Call emergency</span><span className="hero-sm">Emergency</span></a>
          </div>
        </div>
        <ul className="hero-facts" aria-label="At We Care">
          <li><Clock3 size={24} aria-hidden="true" /><span><b>24×7</b> Emergency &amp; ICU</span></li>
          <li><Scissors size={24} aria-hidden="true" /><span><b>{SURGERIES}</b> surgeries</span></li>
          <li><BedDouble size={24} aria-hidden="true" /><span><b>{ADMISSIONS}</b> admissions</span></li>
          <li><Bike size={24} aria-hidden="true" /><span><b>24×7</b> pharmacy · free delivery within 5 km</span></li>
        </ul>
      </HospitalScene>

      {/* 2. Doctors: round profile cards, filtered by department */}
      <section className="hm-docs" id="doctors" aria-labelledby="wc-doc-title">
        <div className="wc-wrap">
          <div className="hm-head">
            <div>
              <h2 id="wc-doc-title">Find your doctor</h2>
              <p>{doctors.length ? `${doctors.length} specialists` : 'Our specialists'}, with their OPD days and free times. Choose a department.</p>
            </div>
            <Link className="hm-all" to="/doctors">See all doctors <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
          <div className="hm-depts" role="tablist" aria-label="Department">
            <button type="button" role="tab" aria-selected={dept === 'all'} onClick={() => setDept('all')}>All</button>
            {withDoctors.map(d => (
              <button key={d.id} type="button" role="tab" aria-selected={dept === d.id} onClick={() => setDept(d.id)}>{cleanDept(d.name)}</button>
            ))}
          </div>
          <ul className="dc-grid">
            {shownDocs.map(d => <DoctorCard key={d.id} doc={d} dept={deptName(d.departmentId)} next={nextOpd(sessions.filter(s => s.doctorId === d.id))} days={sessions.filter(s => s.doctorId === d.id).map(s => s.day)} />)}
          </ul>
          {dept === 'all' && doctors.length > shownDocs.length && (
            <p className="hm-more"><Link to="/doctors">See all {doctors.length} doctors <ArrowRight size={18} aria-hidden="true" /></Link></p>
          )}
        </div>
      </section>

      {/* 3. Care beyond the hospital: pharmacy, WhatsApp, home visits, three even cards */}
      <section className="hm-care" aria-labelledby="wc-beyond-title">
        <div className="wc-wrap">
          <div className="hm-head">
            <div>
              <h2 id="wc-beyond-title">Care beyond the hospital</h2>
              <p>Medicines delivered, nursing at home, and the hospital one message away.</p>
            </div>
          </div>
          <div className="hm-care-grid">
            <article className="hm-card">
              <img className="hm-card-img" src="/images/vedh-pharma.webp" alt="The Vedh Pharma counter at the hospital entrance" loading="lazy" />
              <div className="hm-card-body">
                <span className="hm-ico"><Pill size={22} aria-hidden="true" /></span>
                <h3>Vedh Pharma, 24×7</h3>
                <p>Inside the hospital, open day and night. Free doorstep delivery within 5 km.</p>
                <a className="hm-btn" href={`tel:${EMERGENCY_TEL}`}><Phone size={18} aria-hidden="true" /> Call to order</a>
              </div>
            </article>

            <article className="hm-card hm-card-wa">
              <div className="hm-card-body">
                <span className="hm-ico"><MessageCircle size={22} aria-hidden="true" /></span>
                <h3>We are one message away</h3>
                <p>Message us on WhatsApp for any of these:</p>
                <ul className="hm-wa-list">{WHATSAPP_HELP.map(w => <li key={w}>{w}</li>)}</ul>
                <a className="hm-btn hm-btn-wa" href={WHATSAPP.link} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden="true" /> Chat on WhatsApp</a>
              </div>
            </article>

            <article className="hm-card">
              <div className="hm-card-body">
                <span className="hm-ico"><Home size={22} aria-hidden="true" /></span>
                <h3>Care at home</h3>
                <p>Book a home visit from our team.</p>
                <ul className="hm-check">
                  <li>Nursing: dressing, injections, catheter and tracheostomy care</li>
                  <li>Blood, urine and other samples collected</li>
                  <li>Physiotherapy with a plan made for you</li>
                  <li>Oxygen concentrator, wheelchair, cot: rent or buy</li>
                </ul>
                <Link className="hm-btn hm-btn-ghost" to="/patient-guide#home-care">All home care services</Link>
              </div>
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
