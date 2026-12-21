import React from 'react';

/**
 * Hand-drawn medical line illustrations, one consistent style (2px teal strokes, round joins, 64×64).
 * Used for "How I can help" and the specialities directory. Decorative: always aria-hidden.
 */
export type ArtName =
  | 'knee' | 'bone' | 'run' | 'spine' | 'brain' | 'lungs' | 'kidney' | 'mother' | 'child' | 'ear'
  | 'skin' | 'stomach' | 'tooth' | 'scalpel' | 'pulse' | 'drop' | 'scope' | 'bed';

const P: Record<ArtName, React.ReactNode> = {
  knee: <><path d="M26 6c-2 8-2 14 1 19 2 4 1 7-2 9" /><path d="M38 6c2 8 2 14-1 19-2 4-1 7 2 9" /><path d="M24 34c3-3 13-3 16 0 2 3 1 6-3 7H27c-4-1-5-4-3-7z" /><path d="M26 41c0 7-1 12-3 17M38 41c0 7 1 12 3 17" /><path d="M29 44h6" /></>,
  bone: <><path d="M20 44 44 20" /><circle cx="17" cy="47" r="5" /><circle cx="21" cy="51" r="4" /><circle cx="47" cy="17" r="5" /><circle cx="43" cy="13" r="4" /></>,
  run: <><circle cx="40" cy="11" r="5" /><path d="m26 26 10-6 6 8 8 2" /><path d="m36 20-6 14 8 8-4 12" /><path d="m30 34-8 6-8-2" /><path d="M8 30h10M6 38h8" /></>,
  spine: <><rect x="27" y="6" width="10" height="7" rx="2" /><rect x="26" y="16" width="12" height="7" rx="2" /><rect x="26" y="26" width="12" height="7" rx="2" /><rect x="27" y="36" width="10" height="7" rx="2" /><path d="M28 46c0 6 3 10 4 12 1-2 4-6 4-12" /><path d="M22 19h4M38 19h4M22 29h4M38 29h4" /></>,
  brain: <><path d="M32 12c-4-4-12-3-13 3-5 0-8 5-6 9-4 3-3 10 2 11 0 5 5 8 10 6 2 3 5 4 7 2V12z" /><path d="M32 12c4-4 12-3 13 3 5 0 8 5 6 9 4 3 3 10-2 11 0 5-5 8-10 6-2 3-5 4-7 2" /><path d="M20 24c3 1 5 3 5 6M44 24c-3 1-5 3-5 6M24 38c2-1 4-1 6 1M40 38c-2-1-4-1-6 1" /><path d="M32 45v12" /></>,
  lungs: <><path d="M32 8v20" /><path d="M32 22c-4 2-6 4-6 8" /><path d="M32 22c4 2 6 4 6 8" /><path d="M26 18c-8 0-14 12-14 26 0 6 3 9 8 8 5-1 6-5 6-10V18z" /><path d="M38 18c8 0 14 12 14 26 0 6-3 9-8 8-5-1-6-5-6-10V18z" /></>,
  kidney: <><path d="M24 12c-9 0-14 9-13 20s7 20 15 18c5-1 5-6 2-10-3-3-3-9 1-12 4-4 2-16-5-16z" /><path d="M40 12c9 0 14 9 13 20s-7 20-15 18c-5-1-5-6-2-10 3-3 3-9-1-12-4-4-2-16 5-16z" /><path d="M29 34h-6M35 34h6M23 34c0 8 1 16 3 24M41 34c0 8-1 16-3 24" /></>,
  mother: <><circle cx="26" cy="12" r="6" /><path d="M16 58c0-14 2-30 10-38 6 4 9 10 10 16" /><circle cx="40" cy="38" r="5" /><path d="M33 52c0-6 3-9 7-9s7 3 7 9" /><path d="M24 34c4 4 9 6 13 7" /></>,
  child: <><circle cx="32" cy="16" r="9" /><path d="M28 15h.5M36 15h.5M29 20c2 1.5 4 1.5 6 0" /><path d="M20 58c0-12 5-20 12-20s12 8 12 20" /><path d="M23 44l-7 6M41 44l7 6" /></>,
  ear: <><path d="M40 52c-4 6-14 4-14-4 0-6 6-8 6-14 0-4-3-6-6-6-4 0-6 3-6 7" /><path d="M20 22c0-9 7-16 16-16s16 7 16 16c0 8-5 11-7 16-2 4-2 10-5 14" /><path d="M34 30c0-3 2-5 4-5" /></>,
  skin: <><path d="M8 24c8-4 16 4 24 0s16-4 24 0" /><path d="M8 24v28h48V24" /><path d="M8 36h48" /><path d="M20 24v-8M32 22V10M44 24v-6" /><circle cx="22" cy="44" r="2" /><circle cx="40" cy="46" r="2" /></>,
  stomach: <><path d="M28 6v10c0 4-2 6-6 8-6 4-8 12-4 20 5 9 18 12 28 6 8-5 10-16 4-22-4-4-10-3-12 2-2 4-6 5-9 2" /><path d="M46 50c2 4 2 8 0 10" /></>,
  tooth: <><path d="M20 10c-6 2-8 9-6 16 2 6 2 12 3 20 1 8 3 12 6 12 4 0 3-14 9-14s5 14 9 14c3 0 5-4 6-12 1-8 1-14 3-20 2-7 0-14-6-16-5-2-8 2-12 2s-7-4-12-2z" /></>,
  scalpel: <><path d="M10 54 34 30" /><path d="M34 30c6-6 14-14 20-16-2 6-10 14-16 20z" /><path d="M10 54l-2 2" /><path d="M16 48l4 4" /></>,
  pulse: <><path d="M6 34h12l5-12 8 24 6-18 4 6h17" /></>,
  drop: <><path d="M32 8c8 12 16 20 16 30a16 16 0 0 1-32 0c0-10 8-18 16-30z" /><path d="M24 40a8 8 0 0 0 8 8" /></>,
  scope: <><path d="M18 8v14a10 10 0 0 0 20 0V8" /><path d="M14 8h8M34 8h8" /><path d="M28 32v10a10 10 0 0 0 20 0v-4" /><circle cx="48" cy="34" r="4" /></>,
  bed: <><path d="M6 46V18M6 36h52v10" /><path d="M6 30h10a5 5 0 0 0 0-10H6" /><path d="M22 36v-8h28a8 8 0 0 1 8 8" /><path d="M10 46v6M54 46v6" /></>,
};

