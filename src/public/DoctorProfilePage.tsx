import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Loader2, Phone, MapPin, CalendarDays, CheckCircle2 } from 'lucide-react';
import { useHospital } from './HospitalContext';
import { useSchedules } from '../components/useSchedules';
import { MedArt, artFor } from '../components/MedArt';
import { publicApi } from '../services/db';
import { errorMessage } from '../lib/supabase';
import { cleanDept, knFor, treatmentsFor, PHONES } from '../content/brochure';
import { Doctor } from '../types';
import {
  doctorSlug, initials, localPhoto, IST_TODAY, addDays, dayOf, DAY_NAMES, DAY_SHORT, Session, sessionRange, treatmentItems,
} from '../content/doctors';

type Slot = { time: string; label: string; available: number };
const newKey = () => (crypto as any).randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const part = (t: string) => { const h = Number(t.split(':')[0]); return h < 12 ? 'Morning' : h < 16 ? 'Afternoon' : 'Evening'; };

/** "Request a visit": real dates and times from the booking system, then name and mobile. */
const VisitPanel: React.FC<{ doc: Doctor; dept: string; sessions: Session[] }> = ({ doc, dept, sessions }) => {
  const days = useMemo(() => {
    const today = IST_TODAY();
    const opd = new Set(sessions.map(s => s.day));
    return Array.from({ length: 14 }, (_, i) => addDays(today, i)).filter(d => !opd.size || opd.has(dayOf(d))).slice(0, 6);
  }, [sessions]);
  const [date, setDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<{ code: string; token: string | number; status: string } | null>(null);
  const [key, setKey] = useState(newKey);

  useEffect(() => { if (!date && days.length) setDate(days[0]); }, [days, date]);
  useEffect(() => {
    if (!date) return;
    let live = true;
    setSlots(null); setSlot(null);
    publicApi.getAvailableSlots(doc.id, date).then(l => live && setSlots(l)).catch(() => live && setSlots([]));
    return () => { live = false; };
  }, [date, doc.id]);

  const groups = useMemo(() => {
    const g: Record<string, Slot[]> = {};
    (slots ?? []).forEach(s => { (g[part(s.time)] ??= []).push(s); });
    return Object.entries(g);
  }, [slots]);

  const dayLabel = (d: string) => (d === IST_TODAY() ? 'Today' : d === addDays(IST_TODAY(), 1) ? 'Tomorrow' : DAY_SHORT[dayOf(d)]);
  const longDate = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const digits = phone.replace(/\D/g, '').slice(-10);
    if (!name.trim()) return setErr('Enter the patient’s full name.');
    if (!/^[6-9]\d{9}$/.test(digits)) return setErr('Enter a 10-digit mobile number.');
    if (!slot || !date) return setErr('Choose a time.');
    setBusy(true);
    try {
      const a = await publicApi.bookAppointment({ doctorId: doc.id, date, slotTime: slot.time, patientName: name.trim(), patientPhone: digits, reason: reason.trim() || 'Consultation', idempotencyKey: key });
      setDone({ code: a.code ?? '', token: a.tokenNumber ?? '', status: a.status ?? 'NEW' });
      setKey(newKey());
    } catch (e2) {
      setErr(errorMessage(e2, 'This time could not be booked. Please choose another time or call reception.'));
    } finally { setBusy(false); }
  };

  if (done) {
    return (
      <section className="pf-panel" aria-labelledby="visit-t" id="visit">
        <CheckCircle2 className="pf-ok" size={30} aria-hidden="true" />
        <h2 id="visit-t" className="ws-serif">{done.status === 'CONFIRMED' ? 'Appointment confirmed' : 'Request received'}</h2>
        <p>{done.status === 'CONFIRMED' ? 'Your appointment is confirmed.' : 'Our reception team will call you to confirm your visit.'}</p>
        <dl className="pf-summary">
          <div><dt>Booking number</dt><dd>{done.code}</dd></div>
          <div><dt>Token</dt><dd>{done.token}</dd></div>
          <div><dt>Doctor</dt><dd>{doc.name}</dd></div>
          <div><dt>When</dt><dd>{longDate(date!)}, {slot!.label}</dd></div>
        </dl>
        <p className="pf-help">Save your booking number (take a screenshot).</p>
        <Link className="ws-btn ws-btn-primary" to={`/track?code=${encodeURIComponent(done.code)}`}>Track this booking</Link>
      </section>
    );
  }

  return (
    <section className="pf-panel" aria-labelledby="visit-t" id="visit">
      <h2 id="visit-t" className="ws-serif">Request a visit</h2>
      <p className="pf-step"><CalendarDays size={18} aria-hidden="true" /> Choose a date</p>
      {days.length ? (
        <div className="pf-days" role="radiogroup" aria-label="Date">
          {days.map(d => (
            <button key={d} type="button" role="radio" aria-checked={date === d} onClick={() => setDate(d)}>
              <b>{dayLabel(d)}</b><small>{new Date(`${d}T00:00:00`).getDate()} {new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { month: 'short' })}</small>
            </button>
          ))}
        </div>
      ) : <p className="pf-help">No OPD days are listed. Call reception to book.</p>}

      <p className="pf-step">Available times</p>
      {slots === null && date && <p className="pf-help"><Loader2 size={16} className="pf-spin" aria-hidden="true" /> Loading times…</p>}
      {slots && !slots.some(s => s.available > 0) && <p className="pf-help">No free times on this day. Please choose another date.</p>}
      {groups.map(([g, list]) => (
        <div key={g} className="pf-times">
          <span>{g}</span>
          <div role="radiogroup" aria-label={`${g} times`}>
            {list.map(s => (
              <button key={s.time} type="button" role="radio" aria-checked={slot?.time === s.time} disabled={s.available <= 0}
                onClick={() => setSlot(s)} aria-label={s.available > 0 ? s.label : `${s.label}, full`}>{s.label}</button>
            ))}
          </div>
        </div>
      ))}

      {slot && (
        <form className="pf-form" onSubmit={submit} noValidate>
          <label><span>Patient’s full name</span><input className="ws-input" value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></label>
          <label><span>Mobile number</span><input className="ws-input" value={phone} onChange={e => setPhone(e.target.value)} type="tel" inputMode="numeric" autoComplete="tel-national" /></label>
          <label><span>Reason for visit (optional)</span><input className="ws-input" value={reason} onChange={e => setReason(e.target.value)} /></label>
          {err && <p className="pf-err" role="alert">{err}</p>}
          <button type="submit" className="ws-btn ws-btn-primary pf-submit" disabled={busy}>{busy && <Loader2 size={18} className="pf-spin" aria-hidden="true" />}Request appointment</button>
        </form>
      )}
      {!slot && err && <p className="pf-err" role="alert">{err}</p>}
      <p className="pf-help">Reception will confirm your visit.</p>
      <a className="pf-call" href={`tel:${PHONES.appointments.tel}`}><Phone size={17} aria-hidden="true" /> Call reception: {PHONES.appointments.label}</a>
    </section>
  );
};

