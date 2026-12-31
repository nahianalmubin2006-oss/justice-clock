import {
  JudicialSummaryStats,
  CourtWiseCaseload,
  YearlyTrend,
  DataSourceStatus,
} from '../types';

/**
 * Judicial statistics, entered by hand from published reports and checked on FIGURES_CHECKED_ON.
 * They do not update by themselves: when a new report comes out, edit the numbers, the source
 * and the date here.
 */
export const FIGURES_CHECKED_ON = '2026-12-30';

export const REPORTS = {
  // Supreme Court release, Jan 1 – Aug 31, 2026
  drive2026: {
    publisher: 'The Financial Express',
    url: 'https://thefinancialexpress.com.bd/national/supreme-court-clears-nearly-99000-cases-in-first-eight-months-of-2026',
  },
  // Law Minister's answer in parliament, cases pending on March 31, 2026
  parliament2026: {
    publisher: 'The Daily Star',
    url: 'https://www.thedailystar.net/news/the-parliament-watch/parliament/news/over-46-lakh-cases-pending-across-courts-bangladesh-law-minister-4218096',
  },
  // Supreme Court release with yearly filings and disposals, 2021–2025
  yearly: {
    publisher: 'The Business Standard',
    url: 'https://www.tbsnews.net/bangladesh/court/appellate-division-disposes-more-cases-filed-first-eight-months-2026-1541771',
  },
  yearlyHighCourt: {
    publisher: 'UNB',
    url: 'https://unb.com.bd/category/bangladesh/supreme-court-backlog-reduced-by-13755-cases-in-eight-months/195269',
  },
};

export function calculateClearanceRate(disposals: number, filings: number): number | null {
  if (
    typeof disposals !== 'number' ||
    typeof filings !== 'number' ||
    isNaN(disposals) ||
    isNaN(filings) ||
    filings <= 0 ||
    disposals < 0
  ) {
    return null;
  }
  return Math.round((disposals / filings) * 10000) / 100;
}

export const OFFICIAL_SUMMARY_STATS: JudicialSummaryStats = {
  totalPendingNationwide: 4639476,
  subordinatePending: 4078432,
  subordinateCivilPending: 1690443,
  subordinateCriminalPending: 2387989,
  subordinateDisposalsAnnual: 275084,
  subordinateCivilDisposalsAnnual: 49073,
  subordinateCriminalDisposalsAnnual: 226011,
  highCourtPending: 522331,
  highCourtCivilPending: 101168,
  highCourtCriminalPending: 421163,
  appellatePending: 38713,
  appellateCivilPending: 21652,
  appellateCriminalPending: 17061,
  supremeCourtDrive2026: {
    period: 'Jan 1 – Aug 31, 2026',
    filings: 83746,
    disposals: 98732,
    netReduction: 14986,
    clearanceRate: 117.89,
    pendingStart: 700807,
    pendingEnd: 685830,
    appellate: {
      filings: 9139,
      disposals: 11136,
      pendingStart: 41551,
      pendingEnd: 39554,
      clearanceRate: 121.85,
      netReduction: 1997,
    },
    highCourt: {
      filings: 74607,
      disposals: 87596,
      pendingStart: 659256,
      pendingEnd: 646276,
      clearanceRate: 117.41,
      netReduction: 12980,
    },
  },
  reportingDate: '2026-08-31',
  asOfDate: FIGURES_CHECKED_ON,
};

