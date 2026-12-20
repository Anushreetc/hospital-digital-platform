import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useHospital } from './HospitalContext';
import { cleanDept, knFor, treatmentsFor, MORE_SERVICES, CENTRES, MISSION, VISION, PHONES } from '../content/brochure';

const slug = (name: string) => cleanDept(name).toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const localPhoto = (url?: string) => Boolean(url && url.startsWith('/images/'));
const initials = (name: string) => name.replace(/^Dr\.?\s*/i, '').split(/\s+/).filter(w => w.length > 1).slice(0, 2).map(w => w[0]).join('').toUpperCase();

/** Services with real photos open "A closer look"; the rest are listed. */
const PHOTO_SERVICES = [
  { title: 'Laboratory', text: 'In-house tests, with samples collected from home.', img: '/images/hospital-gallery-blood-test.jpg', to: '/a-closer-look#laboratory' },
  { title: 'Operating theatre and ICU', text: 'Planned and emergency surgery, intensive care and ventilation.', img: '/images/hospital-gallery-2.jpg', to: '/a-closer-look#theatre' },
  { title: 'Emergency and Vedh Pharma', text: 'Open 24×7 at the front of the hospital.', img: '/images/hero-care-team.jpg', to: '/a-closer-look#ground' },
];
const LISTED = MORE_SERVICES.filter(m => !/^(Laboratory|Adult intensive|Accident)/.test(m.name));

/** Specialities: a register of departments, each with its full treatment list and its doctors' nameplates. */
export const SpecialitiesPage: React.FC = () => {
  const { departments, doctors } = useHospital();
  useEffect(() => { document.title = 'Specialities | We Care Hospital'; }, []);
  const sorted = [...departments].sort((a, b) =>
    Number(doctors.some(d => d.departmentId === b.id)) - Number(doctors.some(d => d.departmentId === a.id)));

  return (
    <div className="pg sp">
      <header className="pg-band">
        <div className="pg-wrap">
          <h1>Specialities and departments</h1>
          <p>{departments.length} departments under one roof in Doddaballapur, with emergency and intensive care around the clock.</p>
          <ul className="sp-centres" aria-label="Centres of excellence">
            {CENTRES.map(c => <li key={c}>{c}</li>)}
          </ul>
        </div>
      </header>

      <div className="pg-wrap sp-layout">
        <nav className="sp-index" aria-label="Departments">
          <p>Departments</p>
          <ul>
            {sorted.map(d => <li key={d.id}><a href={`#${slug(d.name)}`}>{cleanDept(d.name)}</a></li>)}
            <li className="sp-index-more"><a href="#also">Also at the hospital</a></li>
          </ul>
        </nav>

        <div className="sp-register">
          {sorted.map(d => {
            const docs = doctors.filter(x => x.departmentId === d.id);
            return (
              <section key={d.id} id={slug(d.name)} className="sp-row" aria-labelledby={`${slug(d.name)}-t`}>
                <div className="sp-name">
                  <h2 id={`${slug(d.name)}-t`}>{cleanDept(d.name)}</h2>
                  {knFor(d.name) && <p lang="kn">{knFor(d.name)}</p>}
                </div>
                <div className="sp-text">
                  <p>{treatmentsFor(d.name) || d.description}</p>
                  {treatmentsFor(d.name) && d.description && <p className="sp-desc">{d.description}</p>}
                </div>
                <div className="sp-docs">
                  {docs.length ? docs.map(doc => (
                    <Link key={doc.id} to={`/doctors?dept=${encodeURIComponent(d.id)}`} className="sp-plate">
                      <span className="sp-plate-photo">{localPhoto(doc.photoUrl) ? <img src={doc.photoUrl} alt="" loading="lazy" /> : initials(doc.name)}</span>
                      <span><b>{doc.name}</b><small>{doc.qualification}</small><em>OPD days and booking</em></span>
                    </Link>
                  )) : (
                    <p className="sp-nodoc">Call reception on <a href={`tel:${PHONES.appointments.tel}`}>{PHONES.appointments.label}</a> to see a specialist.</p>
                  )}
                </div>
              </section>
            );
          })}

          <section id="also" className="sp-also" aria-labelledby="also-t">
            <h2 id="also-t">Also at the hospital</h2>
            <div className="sp-photos">
              {PHOTO_SERVICES.map(p => (
                <Link key={p.title} to={p.to} className="sp-photo">
                  <img src={p.img} alt="" loading="lazy" />
                  <span><b>{p.title}</b><small>{p.text}</small><em>See photos</em></span>
                </Link>
              ))}
            </div>
            <dl className="sp-list">
              {LISTED.map(m => <div key={m.name} id={m.name.toLowerCase().split(/[^a-z]+/)[0]}><dt>{m.name}</dt><dd>{m.text}</dd></div>)}
            </dl>
          </section>

          <section className="sp-mv" aria-label="Our mission and vision">
            <div><h2>Our mission</h2><ul>{MISSION.map(m => <li key={m}>{m}</li>)}</ul></div>
            <div><h2>Our vision</h2><ul>{VISION.map(v => <li key={v}>{v}</li>)}</ul></div>
          </section>
        </div>
      </div>
    </div>
  );
};
