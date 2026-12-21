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

/** A soft colour per department for the doctor ID badge (background, text). Text is the darkest shade of the same hue. */
const TONES: Array<[RegExp, string, string]> = [
  [/ortho/i, '#DCEBFA', '#0C447C'],
  [/gyn|obst/i, '#FBE3EA', '#72243E'],
  [/pulmo|chest|resp/i, '#DDF3EE', '#085041'],
  [/pediat|paediat|child/i, '#FFF1D6', '#633806'],
  [/nephro|kidney/i, '#EAE6FB', '#3C3489'],
  [/ent|ear/i, '#E6F3DF', '#27500A'],
  [/neuro/i, '#F1E6F8', '#5B2C7A'],
  [/surg/i, '#FBE9E1', '#712B13'],
  [/derma|skin/i, '#FCE8EE', '#7A2440'],
  [/uro/i, '#E2F0F7', '#0E4050'],
  [/dent/i, '#EEF6E2', '#314A15'],
  [/medicine|physician|critical|icu/i, '#E8F6F9', '#135468'],
];
export const deptTone = (dept: string) => {
  const t = TONES.find(([re]) => re.test(dept));
  return t ? { bg: t[1], fg: t[2] } : { bg: '#E8F6F9', fg: '#135468' };
};
