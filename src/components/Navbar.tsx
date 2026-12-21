import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Phone, Menu, X, ChevronDown } from 'lucide-react';
import { HospitalInfo } from '../types';

interface NavbarProps {
  hospitalInfo: HospitalInfo;
  signedIn: boolean;
  onNavigateToAppointment?: () => void;
}

type Group = { label: string; items: Array<{ to: string; label: string; note?: string }> };

const GROUPS: Group[] = [
  {
    label: 'Patient care',
    items: [
      { to: '/rooms', label: 'Rooms & admission', note: 'Room types and daily charges' },
      { to: '/patient-guide', label: 'Patient guide', note: 'Admission, insurance, visiting' },
      { to: '/patient-guide#packages', label: 'Health checkup packages' },
      { to: '/track', label: 'Track my booking' },
    ],
  },
  {
    label: 'Services',
    items: [
      { to: '/patient-guide#home-care', label: 'Home care', note: 'Nursing, samples, physiotherapy' },
      { to: '/a-closer-look#laboratory', label: 'Laboratory' },
      { to: '/a-closer-look#ground', label: 'Vedh Pharma, 24×7' },
      { to: '/a-closer-look#theatre', label: 'Operating theatre & ICU' },
    ],
  },
  {
    label: 'About us',
    items: [
      { to: '/a-closer-look', label: 'Discover We Care', note: 'Photos from inside the hospital' },
      { to: '/contact#management', label: 'Hospital leadership' },
    ],
  },
];

/**
 * Site header. Transparent over the homepage photo until the page scrolls; a clean white bar
 * everywhere else. Menus open on click (and keyboard), and a drawer replaces them on phones.
 */
export const Navbar: React.FC<NavbarProps> = ({ hospitalInfo, signedIn, onNavigateToAppointment }) => {
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const { pathname, hash } = useLocation();
  const ref = useRef<HTMLElement>(null);
  /** Pages whose top is a dark photo of the hospital: the header sits on it, transparent. */
  const overlay = pathname === '/' || /^\/doctors\/[^/]+$/.test(pathname);
  const tel = hospitalInfo.emergencyPhone.replace(/[^\d+]/g, '');
  const telShort = hospitalInfo.emergencyPhone.replace(/^\+91\s*/, '');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { setDrawer(false); setMenu(null); }, [pathname, hash]);
  useEffect(() => {
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setMenu(null);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, []);
  useEffect(() => { document.body.style.overflow = drawer ? 'hidden' : ''; }, [drawer]);

  const book = (e: React.MouseEvent) => {
    if (onNavigateToAppointment) { e.preventDefault(); setDrawer(false); onNavigateToAppointment(); }
  };
  const groupActive = (g: Group) => g.items.some(i => i.to.split('#')[0] === pathname && pathname !== '/');
  const clear = overlay && !scrolled && !drawer;

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header ref={ref} className={`hd ${overlay ? 'hd-over' : ''} ${clear ? 'hd-clear' : ''}`}>
        <div className="hd-row">
          <Link to="/" className="hd-logo" aria-label="We Care Multi Speciality Hospital & ICU, home">
            <img src="/images/wecare-official-logo.png" alt="" />
            <span><b>We Care</b><small>Multi Speciality Hospital &amp; ICU</small></span>
          </Link>

          <nav className="hd-nav" aria-label="Main">
            <NavLink to="/doctors" className={({ isActive }) => (isActive ? 'on' : '')}>Find a doctor</NavLink>
            <NavLink to="/specialities" className={({ isActive }) => (isActive ? 'on' : '')}>Specialities</NavLink>
            {GROUPS.map(g => (
              <div key={g.label} className="hd-group">
                <button type="button" className={groupActive(g) ? 'on' : ''} aria-expanded={menu === g.label}
                  onClick={() => setMenu(m => (m === g.label ? null : g.label))}>
                  {g.label} <ChevronDown size={16} aria-hidden="true" />
                </button>
                {menu === g.label && (
                  <div className="hd-menu">
                    {g.items.map(i => (
                      <Link key={i.to} to={i.to}><b>{i.label}</b>{i.note && <small>{i.note}</small>}</Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <NavLink to="/contact" className={({ isActive }) => (isActive ? 'on' : '')}>Contact</NavLink>
          </nav>

          <a className="hd-er" href={`tel:${tel}`} aria-label={`Emergency, 24 hours: ${telShort}`}>
            <Phone size={17} aria-hidden="true" /><span><small>Emergency 24×7</small>{telShort}</span>
          </a>
          <Link to="/appointment" className="hd-book" onClick={book}>Book appointment</Link>
          <button type="button" className="hd-burger" aria-label={drawer ? 'Close menu' : 'Open menu'} aria-expanded={drawer} onClick={() => setDrawer(d => !d)}>
            {drawer ? <X /> : <Menu />}
          </button>
        </div>

        {drawer && (
          <div className="hd-drawer">
            <a className="hd-drawer-er" href={`tel:${tel}`}><Phone size={18} aria-hidden="true" /> Emergency 24×7 · {telShort}</a>
            <Link to="/doctors" className="hd-drawer-link">Find a doctor</Link>
            <Link to="/specialities" className="hd-drawer-link">Specialities</Link>
            {GROUPS.map(g => (
              <details key={g.label} className="hd-drawer-group">
                <summary>{g.label} <ChevronDown size={18} aria-hidden="true" /></summary>
                {g.items.map(i => <Link key={i.to} to={i.to}>{i.label}</Link>)}
              </details>
            ))}
            <Link to="/contact" className="hd-drawer-link">Contact</Link>
            <Link to={signedIn ? '/my' : '/login'} className="hd-drawer-link">{signedIn ? 'My appointments' : 'Patient login'}</Link>
            <Link to="/appointment" className="hd-drawer-book" onClick={book}>Request appointment</Link>
          </div>
        )}
      </header>
    </>
  );
};
