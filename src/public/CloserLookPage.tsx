import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ChevronLeft, ChevronRight, Phone } from 'lucide-react';
import { HOME_CARE, PHARMACY, PHONES, AMBULANCE_NOTE } from '../content/brochure';

type Photo = { src: string; caption: string };
type Part = {
  id: string;
  floor: string;
  band: [number, number]; // top and bottom of the floor on the building cut-out, in %
  title: string;
  facts: string[];
  photos: Photo[];
  video?: { src: string; poster: string; caption: string };
  body: React.ReactNode;
};

const PARTS: Part[] = [
  {
    id: 'laboratory',
    floor: 'Second floor',
    band: [11.5, 34.6],
    title: 'Laboratory',
    facts: ['In-house tests', 'Samples collected from home'],
    photos: [
      { src: '/images/hospital-gallery-blood-test.jpg', caption: 'Blood testing in the hospital laboratory' },
      { src: '/images/hospital-gallery-1.jpg', caption: 'The laboratory bench and analysers' },
    ],
    body: (
      <>
        <p className="cl-lead">Everyday screening and laboratory investigations, done in the hospital with help from our team.</p>
        <dl className="cl-tests">
          <div><dt>Routine screening</dt><dd>Blood pressure, oxygen saturation, pulse, temperature, weight and blood sugar.</dd></div>
          <div><dt>Organ health and metabolic tests</dt><dd>Kidney and liver function, lipid profile and electrolytes.</dd></div>
          <div><dt>Blood and hormone tests</dt><dd>Blood counts, iron profile, thyroid profile, vitamin B12, vitamin D and testosterone.</dd></div>
          <div><dt>More diagnostic support</dt><dd>ESR, hs-CRP, calcium, ECG, and the hospital pharmacy.</dd></div>
        </dl>
        <p className="cl-sub">Collected from your home: {HOME_CARE.lab.join(', ').toLowerCase()}.</p>
        <p className="cl-links">
          <Link to="/patient-guide#packages">Health check packages</Link>
          <a href={`tel:${PHONES.appointments.tel}`}>Ask about a test: {PHONES.appointments.label}</a>
        </p>
      </>
    ),
  },
  {
    id: 'theatre',
    floor: 'First floor',
    band: [40.5, 65.4],
    title: 'Operating theatre and procedure room',
    facts: ['3,000 surgeries', '30,000+ admissions'],
    photos: [
      { src: '/images/hospital-gallery-2.jpg', caption: 'The operating theatre' },
      { src: '/images/hospital-gallery-0.jpg', caption: 'The procedure room' },
    ],
    video: { src: '/media/hospital-team.mp4', poster: '/images/surgical-team.jpg', caption: 'Our surgical team at work (contains clinical footage)' },
    body: (
      <>
        <p className="cl-lead">Planned and emergency surgery, with intensive care for recovery.</p>
        <dl className="cl-tests">
          <div><dt>Surgery</dt><dd>General and keyhole (laparoscopic) surgery, orthopaedic, ENT, urology and neurosurgery.</dd></div>
          <div><dt>Adult intensive care</dt><dd>Post-operative care, ventilation, non-invasive ventilation and trauma care.</dd></div>
          <div><dt>Staying with us</dt><dd>General ward, semi-private and private rooms, with 24×7 nursing.</dd></div>
        </dl>
        <p className="cl-links"><Link to="/patient-guide">Rooms and tariffs</Link></p>
      </>
    ),
  },
  {
    id: 'ground',
    floor: 'Ground floor',
    band: [73, 92],
    title: 'Emergency, reception and Vedh Pharma',
    facts: ['Open 24×7', AMBULANCE_NOTE],
    photos: [
      { src: '/images/hero-care-team.jpg', caption: 'Our ICU and emergency team' },
      { src: '/images/hospital-reception.jpg', caption: 'Reception' },
      { src: '/images/vedh-pharma.webp', caption: 'Vedh Pharma, at the hospital entrance' },
    ],
    body: (
      <>
        <p className="cl-lead">Walk in at any hour. Reception and emergency are at the front of the building, with the pharmacy beside them.</p>
        <dl className="cl-tests">
          <div><dt>Emergency, 24×7</dt><dd>Medical and surgical emergencies for adults and children, cardiac emergencies and trauma. Call {PHONES.emergency.label} or {PHONES.emergency2.label}.</dd></div>
          <div><dt>{PHARMACY.name}</dt><dd>{PHARMACY.points.join('. ')}.</dd></div>
        </dl>
        <p className="cl-links">
          <a href={`tel:${PHONES.emergency.tel}`} className="er"><Phone size={16} aria-hidden="true" /> Emergency {PHONES.emergency.label}</a>
          <Link to="/contact">How to reach us</Link>
        </p>
      </>
    ),
  },
];

