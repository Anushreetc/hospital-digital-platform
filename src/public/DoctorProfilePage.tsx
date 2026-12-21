import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Loader2, Clock3, Sunset, CheckCircle2, ArrowLeft, ArrowRight, Phone } from 'lucide-react';
import { useHospital } from './HospitalContext';
import { useSchedules } from '../components/useSchedules';
import { useTimeOfDay } from '../components/LivingBuilding';
import { MedArt, artFor } from '../components/MedArt';
import { publicApi } from '../services/db';
import { errorMessage } from '../lib/supabase';
import { cleanDept, knFor, treatmentsFor, PHONES } from '../content/brochure';
import { Doctor } from '../types';
import {
  doctorSlug, initials, localPhoto, IST_TODAY, addDays, dayOf, DAY_SHORT, Session, sessionRange, treatmentItems, clock,
} from '../content/doctors';
import './profile.css';

type Slot = { time: string; label: string; available: number };
const newKey = () => (crypto as any).randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
const longDate = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });
const SHOWN = 8;

/** "Book a visit": the next seven days, real free times from the booking system, then name and mobile. */
const BookPanel: React.FC<{ doc: Doctor; sessions: Session[] }> = ({ doc, sessions }) => {
  const opd = useMemo(() => new Set(sessions.map(s => s.day)), [sessions]);
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(IST_TODAY(), i)), []);
  const open = (d: string) => !opd.size || opd.has(dayOf(d));
  const [date, setDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [all, setAll] = useState(false);
  const [step, setStep] = useState<'pick' | 'details'>('pick');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<{ code: string; token: string | number; status: string } | null>(null);
  const [key, setKey] = useState(newKey);

  useEffect(() => { if (!date) setDate(days.find(open) ?? null); }, [days, opd]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!date) return;
    let live = true;
    setSlots(null); setSlot(null); setAll(false); setStep('pick');
    publicApi.getAvailableSlots(doc.id, date).then(l => live && setSlots(l)).catch(() => live && setSlots([]));
    return () => { live = false; };
  }, [date, doc.id]);

  const free = (slots ?? []).filter(s => s.available > 0);
  const daySessions = date ? sessions.filter(s => s.day === dayOf(date)).sort((a, b) => a.start.localeCompare(b.start)) : [];
  const range = daySessions.length
    ? { from: mins(daySessions[0].start), to: mins(daySessions[daySessions.length - 1].end) }
    : (slots?.length ? { from: mins(slots[0].time), to: mins(slots[slots.length - 1].time) + 30 } : null);
  const shown = all ? free : free.slice(0, SHOWN);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const digits = phone.replace(/\D/g, '').slice(-10);
    if (!name.trim()) return setErr('Enter the patient’s full name.');
    if (!/^[6-9]\d{9}$/.test(digits)) return setErr('Enter a 10-digit mobile number.');
    if (!slot || !date) return setErr('Choose a time.');
    setBusy(true);
    try {
      const a = await publicApi.bookAppointment({ doctorId: doc.id, date, slotTime: slot.time, patientName: name.trim(), patientPhone: digits, reason: 'Consultation', idempotencyKey: key });
      setDone({ code: a.code ?? '', token: a.tokenNumber ?? '', status: a.status ?? 'NEW' });
      setKey(newKey());
    } catch (e2) {
      setErr(errorMessage(e2, 'This time could not be booked. Please choose another time or call reception.'));
    } finally { setBusy(false); }
  };

  if (done) {
    return (
      <section className="dp-book" id="book" aria-labelledby="book-t">
        <CheckCircle2 className="dp-ok" size={32} aria-hidden="true" />
        <h2 id="book-t">{done.status === 'CONFIRMED' ? 'Appointment confirmed' : 'Request received'}</h2>
        <p className="dp-note">{done.status === 'CONFIRMED' ? 'Your appointment is confirmed.' : 'Reception will call you to confirm your visit.'}</p>
        <dl className="dp-summary">
          <div><dt>Booking number</dt><dd>{done.code}</dd></div>
          <div><dt>Token</dt><dd>{done.token}</dd></div>
          <div><dt>When</dt><dd>{longDate(date!)}, {slot!.label}</dd></div>
        </dl>
        <Link className="dp-cta" to={`/track?code=${encodeURIComponent(done.code)}`}>Track this booking</Link>
        <p className="dp-note">Save your booking number (take a screenshot).</p>
      </section>
    );
  }

  return (
    <section className="dp-book" id="book" aria-labelledby="book-t">
      <h2 id="book-t">Book a visit</h2>

      <div className="dp-days" role="radiogroup" aria-label="Day">
        {days.map(d => {
          const ok = open(d);
          return (
            <button key={d} type="button" role="radio" aria-checked={date === d} disabled={!ok}
              aria-label={`${longDate(d)}${ok ? '' : ', no OPD'}`} onClick={() => setDate(d)}>
              <small>{DAY_SHORT[dayOf(d)]}</small><b>{new Date(`${d}T00:00:00`).getDate()}</b>
            </button>
          );
        })}
      </div>

      {step === 'pick' && (
        <>
          <div className="dp-times-head">
            <span>Available times{date ? ` · ${longDate(date)}` : ''}</span>
            {range && <span>{clock(`${Math.floor(range.from / 60)}:${range.from % 60}`)} – {clock(`${Math.floor(range.to / 60)}:${range.to % 60}`)}</span>}
          </div>
          {range && free.length > 0 && (
            <div className="dp-track" aria-hidden="true">
              {free.map(s => {
                const x = Math.min(100, Math.max(0, ((mins(s.time) - range.from) / Math.max(1, range.to - range.from)) * 100));
                return <i key={s.time} className={slot?.time === s.time ? 'on' : ''} style={{ left: `${x}%` }} />;
              })}
            </div>
          )}
          {slots === null && date && <p className="dp-note"><Loader2 size={16} className="dp-spin" aria-hidden="true" /> Loading times…</p>}
          {slots && !free.length && <p className="dp-note">No free times on this day. Choose another day, or call reception.</p>}
          {free.length > 0 && (
            <div className="dp-times" role="radiogroup" aria-label="Time">
              {shown.map(s => (
                <button key={s.time} type="button" role="radio" aria-checked={slot?.time === s.time} onClick={() => setSlot(s)}>{s.label}</button>
              ))}
              {!all && free.length > SHOWN && <button type="button" className="dp-more" onClick={() => setAll(true)}>+{free.length - SHOWN} more</button>}
            </div>
          )}
          <button type="button" className="dp-cta" disabled={!slot} onClick={() => setStep('details')}>
            Request appointment <ArrowRight size={18} aria-hidden="true" />
          </button>
          <p className="dp-note">{slot ? `${longDate(date!)}, ${slot.label}` : 'Choose a time'} · reception confirms by phone · no login needed</p>
        </>
      )}

      {step === 'details' && slot && (
        <form className="dp-form" onSubmit={submit} noValidate>
          <p className="dp-chosen"><b>{longDate(date!)}, {slot.label}</b><button type="button" onClick={() => setStep('pick')}>Change</button></p>
          <label><span>Patient’s full name</span><input value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></label>
          <label><span>Mobile number</span><input value={phone} onChange={e => setPhone(e.target.value)} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile" /></label>
          {err && <p className="dp-err" role="alert">{err}</p>}
          <button type="submit" className="dp-cta" disabled={busy}>{busy && <Loader2 size={18} className="dp-spin" aria-hidden="true" />}Confirm request</button>
          <p className="dp-note">Reception confirms by phone · no login needed</p>
        </form>
      )}
    </section>
  );
};

