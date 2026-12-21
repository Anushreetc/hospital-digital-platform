import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Activity } from 'lucide-react';
import { Doctor } from '../types';
import { doctorSlug, initials, localPhoto, deptTone } from '../content/doctors';

const WEEK = [1, 2, 3, 4, 5, 6, 0];
const LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const NAME = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * A doctor as a hospital ID badge: brand header with a lanyard slot, the round portrait,
 * the department in its own colour, the OPD days, the next OPD and the two actions.
 * Used on the homepage and on Find a doctor.
 */
export const DoctorCard: React.FC<{ doc: Doctor; dept: string; next: string; days?: number[] }> = ({ doc, dept, next, days = [] }) => {
  const slug = doctorSlug(doc);
  const tone = deptTone(dept);
  const opd = new Set(days);
  return (
    <li className="dc">
      <div className="dc-head">
        <span className="dc-slot" aria-hidden="true" />
        <span className="dc-brand"><img src="/images/wecare-official-logo.png" alt="" />We Care Hospital</span>
        <span className="dc-tag">Doctor</span>
        <Activity className="dc-mark" size={56} aria-hidden="true" />
      </div>
      <div className="dc-stripe" aria-hidden="true" />
      <Link to={`/doctors/${slug}`} className="dc-avatar" aria-label={`View profile of ${doc.name}`} style={{ '--ring': tone.fg } as React.CSSProperties}>
        {localPhoto(doc.photoUrl) ? <img src={doc.photoUrl} alt="" loading="lazy" /> : <span style={{ background: tone.bg, color: tone.fg }}>{initials(doc.name)}</span>}
      </Link>
      <div className="dc-body">
        <p className="dc-dept" style={{ background: tone.bg, color: tone.fg }}>{dept}</p>
        <h3><Link to={`/doctors/${slug}`}>{doc.name}</Link></h3>
        <p className="dc-role">{doc.designation || `Consultant, ${dept}`}</p>
        <p className="dc-qual">{doc.qualification}</p>
        {opd.size > 0 && (
          <div className="dc-opd">
            <span>OPD days</span>
            <ol aria-label={`OPD on ${WEEK.filter(d => opd.has(d)).map(d => NAME[d]).join(', ')}`}>
              {WEEK.map(d => <li key={d} className={opd.has(d) ? 'on' : ''} aria-hidden="true">{LETTER[d]}</li>)}
            </ol>
          </div>
        )}
        <p className="dc-next">{next ? <><i aria-hidden="true" />Next OPD · <b>{next}</b></> : 'Call reception for timings'}</p>
      </div>
      <div className="dc-actions">
        <Link to={`/doctors/${slug}#book`} className="dc-book">Book appointment</Link>
        <Link to={`/doctors/${slug}`} className="dc-more" aria-label={`Profile of ${doc.name}`}>Profile <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <p className="dc-foot">D'Cross Main Road, Doddaballapur</p>
    </li>
  );
};
