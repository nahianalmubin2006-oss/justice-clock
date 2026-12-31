/**
 * Rape statistics, entered by hand from published reports. They do not update by themselves:
 * when a new report comes out, edit the number, its period and its link here.
 *
 * ASK counts what newspapers report; the police count cases filed. The two are never added or
 * compared as if they measured the same thing.
 */
export const RAPE_STATS_CHECKED_ON = '2026-12-31';

export interface Source {
  publisher: string;
  url: string;
}

const s = (publisher: string, url: string): Source => ({ publisher, url });

/** Ain o Salish Kendra, "Human Rights Situation in Bangladesh 2026", 1 January – 31 December. */
export const ASK_2026 = {
  total: 638,
  single: 473,
  gang: 165,
  under18: 386,
  killedAfter: 52,
  source: s(
    'The Business Standard',
    'https://www.tbsnews.net/bangladesh/638-rape-cases-451-women-face-domestic-violence-2026-ask-1647956'
  ),
};

/** Rape cases filed with the police in 2025, from Police Headquarters. */
export const POLICE_2025 = {
  total: 7068,
  source: s('Share-Net Bangladesh', 'https://share-netbangladesh.org/32050-2/'),
};

/** Pending before the 101 Women and Children Repression Prevention Tribunals, 30 June 2026. All offences under the law, not only rape. */
export const TRIBUNALS_2026 = {
  pending: 116392,
  overFiveYears: 26249,
  source: s(
    'The Daily Star',
    'https://www.thedailystar.net/news/bangladesh/news/law-promises-speedy-trials-oversight-remains-absent-4294136'
  ),
};

/** Supreme Court and BRAC study of 4,040 tribunal cases that ended in January–June 2025. */
export const TRIBUNAL_STUDY = {
  cases: 4040,
  averageDays: 1370,
  hearings: 22,
  // Whole percentages as published; "other" is what is left of 100
  convicted: 3,
  acquitted: 70,
  settled: 13,
  other: 14,
  source: s(
    'BRAC',
    'https://www.brac.net/stay-informed/news/conviction-rate-in-cases-of-violence-against-women-and-children-stands-at-3/'
  ),
  daysSource: s(
    'The Daily Star',
    'https://www.thedailystar.net/news/bangladesh/news/child-should-never-suffer-twice-pursuit-justice-4295551'
  ),
};

/** Time the law allows for a rape trial since the 2026 amendment. */
export const LEGAL_TRIAL_DAYS = 90;
export const LEGAL_TRIAL_SOURCE = s(
  'GOV.UK',
  'https://www.gov.uk/government/publications/bangladesh-country-policy-and-information-notes/country-policy-and-information-note-women-fearing-gender-based-violence-bangladesh-december-2026-accessible'
);

/** Average minutes between events, for a count over one 365-day year. */
export function minutesBetween(yearlyCount: number): number {
  return (365 * 24 * 60) / yearlyCount;
}
