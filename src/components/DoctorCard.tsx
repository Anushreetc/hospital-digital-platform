import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Doctor } from '../types';
import { doctorSlug, initials, localPhoto } from '../content/doctors';

/**
 * One doctor as a profile card: a round portrait on a navy band, then name, department,
 * qualifications, next OPD and the two actions. Used on the homepage and on Find a doctor.
 */
export const DoctorCard: React.FC<{ doc: Doctor; dept: string; next: string }> = ({ doc, dept, next }) => {
  const slug = doctorSlug(doc);
  return (
    <li className="dc">
      <div className="dc-band" aria-hidden="true" />
      <Link to={`/doctors/${slug}`} className="dc-avatar" aria-label={`View profile of ${doc.name}`}>
        {localPhoto(doc.photoUrl) ? <img src={doc.photoUrl} alt="" loading="lazy" /> : <span>{initials(doc.name)}</span>}
      </Link>
      <div className="dc-body">
        <p className="dc-dept">{dept}</p>
        <h3><Link to={`/doctors/${slug}`}>{doc.name}</Link></h3>
        <p className="dc-role">{doc.designation || `Consultant, ${dept}`}</p>
        <p className="dc-qual">{doc.qualification}</p>
        <p className="dc-next">{next ? <><i aria-hidden="true" />Next OPD <b>{next}</b></> : 'Call reception for timings'}</p>
      </div>
      <div className="dc-actions">
        <Link to={`/doctors/${slug}#book`} className="dc-book">Book appointment</Link>
        <Link to={`/doctors/${slug}`} className="dc-more" aria-label={`Profile of ${doc.name}`}>Profile <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </li>
  );
};