/** One doctor's own page. */
export const DoctorProfilePage: React.FC = () => {
  const { slug } = useParams();
  const { doctors, departments, isLoading } = useHospital() as any;
  const sessions = useSchedules();
  const doc: Doctor | undefined = doctors.find((d: Doctor) => doctorSlug(d) === slug);
  const dept = departments.find((d: any) => d.id === doc?.departmentId);
  const deptName = cleanDept(dept?.name ?? '');
  const mine = sessions.filter(s => s.doctorId === doc?.id);
  const [tab, setTab] = useState<'overview' | 'qual' | 'opd'>('overview');

  useEffect(() => { if (doc) document.title = `${doc.name}, ${deptName} | We Care Hospital, Doddaballapur`; }, [doc, deptName]);

  if (!doc) {
    return (
      <div className="ws"><div className="ws-wrap ws-intro">
        <h1>{isLoading || !doctors.length ? 'Loading…' : 'Doctor not found'}</h1>
        {!isLoading && doctors.length > 0 && <p><Link className="ws-link" to="/doctors">See all doctors</Link></p>}
      </div></div>
    );
  }

  const help = treatmentItems(treatmentsFor(deptName) || dept?.description || '').slice(0, 6);
  const related = doctors.filter((d: Doctor) => d.id !== doc.id && d.departmentId === doc.departmentId).concat(
    doctors.filter((d: Doctor) => d.id !== doc.id && d.departmentId !== doc.departmentId && localPhoto(d.photoUrl))).slice(0, 3);
  const quals = doc.qualification.split(/,\s*/).filter(Boolean);
  const week = [1, 2, 3, 4, 5, 6, 0].map(day => ({ day, list: mine.filter(s => s.day === day).sort((a, b) => a.start.localeCompare(b.start)) }));

  return (
    <div className="ws pf">
      <nav className="ws-crumbs" aria-label="Breadcrumb"><Link to="/doctors">← All doctors</Link><span>/</span><Link to={`/doctors?dept=${encodeURIComponent(doc.departmentId)}`}>{deptName}</Link></nav>
      <section className="pf-hero">
        <div className="ws-wrap pf-hero-grid">
          <div className="pf-portrait">
            {localPhoto(doc.photoUrl) ? <img src={doc.photoUrl} alt={`Portrait of ${doc.name}`} /> : <span aria-hidden="true">{initials(doc.name)}</span>}
          </div>
          <div className="pf-id">
            <p className="ws-label">{deptName}</p>
            <h1 className="ws-serif">{doc.name}</h1>
            <p className="pf-role">{doc.designation || `Consultant, ${deptName}`}</p>
            <p className="pf-qual">{doc.qualification}</p>
            <ul className="pf-facts">
              <li><MapPin size={20} aria-hidden="true" /> We Care Hospital, Doddaballapur</li>
              {knFor(deptName) && <li lang="kn">{knFor(deptName)}</li>}
              {mine.length > 0 && <li><CalendarDays size={20} aria-hidden="true" /> OPD on {Array.from(new Set(mine.map(s => s.day))).sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(d => DAY_SHORT[d]).join(', ')}</li>}
            </ul>
          </div>
          <VisitPanel doc={doc} dept={deptName} sessions={mine} />
        </div>
      </section>

      <div className="ws-wrap pf-body">
        <div className="pf-tabs" role="tablist" aria-label="About the doctor">
          <button type="button" role="tab" aria-selected={tab === 'overview'} onClick={() => setTab('overview')}>Overview</button>
          <button type="button" role="tab" aria-selected={tab === 'qual'} onClick={() => setTab('qual')}>Qualifications</button>
          <button type="button" role="tab" aria-selected={tab === 'opd'} onClick={() => setTab('opd')}>OPD hours</button>
        </div>

        {tab === 'overview' && (
          <section aria-labelledby="help-t" className="pf-section">
            <h2 id="help-t" className="ws-serif">How I can help</h2>
            {help.length ? (
              <ul className="pf-help-grid">
                {help.map(h => <li key={h}><MedArt name={artFor(h)} size={52} /><span>{h}</span></li>)}
              </ul>
            ) : <p>Call reception to ask what {doc.name} treats.</p>}
          </section>
        )}
        {tab === 'qual' && (
          <section className="pf-section" aria-label="Qualifications">
            <ol className="pf-timeline">{quals.map(q => <li key={q}>{q}</li>)}</ol>
            <p className="pf-help">Details as listed by the hospital.</p>
          </section>
        )}
        {tab === 'opd' && (
          <section className="pf-section" aria-label="OPD hours">
            {mine.length ? (
              <table className="pf-opd">
                <tbody>{week.map(w => <tr key={w.day}><th scope="row">{DAY_NAMES[w.day]}</th><td>{w.list.length ? w.list.map(sessionRange).join(', ') : 'No OPD'}</td></tr>)}</tbody>
              </table>
            ) : <p>Call reception for {doc.name}’s timings.</p>}
          </section>
        )}

        {related.length > 0 && (
          <section className="pf-section" aria-labelledby="rel-t">
            <h2 id="rel-t" className="ws-serif">Other specialists</h2>
            <ul className="pf-related">
              {related.map((d: Doctor) => (
                <li key={d.id}>
                  <Link to={`/doctors/${doctorSlug(d)}`}>
                    <span className="pf-rel-photo">{localPhoto(d.photoUrl) ? <img src={d.photoUrl} alt="" loading="lazy" /> : initials(d.name)}</span>
                    <span><b>{d.name}</b><small>{cleanDept(departments.find((x: any) => x.id === d.departmentId)?.name ?? '')}</small></span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <a href="#visit" className="pf-mobile-book">Request appointment</a>
    </div>
  );
};
