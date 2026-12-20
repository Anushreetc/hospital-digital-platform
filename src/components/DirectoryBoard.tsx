import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Loader2, CheckCircle2 } from 'lucide-react';
import { Department, Doctor } from '../types';
import { publicApi } from '../services/db';
import { errorMessage } from '../lib/supabase';
import { cleanDept, knFor, treatmentsFor } from '../content/brochure';

type Session = { doctorId: string; day: number; start: string; end: string };
type Slot = { time: string; label: string; available: number };

const IST_TODAY = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString('en-CA');
};
const dayOf = (iso: string) => new Date(`${iso}T00:00:00`).getDay();
const hm = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  const hh = ((h + 11) % 12) + 1;
  return m ? `${hh}:${String(m).padStart(2, '0')}` : `${hh}`;
};
const ampm = (t: string) => (Number(t.split(':')[0]) < 12 ? 'AM' : 'PM');
const range = (s: Session) => `${hm(s.start)}${ampm(s.start) === ampm(s.end) ? '' : ' ' + ampm(s.start)}–${hm(s.end)} ${ampm(s.end)}`;
const localPhoto = (url?: string) => Boolean(url && url.startsWith('/images/'));
const initials = (name: string) => name.replace(/^Dr\.?\s*/i, '').split(/\s+/).filter(w => w.length > 1).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const newKey = () => (crypto as any).randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** One doctor, shown as the nameplate on an OPD door, with booking right on the plate. */
const Nameplate: React.FC<{ doc: Doctor; dept: Department; sessions: Session[]; open: boolean; onOpen: () => void }> = ({ doc, dept, sessions, open, onOpen }) => {
  const [next, setNext] = useState<{ date: string; slots: Slot[] } | null | undefined>(undefined);
  const [pick, setPick] = useState<{ date: string; slot: Slot } | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<{ code: string; token: number | string } | null>(null);
  const [key, setKey] = useState(newKey);

  const days = useMemo(() => new Set(sessions.map(s => s.day)), [sessions]);

  // The doctor's next day with free times, looking up to a week ahead.
  useEffect(() => {
    if (!open || next !== undefined) return;
    let cancelled = false;
    (async () => {
      const today = IST_TODAY();
      for (let i = 0; i < 8; i++) {
        const date = addDays(today, i);
        if (days.size && !days.has(dayOf(date))) continue;
        try {
          const list = (await publicApi.getAvailableSlots(doc.id, date)).filter(s => s.available > 0);
          if (cancelled) return;
          if (list.length) { setNext({ date, slots: list.slice(0, 6) }); return; }
        } catch { break; }
      }
      if (!cancelled) setNext(null);
    })();
    return () => { cancelled = true; };
  }, [open, next, doc.id, days]);

  const when = (date: string) => {
    const today = IST_TODAY();
    if (date === today) return 'Today';
    if (date === addDays(today, 1)) return 'Tomorrow';
    return DAY_NAMES[dayOf(date)];
  };

  const book = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const digits = phone.replace(/\D/g, '').slice(-10);
    if (!name.trim()) return setErr('Enter the patient\'s name.');
    if (!/^[6-9]\d{9}$/.test(digits)) return setErr('Enter a 10-digit mobile number.');
    if (!pick) return;
    setBusy(true);
    try {
      const appt = await publicApi.bookAppointment({
        doctorId: doc.id, date: pick.date, slotTime: pick.slot.time,
        patientName: name.trim(), patientPhone: digits, reason: reason.trim() || 'Consultation', idempotencyKey: key,
      });
      setDone({ code: appt.code ?? '', token: appt.tokenNumber ?? 0 });
      setKey(newKey());
    } catch (e2) {
      setErr(errorMessage(e2, 'Could not book this time. Please pick another time or call reception.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className={`plate ${open ? 'is-open' : ''}`}>
      <button type="button" className="plate-head" onClick={onOpen} aria-expanded={open}>
        <span className="plate-photo">
          {localPhoto(doc.photoUrl) ? <img src={doc.photoUrl} alt="" /> : <span aria-hidden="true">{initials(doc.name)}</span>}
        </span>
        <span className="plate-name">
          <b>{doc.name}</b>
          <span>{doc.qualification}</span>
          <small>{doc.designation || `Consultant, ${cleanDept(dept.name)}`}</small>
        </span>
      </button>

      {open && (
        <div className="plate-body">
          {treatmentsFor(dept.name) && <p className="plate-treats"><b>Treats</b> {treatmentsFor(dept.name)}</p>}

          {days.size > 0 && (
            <div className="plate-days" aria-label="OPD days">
              {DAYS.map((d, i) => <span key={i} className={days.has(i) ? 'on' : ''} title={DAY_NAMES[i]}>{d}</span>)}
              <em>OPD days</em>
            </div>
          )}

          {done ? (
            <div className="plate-done" role="status">
              <CheckCircle2 size={22} aria-hidden="true" />
              <div>
                <b>Booked. Token {done.token}, {when(pick!.date)} at {pick!.slot.label}.</b>
                <p>Booking number <strong>{done.code}</strong>. Save it (take a screenshot). Reception will call to confirm.</p>
                <Link to={`/track?code=${encodeURIComponent(done.code)}`}>Track this booking</Link>
              </div>
            </div>
          ) : (
            <>
              <div className="plate-next">
                {next === undefined && <span className="plate-wait"><Loader2 size={16} className="spin" aria-hidden="true" /> Finding free times…</span>}
                {next === null && <span className="plate-wait">No free times online this week. Call reception to book.</span>}
                {next && (
                  <>
                    <span className="plate-when">Next free: <b>{when(next.date)}</b></span>
                    <div className="plate-slots">
                      {next.slots.map(s => (
                        <button key={s.time} type="button" aria-pressed={pick?.slot.time === s.time}
                          onClick={() => { setPick({ date: next.date, slot: s }); setErr(null); }}>{s.label}</button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {pick && (
                <form className="plate-form" onSubmit={book} noValidate>
                  <p className="plate-form-title">Book {when(pick.date).toLowerCase() === 'today' ? 'today' : when(pick.date)} at {pick.slot.label} with {doc.name}</p>
                  <div className="plate-fields">
                    <label><span>Patient name</span><input value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></label>
                    <label><span>Mobile number</span><input value={phone} onChange={e => setPhone(e.target.value)} type="tel" inputMode="numeric" autoComplete="tel-national" /></label>
                  </div>
                  <label><span>Reason for visit (optional)</span><input value={reason} onChange={e => setReason(e.target.value)} /></label>
                  {err && <p className="plate-err" role="alert">{err}</p>}
                  <button type="submit" disabled={busy}>{busy && <Loader2 size={16} className="spin" aria-hidden="true" />} Confirm booking</button>
                </form>
              )}
            </>
          )}
        </div>
      )}
    </article>
  );
};

/**
 * Departments as the hospital's lobby directory board, and each department's doctors as OPD door nameplates.
 * On phones the board is a list and the nameplate opens under the chosen line.
 */
export const DirectoryBoard: React.FC<{ departments: Department[]; doctors: Doctor[]; initialDeptId?: string | null }> = ({ departments, doctors, initialDeptId }) => {
  const depts = useMemo(() => departments.filter(d => doctors.some(doc => doc.departmentId === d.id)), [departments, doctors]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string | null>(initialDeptId ?? null);
  const [openDoc, setOpenDoc] = useState<string | null>(null);

  useEffect(() => { publicApi.getAllSchedules().then(setSessions).catch(() => setSessions([])); }, []);

  // Phones show the nameplate under the chosen line; wider screens show it beside the board.
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 860px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 860px)');
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const today = dayOf(IST_TODAY());
  const docsOf = (deptId: string) => doctors.filter(d => d.departmentId === deptId);
  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return depts;
    return depts.filter(d => [d.name, knFor(d.name), d.description, treatmentsFor(d.name), ...docsOf(d.id).map(x => x.name)]
      .join(' ').toLowerCase().includes(n));
  }, [q, depts, doctors]);

  const active = shown.find(d => d.id === sel) ?? shown[0];
  useEffect(() => {
    if (active) setOpenDoc(o => (o && docsOf(active.id).some(d => d.id === o) ? o : docsOf(active.id)[0]?.id ?? null));
  }, [active?.id]);

  const todayLine = (deptId: string) => {
    const list = sessions.filter(s => s.day === today && docsOf(deptId).some(d => d.id === s.doctorId));
    if (!sessions.length) return '';
    if (!list.length) return 'No OPD today';
    return `Today ${list.slice(0, 2).map(range).join(', ')}`;
  };

  useEffect(() => {
    if (!narrow || !active) return;
    // Scroll only the row of departments sideways, never the page.
    const el = document.querySelector<HTMLElement>(`[data-dept="${active.id}"]`);
    const list = el?.closest<HTMLElement>('.board-list');
    if (el && list) list.scrollTo({ left: el.offsetLeft - list.offsetLeft - (list.clientWidth - el.clientWidth) / 2, behavior: 'smooth' });
  }, [narrow, active?.id]);

  const plates = (dept: Department) => docsOf(dept.id).map(doc => (
    <Nameplate key={doc.id} doc={doc} dept={dept} sessions={sessions.filter(s => s.doctorId === doc.id)}
      open={openDoc === doc.id} onOpen={() => setOpenDoc(doc.id)} />
  ));

  if (!depts.length) return null;

  return (
    <div className="board-wrap">
      <div className="board" role="navigation" aria-label="Departments">
        <div className="board-top">
          <span className="board-title">Departments <span lang="kn">ವಿಭಾಗಗಳು</span></span>
          <label className="board-search">
            <Search size={16} aria-hidden="true" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search a department, doctor or problem" aria-label="Search a department, doctor or problem" />
          </label>
        </div>
        <ul className="board-list">
          {shown.map(d => {
            const on = active?.id === d.id;
            return (
              <li key={d.id}>
                <button type="button" data-dept={d.id} className={`board-row ${on ? 'on' : ''}`} aria-current={on ? 'true' : undefined} onClick={() => setSel(d.id)}>
                  <span className="board-dept">
                    <b>{cleanDept(d.name)}</b>
                    {knFor(d.name) && <span lang="kn">{knFor(d.name)}</span>}
                  </span>
                  <span className="board-doc">
                    <span>{docsOf(d.id).map(x => x.name).join(', ')}</span>
                    {todayLine(d.id) && <small>{todayLine(d.id)}</small>}
                  </span>
                </button>
                
              </li>
            );
          })}
          {!shown.length && <li className="board-none">No department matches “{q}”. Try another word, or call reception.</li>}
        </ul>
      </div>

      <div className="board-plates" aria-live="polite">
        {active && (
          <>
            <p className="board-plates-dept">{cleanDept(active.name)} <span lang="kn">{knFor(active.name)}</span></p>
            {plates(active)}
          </>
        )}
      </div>
    </div>
  );
};
