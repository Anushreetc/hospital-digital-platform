import { useEffect, useState } from 'react';
import { publicApi } from '../services/db';
import { Session } from '../content/doctors';

let cache: Promise<Session[]> | null = null;

/** Every doctor's weekly OPD sessions, fetched once per page load and shared. */
export const useSchedules = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  useEffect(() => {
    cache = cache ?? publicApi.getAllSchedules().catch(() => { cache = null; return []; });
    let live = true;
    cache.then(s => { if (live) setSessions(s); });
    return () => { live = false; };
  }, []);
  return sessions;
};
