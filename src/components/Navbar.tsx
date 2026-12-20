import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Phone, Menu, X, ChevronDown } from 'lucide-react';
import { HospitalInfo } from '../types';

interface NavbarProps {
  hospitalInfo: HospitalInfo;
  signedIn: boolean;
  onNavigateToAppointment?: () => void;
}

const LINKS = [
  { to: '/specialities', label: 'Specialities' },
  { to: '/doctors', label: 'Find a doctor' },
  { to: '/patient-guide', label: 'Rooms & tariffs' },
  { to: '/contact', label: 'Location & contact' },
];

/**
 * One-row site header. On the homepage it sits transparent over the hospital scene
 * and turns solid once the page scrolls; on every other page it is solid from the start.
 */
export const Navbar: React.FC<NavbarProps> = ({ hospitalInfo, signedIn, onNavigateToAppointment }) => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const overlay = pathname === '/';
  const tel = hospitalInfo.emergencyPhone.replace(/[^\d+]/g, '');
  const telShort = hospitalInfo.emergencyPhone.replace(/^\+91\s*/, '');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const handleBookClick = (e: React.MouseEvent) => {
    if (onNavigateToAppointment) {
      e.preventDefault();
      setOpen(false);
      onNavigateToAppointment();
    }
  };

  const solid = !overlay || scrolled || open;

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className={`site-header ${overlay ? 'is-overlay' : ''} ${solid ? 'is-solid' : ''}`}>
        <div className="site-header-row">
          <Link to="/" className="site-logo" aria-label="We Care Hospital home">
            <img src="/images/wecare-official-logo.png" alt="" />
            <span>
              <b>We Care</b>
              <small>Multi Speciality Hospital & ICU</small>
            </span>
          </Link>

          <nav aria-label="Main navigation" className={`site-nav ${open ? 'is-open' : ''}`}>
            {LINKS.map(({ to, label }) => (
              <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'is-active' : '')}>
                {label}
              </NavLink>
            ))}
            <details className="site-more">
              <summary>More <ChevronDown size={16} aria-hidden="true" /></summary>
              <div>
                <Link to="/track">Track my booking</Link>
                <Link to="/patient-guide#packages">Health check packages</Link>
                <Link to={signedIn ? '/my' : '/login'}>{signedIn ? 'My appointments' : 'Patient login'}</Link>
              </div>
            </details>
            <a className="site-nav-emergency" href={`tel:${tel}`}>
              <Phone size={16} aria-hidden="true" /> Emergency 24×7: {telShort}
            </a>
          </nav>

          <a className="site-emergency" href={`tel:${tel}`}>
            <small>Emergency 24×7</small>
            {telShort}
          </a>
          <Link to="/appointment" className="site-book" onClick={handleBookClick}>
            Book appointment
          </Link>
          <button
            className="site-menu"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </>
  );
};
