import { Doctor } from '../types';

/** Weekly OPD session from doctor_schedules (day 0 = Sunday). */
export type Session = { doctorId: string; day: number; start: string; end: string };

export const doctorSlug = (d: Pick<Doctor, 'name'>) =>
  d.name.replace(/^Dr\.?\s*/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const localPhoto = (url?: string) => Boolean(url && url.startsWith('/images/'));
export const initials = (name: string) =>
  name.replace(/^Dr\.?\s*/i, '').split(/\s+/).filter(w => w.length > 1).slice(0, 2).map(w => w[0]).join('').toUpperCase();

export const IST_TODAY = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
export const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString('en-CA');
};
export const dayOf = (iso: string) => new Date(`${iso}T00:00:00`).getDay();
export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const clock = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  const hh = ((h + 11) % 12) + 1;
  return `${hh}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`;
};
export const sessionRange = (s: Session) => `${clock(s.start)} – ${clock(s.end)}`;

/** The next OPD session from the weekly schedule, e.g. "Today, 5 PM – 8 PM". */
export const nextOpd = (sessions: Session[]): string => {
  if (!sessions.length) return '';
  const today = IST_TODAY();
  const nowMin = (() => { const t = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false }); const [h, m] = t.split(':').map(Number); return h * 60 + m; })();
  for (let i = 0; i < 8; i++) {
    const date = addDays(today, i);
    const list = sessions.filter(s => s.day === dayOf(date)).sort((a, b) => a.start.localeCompare(b.start));
    const open = i === 0 ? list.filter(s => { const [h, m] = s.end.split(':').map(Number); return h * 60 + m > nowMin; }) : list;
    if (open.length) {
      const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : DAY_NAMES[dayOf(date)];
      return `${label}, ${sessionRange(open[0])}`;
    }
  }
  return '';
};
export const opdToday = (sessions: Session[]) => sessions.some(s => s.day === dayOf(IST_TODAY()));

/** Split a brochure treatment sentence into short items. */
export const treatmentItems = (text: string) =>
  text.replace(/\.$/, '').split(/,\s*(?:and\s+)?|\s+and\s+/).map(t => t.trim()).filter(Boolean)
    .map(t => t.charAt(0).toUpperCase() + t.slice(1));
