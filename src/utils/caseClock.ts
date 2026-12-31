import { CaseItem } from '../types';
import { parseDhaka } from './time';

export interface CaseClock {
  /** The moment the clock shows: now while it runs, the verdict date once it has stopped. */
  at: number;
  stopped: boolean;
}

/** A case clock runs from the incident and stops at the first trial court verdict. */
export function getCaseClock(c: CaseItem, now: number): CaseClock {
  const verdict = c.status === 'judgment' ? c.tl.find(([stage, date]) => stage === 'judgment' && date)?.[1] : null;
  return verdict ? { at: parseDhaka(verdict), stopped: true } : { at: now, stopped: false };
}