/** "A closer look at your hospital": the real photos, floor by floor. The homepage building floors open this page. */
export const CloserLookPage: React.FC = () => {
  const [view, setView] = useState<{ part: number; photo: number } | null>(null);
  useEffect(() => { document.title = 'A closer look at your hospital | We Care Hospital'; }, []);

  useEffect(() => {
    if (!view) return;
    const len = PARTS[view.part].photos.length;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setView(null);
      if (e.key === 'ArrowRight') setView(v => v && { ...v, photo: (v.photo + 1) % len });
      if (e.key === 'ArrowLeft') setView(v => v && { ...v, photo: (v.photo + len - 1) % len });
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [view]);

  const shown = view ? PARTS[view.part].photos[view.photo] : null;

  return (
    <div className="cl">
      <header className="cl-band">
        <div className="cl-wrap">
          <h1>A closer look at your hospital</h1>
          <p>Real photographs from inside We Care, floor by floor.</p>
          <nav className="cl-floors" aria-label="Floors">
            {PARTS.map(p => <a key={p.id} href={`#${p.id}`}><small>{p.floor}</small>{p.title.split(' and ')[0].split(',')[0]}</a>)}
          </nav>
        </div>
      </header>

      {PARTS.map((p, pi) => (
        <section key={p.id} id={p.id} className="cl-part" aria-labelledby={`${p.id}-t`}>
          <button type="button" className="cl-hero" onClick={() => setView({ part: pi, photo: 0 })} aria-label={`View photos: ${p.title}`}>
            <img src={p.photos[0].src} alt={p.photos[0].caption} loading={pi ? 'lazy' : 'eager'} />
            <span className="cl-hero-text">
              <small>{p.floor}</small>
              <b id={`${p.id}-t`}>{p.title}</b>
              <span>{p.facts.join(' · ')}</span>
            </span>
          </button>

          <div className="cl-wrap cl-grid">
            <figure className="cl-locator" aria-label={`${p.floor} of the building`}>
              <div className="cl-building">
                <img src="/images/living/building.webp" alt="" />
                <i style={{ top: `${p.band[0]}%`, height: `${p.band[1] - p.band[0]}%` }} />
              </div>
              <figcaption>You are here: <b>{p.floor.toLowerCase()}</b></figcaption>
            </figure>

            <div className="cl-body">{p.body}</div>

            <div className="cl-thumbs">
              {p.photos.map((ph, i) => (
                <button key={ph.src} type="button" onClick={() => setView({ part: pi, photo: i })} aria-label={`View photo: ${ph.caption}`}>
                  <img src={ph.src} alt="" loading="lazy" />
                  <span>{ph.caption}</span>
                </button>
              ))}
              {p.video && (
                <figure className="cl-video">
                  <video controls muted playsInline preload="none" poster={p.video.poster} src={p.video.src} />
                  <figcaption>{p.video.caption}</figcaption>
                </figure>
              )}
            </div>
          </div>
        </section>
      ))}

      {view && shown && (
        <div className="cl-viewer" role="dialog" aria-modal="true" aria-label={shown.caption} onClick={() => setView(null)}>
          <button type="button" className="cl-close" onClick={() => setView(null)} aria-label="Close photo"><X /></button>
          {PARTS[view.part].photos.length > 1 && (
            <>
              <button type="button" className="cl-prev" aria-label="Previous photo"
                onClick={e => { e.stopPropagation(); setView(v => v && { ...v, photo: (v.photo + PARTS[v.part].photos.length - 1) % PARTS[v.part].photos.length }); }}><ChevronLeft /></button>
              <button type="button" className="cl-next" aria-label="Next photo"
                onClick={e => { e.stopPropagation(); setView(v => v && { ...v, photo: (v.photo + 1) % PARTS[v.part].photos.length }); }}><ChevronRight /></button>
            </>
          )}
          <figure onClick={e => e.stopPropagation()}>
            <img src={shown.src} alt={shown.caption} />
            <figcaption>{shown.caption} · {view.photo + 1} of {PARTS[view.part].photos.length}</figcaption>
          </figure>
        </div>
      )}
    </div>
  );
};
