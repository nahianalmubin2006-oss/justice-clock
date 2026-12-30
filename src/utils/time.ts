export interface TimeParts {
  d: number;
  h: number;
  m: number;
  s: number;
}

// Dates without a time zone are Bangladesh dates (UTC+6, no daylight saving),
// so every visitor sees the same elapsed time.
export function parseDhaka(iso: string): number {
  if (/(Z|[+-]\d{2}:?\d{2})$/.test(iso) && iso.includes('T')) return new Date(iso).getTime();
  return new Date(`${iso.includes('T') ? iso : `${iso}T00:00:00`}+06:00`).getTime();
}

export function getTimeParts(targetIsoOrDate: string | Date, nowMs: number = Date.now()): TimeParts {
  const targetMs = typeof targetIsoOrDate === 'string' ? parseDhaka(targetIsoOrDate) : targetIsoOrDate.getTime();
  const diffMs = Math.max(0, nowMs - targetMs);
  const totalSeconds = Math.floor(diffMs / 1000);

  return {
    d: Math.floor(totalSeconds / 86400),
    h: Math.floor((totalSeconds % 86400) / 3600),
    m: Math.floor((totalSeconds % 3600) / 60),
    s: totalSeconds % 60,
  };
}

export function getApproxMonths(dateIso: string, nowMs: number = Date.now()): { years: number; months: number } {
  const targetMs = parseDhaka(dateIso);
  const diffMs = Math.max(0, nowMs - targetMs);
  const totalMonths = Math.floor(diffMs / 2629800000); // 30.4375 days average
  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
  };
}