export const OFFICIAL_COURT_CASELOADS: CourtWiseCaseload[] = [
  {
    courtId: 'high_court_division',
    nameEn: 'High Court Division',
    nameBn: 'হাইকোর্ট বিভাগ',
    pending: 646276,
    filings: 74607,
    disposals: 87596,
    clearanceRate: 117.41,
    reportingPeriod: 'Jan 1 – Aug 31, 2026',
    reportingDate: '2026-08-31',
    split: { asOf: '2026-03-31', total: 522331, civil: 101168, criminal: 421163 },
    report: REPORTS.drive2026,
    notesEn:
      'The reported backlog fell from 659,256 on January 1 to 646,276 on August 31, 2026. The March figure given in parliament (522,331) is much lower, and the reports do not explain the difference.',
    notesBn:
      'প্রতিবেদন অনুযায়ী জট ১ জানুয়ারির ৬,৫৯,২৫৬ থেকে কমে ৩১ আগস্ট ২০২৬-এ ৬,৪৬,২৭৬ হয়েছে। সংসদে দেওয়া মার্চের সংখ্যা (৫,২২,৩৩১) অনেক কম; প্রতিবেদনগুলোতে এই পার্থক্যের ব্যাখ্যা নেই।',
  },
  {
    courtId: 'appellate_division',
    nameEn: 'Appellate Division',
    nameBn: 'আপীল বিভাগ',
    pending: 39554,
    filings: 9139,
    disposals: 11136,
    clearanceRate: 121.85,
    reportingPeriod: 'Jan 1 – Aug 31, 2026',
    reportingDate: '2026-08-31',
    split: { asOf: '2026-03-31', total: 38713, civil: 21652, criminal: 17061 },
    report: REPORTS.drive2026,
    notesEn:
      'Apex court division started 2026 with 41,551 cases and resolved 11,136 cases against 9,139 filings, reducing pending cases to 39,554.',
    notesBn:
      'শীর্ষ আপীল বিভাগ ২০২৬ সাল শুরু করেছিল ৪১,৫৫১টি মামলা নিয়ে; ৯,১৩৯টি নতুন ফাইলিংয়ের বিপরীতে ১১,১৩৬টি মামলা নিষ্পত্তি করে জট কমিয়ে এনেছে ৩৯,৫৫৪-তে।',
  },
  {
    courtId: 'subordinate_courts',
    nameEn: 'Subordinate & District Courts',
    nameBn: 'অধস্তন ও জেলা আদালতসমূহ',
    pending: 4078432,
    filings: null, // National subordinate filing total is published annually; rate not computed without compatible numerator
    disposals: 275084,
    clearanceRate: null,
    reportingPeriod: 'As of Mar 31, 2026',
    reportingDate: '2026-03-31',
    split: { asOf: '2026-03-31', total: 4078432, civil: 1690443, criminal: 2387989 },
    report: REPORTS.parliament2026,
    notesEn:
      'Lower judiciary across 64 districts handles 87.9% of national pending cases. Criminal cases comprise 58.5% and civil cases comprise 41.5% of the subordinate backlog. Disposals cover the previous year.',
    notesBn:
      '৬৪টি জেলার অধস্তন আদালত জাতীয় মোট অনিষ্পন্ন মামলার ৮৭.৯% বহন করে। এর মধ্যে ৫৮.৫% ফৌজদারি এবং ৪১.৫% দেওয়ানি মামলা। নিষ্পত্তির সংখ্যা আগের এক বছরের।',
  },
];

