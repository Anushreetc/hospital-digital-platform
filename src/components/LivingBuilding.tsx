import React, { useEffect, useState } from 'react';

export type TimeOfDay = 'day' | 'evening' | 'night';

export const BUILDING = '/images/living/building.webp';
const MASK = '/images/living';

/** Time of day in Doddaballapur (Asia/Kolkata). `?time=day|evening|night` overrides it for checking. */
const currentTimeOfDay = (): TimeOfDay => {
  const forced = new URLSearchParams(window.location.search).get('time');
  if (forced === 'day' || forced === 'evening' || forced === 'night') return forced;
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const t = Number(parts.find(p => p.type === 'hour')?.value ?? 12) + Number(parts.find(p => p.type === 'minute')?.value ?? 0) / 60;
  if (t >= 6 && t < 17.5) return 'day';
  if (t >= 17.5 && t < 19) return 'evening';
  return 'night';
};

export const useTimeOfDay = (): TimeOfDay => {
  const [time, setTime] = useState<TimeOfDay>(currentTimeOfDay);
  useEffect(() => {
    const id = window.setInterval(() => setTime(currentTimeOfDay()), 5 * 60 * 1000);
    return () => window.clearInterval(id);
  }, []);
  return time;
};

const mask = (file: string): React.CSSProperties => ({ WebkitMaskImage: `url(${MASK}/${file})`, maskImage: `url(${MASK}/${file})` });

/** The real building, cut out at the pavement. In the evening and at night it dims and both signboards light up. */
export const LivingBuilding: React.FC<{ time: TimeOfDay; children?: React.ReactNode }> = ({ time, children }) => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 80);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div className={`living t-${time} ${ready ? 'is-ready' : ''}`}>
      <img className="living-base" src={BUILDING} alt="We Care Hospital building on D'Cross Main Road, Doddaballapur" />
      <div className="living-dusk" style={mask('building-mask.png')} aria-hidden="true" />
      <img className="living-halo" src={BUILDING} alt="" aria-hidden="true" style={mask('signs.png')} />
      <img className="living-sign" src={BUILDING} alt="" aria-hidden="true" style={mask('signs.png')} />
      {children}
    </div>
  );
};
