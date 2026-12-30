export type Language = 'en' | 'bn';

export type District =
  | 'dhaka'
  | 'chattogram'
  | 'rajshahi'
  | 'khulna'
  | 'sylhet'
  | 'barishal'
  | 'rangpur'
  | 'mymensingh';

export type CaseStatus =
  | 'reported'
  | 'investigation'
  | 'awaiting_trial'
  | 'trial'
  | 'judgment'
  | 'appeal'
  | 'other'
  | 'unverified';

export type VerificationStatus = 'unverified' | 'partial' | 'verified';

export type DatePrecision = 'day' | 'month' | 'unknown';

export type PublicationStatus = 'draft' | 'published' | 'archived';

export type TimelineStage =
  | 'reported'
  | 'filed'
  | 'investigation'
  | 'trial'
  | 'judgment'
  | 'appeal'
  | 'other';

export interface DatabaseEvent {
  id?: string;
  caseId: string;
  stage: TimelineStage;
  eventDate: string | null;
  titleBn: string;
  titleEn: string;
  verificationStatus: VerificationStatus;
  visibility: 'public' | 'internal';
  createdAt?: string;
}

export interface DatabaseSource {
  id?: string;
  caseId: string;
  publisher: string;
  url: string;
  sourceType: 'court_record' | 'reputable_news' | 'official_statement' | 'other';
  publicationDate: string | null;
  dateAccessed: string;
  verificationStatus: VerificationStatus;
  supportedFields?: string[];
  notes?: string;
}

export interface DatabaseCase {
  id: string; // e.g. JC-BD-0001
  docId?: string; // Firestore document ID
  titleBn: string;
  titleEn: string;
  summaryEn?: string; // Short public description, without names
  summaryBn?: string;
  incidentDate: string | null; // ISO YYYY-MM-DD or full ISO
  datePrecision: DatePrecision;
  dateExplanation?: string;
  complaintDate: string | null;
  district: District;
  locationDetails?: string;
  courtName: string | null;
  legalStatus: CaseStatus;
  verificationStatus: VerificationStatus;
  lastVerifiedAt: string;
  publicationStatus: PublicationStatus;
  internalNotes?: string; // Stored in caseNotes/{id}, never in the public case document
  sourceUrls?: string[];
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
  // Included populated sub-items for UI consumption
  events?: DatabaseEvent[];
  sources?: DatabaseSource[];
}

export interface NewsLeadItem {
  id?: string;
  headline: string;
  publisher: string;
  articleUrl: string;
  publishedAt: string;
  retrievedAt: string;
  excerpt: string;
  aiSummary: string;
  aiConfidence: number; // 0 - 100
  suggestedIncidentDate: string | null;
  suggestedDistrict: string | null;
  suggestedStatus: string | null;
  missingInfoWarnings?: string[];
  possibleDuplicateCaseId?: string | null;
  reviewStatus: 'pending' | 'approved' | 'rejected' | 'duplicate' | 'archived';
  reviewerNotes?: string;
}

export interface NewsSourceItem {
  id?: string;
  name: string;
  feedUrl: string;
  sourceType: 'rss' | 'api' | 'official';
  enabled: boolean;
  lastCheckedAt: string | null;
  lastError: string | null;
  updateFrequencyMinutes: number;
}

export interface CorrectionItem {
  id?: string;
  caseId: string | null;
  message: string;
  contactEmail: string | null;
  status: 'pending' | 'reviewed' | 'resolved';
  createdAt: string;
}

export interface AdminActivityItem {
  id?: string;
  action: string;
  targetType: string;
  targetId: string;
  userEmail: string;
  timestamp: string;
  details?: string;
}

export interface AdminUserItem {
  uid: string;
  email: string;
  role: 'superadmin' | 'editor';
  addedAt: string;
}

// Display representation compatible with existing cards and components
export interface CaseItem {
  id: string;
  n: number;
  date: string | null;
  prec: DatePrecision;
  district: District;
  status: CaseStatus;
  ver: VerificationStatus;
  filed: string | null;
  court: string | null;
  verified: string | null;
  tl: [string, string | null][];
  titleBn?: string;
  titleEn?: string;
  sources?: DatabaseSource[];
  raw?: DatabaseCase;
}

export interface StatItem {
  key: string;
  count: number;
}

export interface JudicialSummaryStats {
  totalPendingNationwide: number;
  subordinatePending: number;
  subordinateCivilPending: number;
  subordinateCriminalPending: number;
  subordinateDisposalsAnnual: number;
  subordinateCivilDisposalsAnnual: number;
  subordinateCriminalDisposalsAnnual: number;
  highCourtPending: number;
  highCourtCivilPending: number;
  highCourtCriminalPending: number;
  appellatePending: number;
  appellateCivilPending: number;
  appellateCriminalPending: number;
  supremeCourtDrive2026: {
    period: string;
    filings: number;
    disposals: number;
    netReduction: number;
    clearanceRate: number;
    pendingStart: number;
    pendingEnd: number;
    appellate: {
      filings: number;
      disposals: number;
      pendingStart: number;
      pendingEnd: number;
      clearanceRate: number;
      netReduction: number;
    };
    highCourt: {
      filings: number;
      disposals: number;
      pendingStart: number;
      pendingEnd: number;
      clearanceRate: number;
      netReduction: number;
    };
  };
  reportingDate: string;
  asOfDate: string;
}

export interface PublishedReport {
  publisher: string;
  url: string;
}

export interface CourtWiseCaseload {
  courtId: 'appellate_division' | 'high_court_division' | 'subordinate_courts';
  nameEn: string;
  nameBn: string;
  pending: number;
  filings: number | null;
  disposals: number | null;
  clearanceRate: number | null;
  reportingPeriod: string;
  reportingDate: string;
  // Civil/criminal counts can come from a different date than `pending`
  split: { asOf: string; total: number; civil: number; criminal: number };
  report: PublishedReport;
  notesEn: string;
  notesBn: string;
}

export interface YearlyTrend {
  year: number;
  court: string;
  filings: number | null;
  disposals: number;
  pending: number | null;
  clearanceRate: number | null;
  report: PublishedReport;
  pendingReport: PublishedReport | null;
}

export interface DataSourceStatus {
  id: string;
  name: string;
  category: 'official_judiciary' | 'parliament_record' | 'news_feed';
  url: string;
  report?: PublishedReport;
  reportingDate: string | null;
  lastCheckedAt: string | null;
  status: 'unchecked' | 'reachable' | 'unreachable';
  coverage: string;
  coverageBn: string;
  updateFrequency: string;
  verificationNotes: string;
}

export interface PublicNewsArticle {
  id: string;
  headline: string;
  publisher: string;
  articleUrl: string;
  publishedAt: string;
  retrievedAt: string;
  excerpt: string;
  category?: string;
}