// Pending is the count at the end of the year (for 2026, on August 31).
export const OFFICIAL_YEARLY_TRENDS: YearlyTrend[] = [
  {
    year: 2023,
    court: 'Appellate Division',
    filings: 11938,
    disposals: 5349,
    pending: 26517,
    clearanceRate: calculateClearanceRate(5349, 11938),
    report: REPORTS.yearly,
    pendingReport: { publisher: 'The Financial Express', url: 'https://thefinancialexpress.com.bd/home/judiciary-sees-further-buildup-of-case-backlog' },
  },
  {
    year: 2023,
    court: 'High Court Division',
    filings: null,
    disposals: 74278,
    pending: null,
    clearanceRate: null,
    report: REPORTS.yearlyHighCourt,
    pendingReport: null,
  },
  {
    year: 2024,
    court: 'Appellate Division',
    filings: 29915,
    disposals: 5312,
    pending: 31606,
    clearanceRate: calculateClearanceRate(5312, 29915),
    report: REPORTS.yearly,
    pendingReport: { publisher: 'The Daily Star', url: 'https://www.thedailystar.net/news/bangladesh/news/over-45-lakh-cases-pending-courts-3933306' },
  },
  {
    year: 2024,
    court: 'High Court Division',
    filings: null,
    disposals: 38297,
    pending: 589651,
    clearanceRate: null,
    report: REPORTS.yearlyHighCourt,
    pendingReport: { publisher: 'The Daily Star', url: 'https://www.thedailystar.net/news/bangladesh/news/over-45-lakh-cases-pending-courts-3933306' },
  },
  {
    year: 2025,
    court: 'Appellate Division',
    filings: 17984,
    disposals: 7553,
    pending: 41551,
    clearanceRate: calculateClearanceRate(7553, 17984),
    report: REPORTS.yearly,
    pendingReport: { publisher: 'The Daily Star', url: 'https://www.thedailystar.net/news/bangladesh/news/4742-lakh-pending-cases-clog-courts-stall-bail-4133046' },
  },
  {
    year: 2025,
    court: 'High Court Division',
    filings: null,
    disposals: 55756,
    pending: 659256,
    clearanceRate: null,
    report: REPORTS.yearlyHighCourt,
    pendingReport: { publisher: 'The Daily Star', url: 'https://www.thedailystar.net/news/bangladesh/news/4742-lakh-pending-cases-clog-courts-stall-bail-4133046' },
  },
  {
    year: 2026,
    court: 'Appellate Division',
    filings: 9139,
    disposals: 11136,
    pending: 39554,
    clearanceRate: calculateClearanceRate(11136, 9139),
    report: REPORTS.drive2026,
    pendingReport: REPORTS.drive2026,
  },
  {
    year: 2026,
    court: 'High Court Division',
    filings: 74607,
    disposals: 87596,
    pending: 646276,
    clearanceRate: calculateClearanceRate(87596, 74607),
    report: REPORTS.drive2026,
    pendingReport: REPORTS.drive2026,
  },
];

export const OFFICIAL_DATA_SOURCES: DataSourceStatus[] = [
  {
    id: 'src-sc-pr',
    name: 'Supreme Court of Bangladesh (Public Relations & Admin)',
    category: 'official_judiciary',
    url: 'https://www.supremecourt.gov.bd/',
    report: REPORTS.drive2026,
    reportingDate: '2026-08-31',
    lastCheckedAt: null,
    status: 'unchecked',
    coverage: 'Appellate Division & High Court Division caseload, filings, disposals, and backlog',
    coverageBn: 'আপীল বিভাগ ও হাইকোর্ট বিভাগের মামলার ফাইলিং, নিষ্পত্তি এবং জটের পরিসংখ্যান',
    updateFrequency: 'Periodic official bulletins & monthly press releases',
    verificationNotes:
      'Official statistical release published by Supreme Court administration covering Jan 1 – Aug 31, 2026 judicial drive.',
  },
  {
    id: 'src-law-parliament',
    name: 'Ministry of Law, Justice and Parliamentary Affairs (Parliament Disclosures)',
    category: 'parliament_record',
    url: 'http://www.lawjusticediv.gov.bd/',
    report: REPORTS.parliament2026,
    reportingDate: '2026-03-31',
    lastCheckedAt: null,
    status: 'unchecked',
    coverage: 'Nationwide subordinate courts (civil & criminal pending, annual disposals)',
    coverageBn: 'সারাদেশের অধস্তন আদালতের দেওয়ানি ও ফৌজদারি অনিষ্পন্ন এবং বার্ষিক নিষ্পত্তি',
    updateFrequency: 'Official parliamentary session questions & annual gazette',
    verificationNotes:
      'Official written reply placed before Jatiya Sangsad by the Law Minister detailing 4,639,476 total pending cases across all tiers.',
  },
  {
    id: 'src-judiciary-portal',
    name: 'Judiciary Portal Bangladesh (Judicial Services & Causelists)',
    category: 'official_judiciary',
    url: 'https://judiciary.gov.bd/',
    reportingDate: null,
    lastCheckedAt: null,
    status: 'unchecked',
    coverage: 'District court structure, judicial guidelines, digital cause list tracking',
    coverageBn: 'জেলা আদালত কাঠামো, বিচারিক নির্দেশিকা এবং ডিজিটাল কার্যতালিকা সেবা',
    updateFrequency: 'Live judicial service portal',
    verificationNotes:
      'Public gateway connecting 64 district judgeships, e-causelist, and judicial guidelines.',
  },
  {
    id: 'src-bdlaws',
    name: 'Bangladesh Legal Information Resources (BD Laws)',
    category: 'official_judiciary',
    url: 'http://bdlaws.minlaw.gov.bd/',
    reportingDate: null,
    lastCheckedAt: null,
    status: 'unchecked',
    coverage: 'Statutory legal codes (CrPC, CPC, Special Tribunals, Evidence Act)',
    coverageBn: 'আইনি কোডসমূহ (ফৌজদারি ও দেওয়ানি কার্যবিধি, বিশেষ ট্রাইব্যুনাল আইন)',
    updateFrequency: 'Continuous official statutory repository',
    verificationNotes: 'Official legislative repository maintained by the Legislative and Parliamentary Affairs Division.',
  },
];

