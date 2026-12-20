import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useHospital } from './HospitalContext';
import { DirectoryBoard } from '../components/DirectoryBoard';
import { PHONES } from '../content/brochure';

/** Find a doctor: the lobby directory board, full page. */
export const DoctorsPage: React.FC = () => {
  const { doctors, departments } = useHospital();
  const [params] = useSearchParams();
  useEffect(() => { document.title = 'Find a doctor | We Care Hospital'; }, []);

  return (
    <div className="pg">
      <header className="pg-band">
        <div className="pg-wrap">
          <h1>Find your doctor</h1>
          <p>{doctors.length || 'Our'} specialists across {departments.filter(d => doctors.some(x => x.departmentId === d.id)).length || 'all'} departments. Choose a department to meet its doctor, see the OPD days and book a free time.</p>
        </div>
      </header>
      <div className="pg-wrap pg-body">
        <DirectoryBoard departments={departments} doctors={doctors} initialDeptId={params.get('dept')} />
        <p className="pg-note">Need help choosing? Call reception on <a href={`tel:${PHONES.appointments.tel}`}>{PHONES.appointments.label}</a>, or use Call Reception at the bottom of the screen.</p>
      </div>
    </div>
  );
};
