import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { TimeOfDay } from './LivingBuilding';

/**
 * Full-width hero: the hospital's own street at the real time of day in Doddaballapur.
 * The photograph is alive (leaves rustle, clouds drift, stars twinkle) and, floor by floor,
 * the glass clears so you can see the real rooms inside. Point at (or tap) a floor to look in.
 */

const IMG = (t: TimeOfDay, inside = false, sm = false) => `/images/scene/${t}${inside ? '-in' : ''}${sm ? '-sm' : ''}.webp`;
const SCENE_W = 2400;
const SCENE_H = 1350;
const POS_X = 0.66;
const POS_Y = 0.5;

type Pt = [number, number];
type Box = [number, number, number, number];
interface Floor { key: string; title: string; fact: string; poly: Pt[] }

/** Glass of each floor, in % of the scene image. */
const FLOORS: Floor[] = [
  { key: 'lab', title: 'Laboratory', fact: 'Tests in our own lab · samples collected from home', poly: [[49, 12.3], [88.3, 14.5], [88.3, 37.5], [49, 37.5]] },
  { key: 'ot', title: 'Operating theatre & wards', fact: '3,000 surgeries done here · 30,000+ admissions', poly: [[48.3, 38.3], [89.5, 39.3], [89.5, 61.5], [48.3, 61]] },
  { key: 'gf', title: 'Emergency, reception & Vedh Pharma', fact: 'Open 24×7 · free ambulance within 5 km', poly: [[52.5, 65.8], [79.5, 65.8], [79.5, 84], [52.5, 84]] },
];

/** Trees that rustle, and the open sky where clouds drift / stars twinkle, in % of the scene. */
const TREES: Box[] = [[0, 32, 19.5, 80], [22.5, 51, 41.5, 77], [92.5, 0, 100, 63]];
const SKY: Box = [0, 0, 44, 34];

const PLAIN_MS = 2600;
const FLOOR_MS = 3600;

/** Phones show the photo in its own short box, framed on the building (see home.css, max-width 640px). */
const PHONE_MAX = 640;
const PHONE_POS_X = 0.9;
const drawn = (w: number, h: number) => {
  const s = Math.max(w / SCENE_W, h / SCENE_H);
  const dw = SCENE_W * s, dh = SCENE_H * s;
  const posX = w <= PHONE_MAX ? PHONE_POS_X : POS_X;
  return { dw, dh, ox: (w - dw) * posX, oy: (h - dh) * POS_Y };
};