// In-memory cache for judicial stats and connectivity probes
interface CachedStats {
  summary: JudicialSummaryStats;
  courtCaseloads: CourtWiseCaseload[];
  yearlyTrends: YearlyTrend[];
  sources: DataSourceStatus[];
  lastChecked: number;
}

let cachedState: CachedStats = {
  summary: { ...OFFICIAL_SUMMARY_STATS },
  courtCaseloads: [...OFFICIAL_COURT_CASELOADS],
  yearlyTrends: [...OFFICIAL_YEARLY_TRENDS],
  sources: [...OFFICIAL_DATA_SOURCES],
  lastChecked: Date.now(),
};

// Rate limiter / probe cache interval (minimum 10 minutes between remote ping probes)
const PROBE_INTERVAL_MS = 10 * 60 * 1000;
let lastRemoteProbeTime = 0;

let probeInFlight: Promise<DataSourceStatus[]> | null = null;

async function probeSource(src: DataSourceStatus): Promise<DataSourceStatus> {
  let status: DataSourceStatus['status'] = 'unreachable';
  try {
    const res = await fetch(src.url, {
      method: 'HEAD',
      headers: {
        'User-Agent': 'JusticeClockBangladesh/2.0 (Public Interest Verification; non-scraping)',
      },
      signal: AbortSignal.timeout(6000),
    });
    // 405 means the site is up but does not accept HEAD requests
    if (res.ok || res.status === 405) status = 'reachable';
  } catch {
    // stays unreachable
  }
  return { ...src, status, lastCheckedAt: new Date().toISOString() };
}

/** Checks whether the official websites respond. This says nothing about the figures themselves. */
export async function probeOfficialSources(): Promise<DataSourceStatus[]> {
  if (probeInFlight) return probeInFlight;
  if (Date.now() - lastRemoteProbeTime < PROBE_INTERVAL_MS) return cachedState.sources;

  lastRemoteProbeTime = Date.now();
  probeInFlight = Promise.all(cachedState.sources.map(probeSource))
    .then((sources) => {
      cachedState.sources = sources;
      cachedState.lastChecked = Date.now();
      return sources;
    })
    .finally(() => {
      probeInFlight = null;
    });
  return probeInFlight;
}

export async function getJudicialStatsData(): Promise<{
  summary: JudicialSummaryStats;
  courtCaseloads: CourtWiseCaseload[];
  yearlyTrends: YearlyTrend[];
  sources: DataSourceStatus[];
}> {
  // Trigger background probe if interval elapsed
  if (Date.now() - lastRemoteProbeTime >= PROBE_INTERVAL_MS) {
    probeOfficialSources().catch((err) =>
      console.warn('Background source probe notice:', err?.message || err)
    );
  }

  return {
    summary: cachedState.summary,
    courtCaseloads: cachedState.courtCaseloads,
    yearlyTrends: cachedState.yearlyTrends,
    sources: cachedState.sources,
  };
}

export async function refreshJudicialStats(forceRemote = false): Promise<{
  success: boolean;
  timestamp: string;
  summary: JudicialSummaryStats;
  sources: DataSourceStatus[];
}> {
  if (forceRemote) {
    lastRemoteProbeTime = 0; // reset limiter
  }
  const sources = await probeOfficialSources();
  return {
    success: true,
    timestamp: new Date().toISOString(),
    summary: cachedState.summary,
    sources,
  };
}
