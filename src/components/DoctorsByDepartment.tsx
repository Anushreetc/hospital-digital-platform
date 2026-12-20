import React, { useMemo, useState } from 'react';
import { Department, Doctor } from '../types';

/** What each department treats, in plain words (from the hospital brochure). Matched by keyword. */
const TREATS: Array<[RegExp, string]> = [
  [/neuro/i, 'Brain and spine conditions, neurosurgery'],
  [/ortho/i, 'Fractures and injuries, joint replacement, keyhole joint surgery, sports injuries, spine problems'],
  [/gyn|obst/i, 'Normal and high-risk pregnancy, infertility, women\'s health, family planning'],
  [/paed|pediat/i, 'Fever and infections in children, newborn care, vaccinations'],
  [/medicine/i, 'Fever and infections, diabetes, blood pressure, thyroid problems'],
  [/\bENT\b|ear, nose/i, 'Ear, nose and throat problems, sinus surgery, tonsils, snoring'],
  [/uro/i, 'Kidney stones, urine infections, prostate problems'],
  [/nephro/i, 'Kidney disease and dialysis guidance'],
  [/pulmo/i, 'Asthma, COPD, cough and breathing problems, sleep study'],
  [/derma/i, 'Skin, hair and nail problems'],
  [/dent|maxill/i, 'Dental care, facial injuries, mouth and jaw surgery'],
  [/critical|icu/i, 'Intensive care and ventilator support'],
  [/surg/i, 'Keyhole (laparoscopic) surgery, hernia, gall bladder, endoscopy'],
];
const treatsFor = (name: string) => { const n = name.replace(/^Department of /, ''); return TREATS.find(([re]) => re.test(n))?.[1] ?? ''; };
const clean = (name: string) => name.replace(/^Department of /, '');
const localPhoto = (url?: string) => Boolean(url && url.startsWith('/images/'));

const initials = (name: string) => name.replace(/^Dr\.?\s*/i, '').split(/\s+/).filter(w => w.length > 1).slice(0, 2).map(w => w[0]).join('').toUpperCase();

/** A staff directory: department filters on top, every doctor on an identical card below. */
export const DoctorsByDepartment: React.FC<{ departments: Department[]; doctors: Doctor[]; onBook: (doctorId: string) => void }> = ({ departments, doctors, onBook }) => {
  const depts = useMemo(() => departments.filter(d => doctors.some(doc => doc.departmentId === d.id)), [departments, doctors]);
  const [pick, setPick] = useState<string>('all');
  // Doctors with a photo first, so the grid opens with faces.
  const sorted = useMemo(() => [...doctors].sort((a, b) => Number(localPhoto(b.photoUrl)) - Number(localPhoto(a.photoUrl))), [doctors]);
  const shown = pick === 'all' ? sorted : sorted.filter(d => d.departmentId === pick);
  const deptName = (id: string) => clean(departments.find(d => d.id === id)?.name ?? '');
  const current = depts.find(d => d.id === pick);

  if (!doctors.length) return null;

  return (
    <div className="dd">
      <div className="dd-chips" role="group" aria-label="Filter by department">
        <button type="button" aria-pressed={pick === 'all'} onClick={() => setPick('all')}>All doctors <span>{doctors.length}</span></button>
        {depts.map(d => (
          <button key={d.id} type="button" aria-pressed={pick === d.id} onClick={() => setPick(d.id)}>
            {clean(d.name)} <span>{doctors.filter(doc => doc.departmentId === d.id).length}</span>
          </button>
        ))}
      </div>
      <p className="dd-treats" aria-live="polite">
        {current ? <><b>{clean(current.name)}</b>{treatsFor(current.name) && <> treats {treatsFor(current.name).toLowerCase()}.</>}</> : <>{doctors.length} specialists across {depts.length} departments, seeing patients at the hospital.</>}
      </p>
      <ul className="dd-grid">
        {shown.map(doc => (
          <li key={doc.id} className="dd-card">
            <div className="dd-photo">
              {localPhoto(doc.photoUrl) ? <img src={doc.photoUrl} alt="" loading="lazy" /> : <span aria-hidden="true">{initials(doc.name)}</span>}
            </div>
            <div className="dd-body">
              <h3>{doc.name}</h3>
              <p className="dd-dept">{deptName(doc.departmentId)}</p>
              <p className="dd-qual">{doc.qualification}</p>
              <button type="button" className="dd-book" onClick={() => onBook(doc.id)} aria-label={`Book appointment with ${doc.name}`}>Book appointment</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
