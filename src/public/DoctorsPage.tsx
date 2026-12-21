import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useHospital } from './HospitalContext';
import { useSchedules } from '../components/useSchedules';
import { cleanDept, knFor, treatmentsFor, PHONES } from '../content/brochure';
import { doctorSlug, initials, localPhoto, nextOpd, opdToday } from '../content/doctors';

/** Find a doctor: a photography-led directory of every specialist. */
export const DoctorsPage: React.FC = () => {
  const { doctors, departments, handleBookDoctorDirectly } = useHospital();
  const sessions = useSchedules();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const dept = params.get('dept') ?? 'all';
  const [today, setToday] = useState(false);

  useEffect(() => { document.title = 'Find a doctor | We Care Hospital, Doddaballapur'; }, []);

  const deptName = (id: string) => cleanDept(departments.find(d => d.id === id)?.name ?? '');
  const withDoctors = departments.filter(d => doctors.some(x => x.departmentId === d.id));
  const sessionsOf = (id: string) => sessions.filter(s => s.doctorId === id);

  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    return doctors
      .filter(d => dept === 'all' || d.departmentId === dept)
      .filter(d => !today || opdToday(sessionsOf(d.id)))
      .filter(d => !n || [d.name, d.qualification, d.designation, d.specialization, deptName(d.departmentId),
        knFor(deptName(d.departmentId)), treatmentsFor(deptName(d.departmentId))].join(' ').toLowerCase().includes(n))
      .sort((a, b) => Number(localPhoto(b.photoUrl)) - Number(localPhoto(a.photoUrl)));
  }, [doctors, dept, today, q, sessions, departments]);

  const setDept = (id: string) => {
    const next = new URLSearchParams(params);
    if (id === 'all') next.delete('dept'); else next.set('dept', id);
    setParams(next, { replace: true });
  };
  const filtered = dept !== 'all' || today || q.trim();
  const request = (id: string) => { handleBookDoctorDirectly(id); navigate('/appointment'); };

  return (
    <div className="ws">
      <nav className="ws-crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span>Find a doctor</nav>
      <div className="ws-wrap">
        <header className="ws-intro dr-intro">
          <div>
            <h1>Find the right doctor.</h1>
            <p>Explore our specialists, what they treat and their consultation timings.</p>
          </div>
          <label className="dr-search">
            <Search size={20} aria-hidden="true" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Doctor, department or treatment" aria-label="Search by doctor, department or treatment" />
            {q && <button type="button" onClick={() => setQ('')} aria-label="Clear search"><X size={18} /></button>}
          </label>
        </header>

        <div className="dr-filters" role="group" aria-label="Filter doctors">
          <div className="dr-tabs" role="tablist" aria-label="Department">
            <button type="button" role="tab" aria-selected={dept === 'all'} onClick={() => setDept('all')}>All specialities</button>
            {withDoctors.map(d => (
              <button key={d.id} type="button" role="tab" aria-selected={dept === d.id} onClick={() => setDept(d.id)}>{cleanDept(d.name)}</button>
            ))}
          </div>
          <div className="dr-filter-row">
            <label className="dr-check">
              <input type="checkbox" checked={today} onChange={e => setToday(e.target.checked)} disabled={!sessions.length} />
              <span>OPD today</span>
            </label>
            <span className="dr-count" aria-live="polite">{shown.length} {shown.length === 1 ? 'doctor' : 'doctors'}</span>
            {filtered && <button type="button" className="ws-link dr-clear" onClick={() => { setQ(''); setToday(false); setDept('all'); }}>Clear filters</button>}
          </div>
        </div>

        <ul className="dr-grid">
          {shown.map(d => {
            const next = nextOpd(sessionsOf(d.id));
            const slug = doctorSlug(d);
            return (
              <li key={d.id} className="dr-card">
                <Link to={`/doctors/${slug}`} className="dr-photo" aria-label={`View profile of ${d.name}`}>
                  {localPhoto(d.photoUrl) ? <img src={d.photoUrl} alt="" loading="lazy" /> : <span className="dr-initials" aria-hidden="true">{initials(d.name)}</span>}
                </Link>
                <div className="dr-body">
                  <p className="dr-dept">{deptName(d.departmentId)}</p>
                  <h2 className="ws-serif"><Link to={`/doctors/${slug}`}>{d.name}</Link></h2>
                  <p className="dr-role">{d.designation || `Consultant, ${deptName(d.departmentId)}`}</p>
                  <p className="dr-qual">{d.qualification}</p>
                  <p className="dr-next">{next ? <><span className="dot" aria-hidden="true" />Next OPD: <b>{next}</b></> : <>Call reception for timings</>}</p>
                  <div className="dr-actions">
                    <button type="button" className="ws-btn ws-btn-primary" onClick={() => request(d.id)}>Request appointment</button>
                    <Link to={`/doctors/${slug}`} className="ws-link">View profile</Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        {!shown.length && (
          <div className="dr-empty">
            <p>No doctor matches these filters.</p>
            <p>Clear the filters, or call reception on <a className="ws-link" href={`tel:${PHONES.appointments.tel}`}>{PHONES.appointments.label}</a> and we will help you choose.</p>
          </div>
        )}
      </div>
    </div>
  );
};