/** One doctor's own page. */
export const DoctorProfilePage: React.FC = () => {
  const { slug } = useParams();
  const { doctors, departments, isLoading } = useHospital() as any;
  const sessions = useSchedules();
  const time = useTimeOfDay();
  const doc: Doctor | undefined = doctors.find((d: Doctor) => doctorSlug(d) === slug);
  const dept = departments.find((d: any) => d.id === doc?.departmentId);
  const deptName = cleanDept(dept?.name ?? '');
  const mine = sessions.filter(s => s.doctorId === doc?.id);

  // The phone's sticky "Book appointment" bar shows only once the booking panel is off screen.
  const [panelSeen, setPanelSeen] = useState(true);
  useEffect(() => {
    const el = document.getElementById('book');
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPanelSeen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [doc?.id]);

  useEffect(() => { if (doc) document.title = `${doc.name}, ${deptName} | We Care Hospital, Doddaballapur`; }, [doc, deptName]);

  if (!doc) {
    return (
      <div className="dp">
        <div className={`dp-hero dp-hero-empty t-${time}`}><div className="dp-wrap"><h1>{isLoading || !doctors.length ? 'Loading…' : 'Doctor not found'}</h1>
          {!isLoading && doctors.length > 0 && <Link className="dp-back" to="/doctors"><ArrowLeft size={18} aria-hidden="true" /> All doctors</Link>}
        </div></div>
      </div>
    );
  }

  const treats = treatmentItems(treatmentsFor(deptName) || dept?.description || '').slice(0, 6);
  const today = mine.filter(s => s.day === dayOf(IST_TODAY())).sort((a, b) => a.start.localeCompare(b.start));
  const morning = mine.find(s => mins(s.start) < 12 * 60);
  const evening = mine.find(s => mins(s.start) >= 15 * 60);
  const week = [1, 2, 3, 4, 5, 6, 0].map(day => {
    const list = mine.filter(s => s.day === day);
    return { day, am: list.filter(s => mins(s.start) < 15 * 60), pm: list.filter(s => mins(s.start) >= 15 * 60) };
  });
  const kn = knFor(deptName);

  return (
    <div className="dp">
      <section className={`dp-hero t-${time}`}>
        <div className="dp-wrap">
          <nav className="dp-crumbs" aria-label="Breadcrumb">
            <Link to="/doctors"><ArrowLeft size={17} aria-hidden="true" /> All doctors</Link><span>/</span>
            <Link to={`/doctors?dept=${encodeURIComponent(doc.departmentId)}`}>{deptName}</Link>
          </nav>
          <div className="dp-grid">
            <div className="dp-portrait">
              {localPhoto(doc.photoUrl) ? <img src={doc.photoUrl} alt={`Portrait of ${doc.name}`} /> : <span aria-hidden="true">{initials(doc.name)}</span>}
            </div>
            <div className="dp-id">
              <p className="dp-dept">{deptName}{kn && <> · <span lang="kn">{kn}</span></>}</p>
              <h1>{doc.name}</h1>
              <p className="dp-role">{doc.designation || `Consultant, ${deptName}`} · {doc.qualification}</p>
              <ul className="dp-pills">
                {today.length > 0
                  ? <li><Clock3 size={20} aria-hidden="true" /><span><small>OPD today</small>{sessionRange(today[0])}</span></li>
                  : morning && <li><Clock3 size={20} aria-hidden="true" /><span><small>Morning OPD</small>{sessionRange(morning)}</span></li>}
                {evening && <li><Sunset size={20} aria-hidden="true" /><span><small>Evening</small>{sessionRange(evening)}</span></li>}
              </ul>
            </div>
            <BookPanel doc={doc} sessions={mine} />
          </div>
        </div>
      </section>

      <section className="dp-lower">
        <div className="dp-wrap dp-lower-grid">
          <div>
            <h2>What {doc.name} treats</h2>
            {treats.length ? (
              <ul className="dp-treats">
                {treats.map(t => <li key={t}><MedArt name={artFor(t)} size={64} /><b>{t}</b></li>)}
              </ul>
            ) : <p className="dp-muted">Call reception to ask what {doc.name} treats.</p>}
          </div>
          <div>
            <h2>Weekly OPD</h2>
            {mine.length ? (
              <table className="dp-week">
                <thead><tr><th scope="col">Day</th><th scope="col">Morning</th><th scope="col">Evening</th></tr></thead>
                <tbody>
                  {week.map(w => (
                    <tr key={w.day} className={w.day === dayOf(IST_TODAY()) ? 'today' : ''}>
                      <th scope="row">{DAY_SHORT[w.day]}</th>
                      {!w.am.length && !w.pm.length
                        ? <td colSpan={2} className="dp-closed">Closed</td>
                        : <>
                            <td>{w.am.length ? <span className="dp-bar">{w.am.map(sessionRange).join(', ')}</span> : '—'}</td>
                            <td>{w.pm.length ? <span className="dp-bar">{w.pm.map(sessionRange).join(', ')}</span> : '—'}</td>
                          </>}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="dp-muted">Call reception for {doc.name}’s timings.</p>}
            <a className="dp-call" href={`tel:${PHONES.appointments.tel}`}><Phone size={17} aria-hidden="true" /> Reception: {PHONES.appointments.label}</a>
          </div>
        </div>
      </section>

      {!panelSeen && <a href="#book" className="dp-mobile-book">Book appointment</a>}
    </div>
  );
};