export const HospitalScene: React.FC<{ time: TimeOfDay; children: React.ReactNode }> = ({ time, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 1440, h: 800 });
  /** -1 = plain building, otherwise the index of the floor being shown. */
  const [floor, setFloor] = useState(-1);
  const [auto, setAuto] = useState(true);
  const [held, setHeld] = useState(false);
  const reduce = useRef(typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || held || reduce.current) return;
    const id = window.setTimeout(() => setFloor(f => (f + 1 >= FLOORS.length ? -1 : f + 1)), floor === -1 ? PLAIN_MS : FLOOR_MS);
    return () => window.clearTimeout(id);
  }, [floor, auto, held]);

  // Stars at night: a fixed scatter over the open sky.
  const stars = useMemo(() => Array.from({ length: 46 }, (_, k) => {
    const r = (n: number) => { const v = Math.sin(k * 99.13 + n * 17.7) * 43758.5453; return v - Math.floor(v); };
    return { x: r(1) * 44, y: r(2) * 30, s: r(3) < 0.2 ? 2.4 : 1.4, d: r(4) * 6 };
  }), []);

  const { dw, dh, ox, oy } = drawn(size.w, size.h);
  const px = (x: number, y: number) => ({ x: ox + (x / 100) * dw, y: oy + (y / 100) * dh });
  const clip = (poly: Pt[]) => `polygon(${poly.map(([x, y]) => { const p = px(x, y); return `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`; }).join(',')})`;
  const box = (b: Box): React.CSSProperties => {
    const a = px(b[0], b[1]), c = px(b[2], b[3]);
    return { left: a.x, top: a.y, width: c.x - a.x, height: c.y - a.y };
  };
  /** The full scene image placed so that it lines up with the scene underneath, inside a box at b. */
  const inner = (b: Box): React.CSSProperties => {
    const a = px(b[0], b[1]);
    return { width: dw, height: dh, left: ox - a.x, top: oy - a.y };
  };
  const take = (n: number) => { setAuto(false); setFloor(n); };

  const f = floor >= 0 ? FLOORS[floor] : null;
  // The label sits inside the floor's own glass, at its lower-left corner, so it always belongs to that floor.
  const phone = size.w <= PHONE_MAX;
  const labelRef = useRef<HTMLDivElement>(null);
  const [labelBox, setLabelBox] = useState<{ right: number; mid: number } | null>(null);
  useLayoutEffect(() => {
    const el = labelRef.current, host = ref.current;
    if (!el || !host) { setLabelBox(null); return; }
    const a = el.getBoundingClientRect(), b = host.getBoundingClientRect();
    setLabelBox({ right: a.right - b.left, mid: a.top - b.top + a.height / 2 });
  }, [floor, size.w, size.h]);
  let label: React.CSSProperties | null = null;
  if (phone) {
    // Phones: one caption just under the photo, so it never covers the building.
    label = { left: 16, right: 16, top: size.h + 12, transform: 'none', maxWidth: 'none', width: 'auto' };
  } else if (f) {
    // Desktop: the caption stands in the open space at the lower left, clear of the rooms,
    // and a thin line points to the floor it describes.
    label = { left: Math.max(28, (size.w - 1240) / 2), bottom: 84, top: 'auto', transform: 'none', width: 280, maxWidth: 280 };
  }
  // Where the pointer line ends: the middle of the floor's left edge.
  let lead: { x1: number; y1: number; x2: number; y2: number } | null = null;
  if (f && !phone && labelBox) {
    const xs = f.poly.map(p => p[0]), ys = f.poly.map(p => p[1]);
    const end = px(Math.min(...xs) + 1.5, (Math.min(...ys) + Math.max(...ys)) / 2);
    lead = { x1: labelBox.right, y1: labelBox.mid, x2: end.x, y2: end.y };
  }

  return (
    <section className={`scene t-${time}`} aria-label="We Care Hospital">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="scene-rustle" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.05" numOctaves="2" seed="4">
            <animate attributeName="baseFrequency" dur="7s" values="0.035 0.05;0.039 0.056;0.035 0.05" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale="4" />
        </filter>
      </svg>

      <div className="scene-media" ref={ref}>
        <img key={time} className="scene-img" src={IMG(time)} srcSet={`${IMG(time, false, true)} 1280w, ${IMG(time)} 2400w`} sizes="100vw"
          alt="We Care Multi Speciality Hospital & ICU on D'Cross Main Road, Doddaballapur" />

        {/* The photograph is alive */}
        {!reduce.current && time !== 'night' && (
          <div className="scene-clouds" style={box(SKY)} aria-hidden="true">
            <img src={IMG(time)} alt="" style={inner(SKY)} />
          </div>
        )}
        {time === 'night' && (
          <div className="scene-stars" aria-hidden="true">
            {stars.map((s, k) => { const p = px(s.x, s.y); return <i key={k} style={{ left: p.x, top: p.y, width: s.s, height: s.s, animationDelay: `${s.d}s` }} />; })}
          </div>
        )}
        {!reduce.current && TREES.map((t, k) => (
          <div key={k} className="scene-tree" style={box(t)} aria-hidden="true">
            <img src={IMG(time)} alt="" style={inner(t)} />
          </div>
        ))}

        {/* Floors whose glass clears to show the real rooms inside */}
        {FLOORS.map((fl, n) => (
          <img key={`${time}-${fl.key}`} className={`scene-inside ${n === floor ? 'on' : ''}`} src={IMG(time, true)} alt=""
            aria-hidden="true" style={{ clipPath: clip(fl.poly) }} />
        ))}
        {FLOORS.map((fl, n) => {
          const xs = fl.poly.map(p => p[0]), ys = fl.poly.map(p => p[1]);
          return (
            <button key={fl.key} type="button" className="scene-zone" aria-label={`Look inside: ${fl.title}`} aria-pressed={n === floor}
              style={box([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)])}
              onPointerEnter={e => { if (e.pointerType === 'mouse') { setHeld(true); setFloor(n); } }}
              onPointerLeave={e => { if (e.pointerType === 'mouse') setHeld(false); }}
              onFocus={() => take(n)} onClick={() => take(n)} />
          );
        })}

        {lead && (
          <svg className="scene-lead" width={size.w} height={size.h} aria-hidden="true">
            <line x1={lead.x1} y1={lead.y1} x2={lead.x2} y2={lead.y2} />
            <circle cx={lead.x2} cy={lead.y2} r="5" />
          </svg>
        )}
        {f && label && (
          <div className="scene-label" ref={labelRef} style={label} aria-live="polite">
            <b key={f.key}>{f.title}</b>
            <span>{f.fact}</span>
          </div>
        )}
        {!f && phone && label && (
          <div className="scene-label is-hint" style={label}>
            <b>Look inside</b>
            <span>Tap a floor of the building to see the rooms inside.</span>
          </div>
        )}
      </div>
      <div className="scene-shade" aria-hidden="true" />
      <div className="scene-content">{children}</div>
    </section>
  );
};