export const MedArt: React.FC<{ name: ArtName; size?: number; className?: string }> = ({ name, size = 56, className }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden="true"
    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {P[name]}
  </svg>
);

/** A drawing for a treatment phrase or department name, matched by keyword. */
const MATCH: Array<[RegExp, ArtName]> = [
  [/knee|joint|arthroscop|replacement/i, 'knee'], [/sport/i, 'run'], [/spine|back/i, 'spine'],
  [/fracture|trauma|bone|ortho/i, 'bone'], [/neuro|brain|stroke|epilep/i, 'brain'], [/lung|pulmo|asthma|copd|breath|bronch|sleep/i, 'lungs'],
  [/kidney|nephro|urin|uro|bladder|prostate|stone/i, 'kidney'], [/pregnan|gyn|obst|infertil|women|maternity|mother/i, 'mother'],
  [/child|paed|pediat|newborn|immuni|vaccin/i, 'child'], [/ear|nose|throat|ent\b|sinus|tonsil|larynx|cochlear|snor/i, 'ear'],
  [/skin|derma|hair|nail/i, 'skin'], [/gastro|stomach|digest|liver|gall|endoscop|ercp|pancrea|gastrointestinal|hernia/i, 'stomach'],
  [/tooth|dental|maxill|jaw|facial|salivary/i, 'tooth'], [/surg|laparo|keyhole|minimal access/i, 'scalpel'],
  [/fever|infect|diabet|blood pressure|hypert|thyroid|hormone|endocrin|medicine/i, 'pulse'], [/dialysis/i, 'drop'], [/icu|intensive|critical|ventilat/i, 'scope'],
];
export const artFor = (text: string): ArtName => MATCH.find(([re]) => re.test(text))?.[1] ?? 'scope';
