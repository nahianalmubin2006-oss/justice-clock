import { CaseItem, Language } from '../types';
import { I18N } from '../data/i18n';

export const DEMO_PUBLISHER = 'Demo data (fictional)';

// 'Public Legal Repository' is the publisher the seed function used before demo cases were labelled.
const DEMO_PUBLISHERS = [DEMO_PUBLISHER, 'Public Legal Repository'];

/** Built-in sample cases, including ones that were seeded into the database. */
export function isDemoCase(c: CaseItem): boolean {
  if (!c.raw) return true;
  return (
    c.raw.updatedBy === 'system-initialization' ||
    !!c.raw.sources?.some((s) => DEMO_PUBLISHERS.includes(s.publisher))
  );
}

/** Badge shown on cards and in the case dialog. Only verified, non-demo cases may read as verified. */
export function getRecordBadge(
  c: CaseItem,
  lang: Language
): { text: string; verified: boolean } {
  const t = I18N[lang];
  if (isDemoCase(c)) return { text: t.demo_label, verified: false };
  if (c.ver === 'verified') {
    return { text: lang === 'bn' ? 'যাচাইকৃত রেকর্ড' : 'VERIFIED RECORD', verified: true };
  }
  return { text: c.ver === 'partial' ? t.vs_partial : t.vs_unverified, verified: false };
}

/** Order for the public site: newest incident first, unknown dates last. Demo cases show only when there is nothing real. */
export function arrangePublicCases(cases: CaseItem[]): CaseItem[] {
  const real = cases.filter((c) => !isDemoCase(c));
  return [...(real.length > 0 ? real : cases)]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .map((c, i) => ({ ...c, n: i + 1 }));
}
