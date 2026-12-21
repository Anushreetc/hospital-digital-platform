import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useHospital } from './HospitalContext';
import { useSchedules } from '../components/useSchedules';
import { cleanDept, knFor, treatmentsFor, PHONES } from '../content/brochure';
import { localPhoto, nextOpd, opdToday } from '../content/doctors';
import { DoctorCard } from '../components/DoctorCard';

/** Find a doctor: a photography-led directory of every specialist. */
export const DoctorsPage: React.FC = () => {
  const { doctors, departments } = useHospital();
  const sessions = useSchedules();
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

  return (
    <div className="pg">
      <header className="pg-hero">
        <div className="pg-wrap">
          <nav className="pg-crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span>Find a doctor</nav>
          <div className="pg-hero-row">
            <div>
              <h1>Find the right doctor</h1>
              <p>{doctors.length} specialists. See what they treat, their OPD days, and book a free time.</p>
            </div>
            <label className="pg-search">
              <Search size={20} aria-hidden="true" />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Doctor, department or treatment" aria-label="Search by doctor, department or treatment" />
              {q && <button type="button" onClick={() => setQ('')} aria-label="Clear search"><X size={18} /></button>}
            </label>
          </div>
        </div>
      </header>

      <div className="pg-wrap pg-body">
        <div className="pg-filters">
          <div className="hm-depts" role="tablist" aria-label="Department">
            <button type="button" role="tab" aria-selected={dept === 'all'} onClick={() => setDept('all')}>All specialities</button>
            {withDoctors.map(d => (
              <button key={d.id} type="button" role="tab" aria-selected={dept === d.id} onClick={() => setDept(d.id)}>{cleanDept(d.name)}</button>
            ))}
          </div>
          <div className="pg-filter-row">
            <label className="pg-check">
              <input type="checkbox" checked={today} onChange={e => setToday(e.target.checked)} disabled={!sessions.length} />
              <span>In OPD today</span>
            </label>
            <span aria-live="polite">{shown.length} {shown.length === 1 ? 'doctor' : 'doctors'}</span>
            {filtered && <button type="button" className="pg-clear" onClick={() => { setQ(''); setToday(false); setDept('all'); }}>Clear filters</button>}
          </div>
        </div>

        <ul className="dc-grid">
          {shown.map(d => <DoctorCard key={d.id} doc={d} dept={deptName(d.departmentId)} next={nextOpd(sessionsOf(d.id))} days={sessionsOf(d.id).map(s => s.day)} />)}
        </ul>
        {!shown.length && (
          <div className="pg-empty">
            <p><b>No doctor matches these filters.</b></p>
            <p>Clear the filters, or call reception on <a href={`tel:${PHONES.appointments.tel}`}>{PHONES.appointments.label}</a> and we will help you choose.</p>
          </div>
        )}
      </div>
    </div>
  );
};
