import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2, Phone, Search } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { PHONES } from '../content/brochure';

type Result = {
  found: boolean;
  code?: string;
  status?: 'NEW' | 'CONTACTED' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';
  date?: string;
  time?: string;
  token?: number;
  doctor?: string;
  department?: string;
  ahead?: number;
  now_serving?: number | null;
  today?: string;
};

const STATUS: Record<NonNullable<Result['status']>, { label: string; note: string; tone: 'wait' | 'ok' | 'done' | 'off' }> = {
  NEW: { label: 'Received', note: 'Reception will call you to confirm the time.', tone: 'wait' },
  CONTACTED: { label: 'Reception has called you', note: 'Your visit is being confirmed.', tone: 'wait' },
  CONFIRMED: { label: 'Confirmed', note: 'Please arrive 15 minutes early and show your booking number at reception.', tone: 'ok' },
  COMPLETED: { label: 'Consultation done', note: 'Thank you for visiting We Care.', tone: 'done' },
  CANCELLED: { label: 'Cancelled', note: 'This booking was cancelled. Book again or call reception.', tone: 'off' },
  NO_SHOW: { label: 'Missed', note: 'This visit was missed. Book again or call reception.', tone: 'off' },
};

const niceDate = (iso?: string) =>
  iso ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
const niceTime = (t?: string) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

/** Track my booking: booking number + mobile number, no account needed. */
export const TrackPage: React.FC = () => {
  const [params] = useSearchParams();
  const [code, setCode] = useState(params.get('code') ?? '');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => { document.title = 'Track my booking | We Care Hospital'; }, []);

  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    const digits = phone.replace(/\D/g, '').slice(-10);
    if (!code.trim()) return setError('Enter your booking number. It starts with APT-.');
    if (!/^[6-9]\d{9}$/.test(digits)) return setError('Enter the 10-digit mobile number you booked with.');
    if (!isSupabaseConfigured) return setError(`Online tracking is not available right now. Call reception on ${PHONES.appointments.label}.`);
    setBusy(true);
    try {
      const { data, error: rpcError } = await supabase.rpc('track_booking', { p_code: code.trim(), p_phone: digits });
      if (rpcError) {
        // The lookup is not installed yet, or the service is down: send people to reception.
        setError(`Booking tracking is being set up. Call reception on ${PHONES.appointments.label} to check your booking.`);
        return;
      }
      const r = data as Result;
      if (!r?.found) {
        setError('We could not find a booking with that booking number and mobile number. Check both and try again.');
        return;
      }
      setResult(r);
    } catch {
      setError(`Something went wrong. Please try again, or call reception on ${PHONES.appointments.label}.`);
    } finally {
      setBusy(false);
    }
  };

  const s = result?.status ? STATUS[result.status] : null;
  const isToday = result?.date && result.today && result.date === result.today;
  const waiting = result?.status === 'NEW' || result?.status === 'CONTACTED' || result?.status === 'CONFIRMED';

  return (
    <div className="track">
      <div className="track-band">
        <div className="track-wrap">
          <h1>Track my booking</h1>
          <p>See your token number, your booking status and, on the day, how many patients are ahead of you. No account needed.</p>
        </div>
      </div>

      <div className="track-wrap track-body">
        <form className="track-form" onSubmit={check} noValidate>
          <label>
            <span>Booking number</span>
            <input value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="APT-20261221-AB12C" autoComplete="off" spellCheck={false} />
          </label>
          <label>
            <span>Mobile number used for booking</span>
            <input value={phone} onChange={e => setPhone(e.target.value)} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" />
          </label>
          <button type="submit" disabled={busy}>
            {busy ? <Loader2 className="spin" size={18} aria-hidden="true" /> : <Search size={18} aria-hidden="true" />}
            Check booking
          </button>
          <p className="track-help">
            Your booking number is on the confirmation screen, and the voice receptionist reads it out after booking.
            Lost it? Call <a href={`tel:${PHONES.appointments.tel}`}>{PHONES.appointments.label}</a>.
          </p>
        </form>

        <div className="track-out" aria-live="polite">
          {error && <div className="track-error" role="alert">{error}</div>}

          {result && s && (
            <article className={`track-card tone-${s.tone}`}>
              <header>
                <span className="track-status">{s.label}</span>
                <span className="track-code">{result.code}</span>
              </header>

              <div className="track-token">
                <small>Your token</small>
                <strong>{result.token}</strong>
              </div>

              {waiting && isToday && (
                <div className="track-queue">
                  {result.now_serving ? <p>Doctor has seen up to token <b>{result.now_serving}</b></p> : <p>The doctor has not started this session yet</p>}
                  <p>{result.ahead === 0 ? <b>You are next.</b> : <><b>{result.ahead}</b> {result.ahead === 1 ? 'patient' : 'patients'} ahead of you</>}</p>
                </div>
              )}

              <dl className="track-details">
                <div><dt>Doctor</dt><dd>{result.doctor}</dd></div>
                <div><dt>Department</dt><dd>{result.department?.replace(/^Department of /, '')}</dd></div>
                <div><dt>Date</dt><dd>{niceDate(result.date)}</dd></div>
                <div><dt>Time</dt><dd>{niceTime(result.time)}</dd></div>
              </dl>

              <p className="track-note">{s.note}</p>
              <a className="track-call" href={`tel:${PHONES.appointments.tel}`}><Phone size={16} aria-hidden="true" /> Call reception: {PHONES.appointments.label}</a>
            </article>
          )}

          {!result && !error && (
            <div className="track-empty">
              <h2>What you will see</h2>
              <ul>
                <li>Whether reception has confirmed your visit</li>
                <li>Your token number, doctor, date and time</li>
                <li>On the day: the token the doctor is on, and how many patients are ahead of you</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
