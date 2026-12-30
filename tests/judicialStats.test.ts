import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

function expect<T>(actual: T) {
  return {
    toBe: (expected: any) => assert.strictEqual(actual, expected),
    toBeNull: () => assert.strictEqual(actual, null),
    toBeDefined: () => assert.notStrictEqual(actual, undefined),
    toBeGreaterThan: (n: number) => assert.ok((actual as any) > n, `${actual} should be > ${n}`),
    toBeGreaterThanOrEqual: (n: number) => assert.ok((actual as any) >= n, `${actual} should be >= ${n}`),
    toHaveLength: (n: number) => assert.strictEqual((actual as any).length, n),
    toContain: (item: any) => assert.ok((actual as any).includes(item), `${actual} should contain ${item}`),
    toMatch: (reg: RegExp) => assert.match(String(actual), reg),
  };
}
import {
  calculateClearanceRate,
  OFFICIAL_SUMMARY_STATS,
  OFFICIAL_COURT_CASELOADS,
  OFFICIAL_YEARLY_TRENDS,
  OFFICIAL_DATA_SOURCES,
  getJudicialStatsData,
  refreshJudicialStats,
} from '../src/server/judicialStatsService';
import {
  getPublisherFromUrl,
  JUDICIAL_KEYWORDS,
  getPublicNewsArticles,
} from '../src/server/newsDiscovery';
import { getTimeParts, parseDhaka } from '../src/utils/time';

describe('Judicial Clearance Rate Calculations', () => {
  it('correctly calculates clearance rate for positive numbers and rounds to 2 decimal places', () => {
    // 98,732 disposals / 83,746 filings = 117.8946... -> 117.89%
    const rate = calculateClearanceRate(98732, 83746);
    expect(rate).toBe(117.89);
  });

  it('correctly handles equal filings and disposals (100.00%)', () => {
    const rate = calculateClearanceRate(5000, 5000);
    expect(rate).toBe(100.0);
  });

  it('correctly handles disposals lower than filings', () => {
    // 5349 / 11938 = 44.8064... -> 44.81%
    const rate = calculateClearanceRate(5349, 11938);
    expect(rate).toBe(44.81);
  });

  it('returns null when filings count is 0 (division by zero safeguard)', () => {
    expect(calculateClearanceRate(100, 0)).toBeNull();
  });

  it('returns null for negative filings or disposals', () => {
    expect(calculateClearanceRate(-10, 50)).toBeNull();
    expect(calculateClearanceRate(50, -10)).toBeNull();
  });

  it('returns null for NaN or non-numeric inputs', () => {
    expect(calculateClearanceRate(NaN, 100)).toBeNull();
    expect(calculateClearanceRate(100, NaN)).toBeNull();
    // @ts-ignore
    expect(calculateClearanceRate(undefined, 100)).toBeNull();
  });
});

describe('Official Judicial Statistics Normalization', () => {
  it('contains valid non-zero positive numbers for all nationwide and court backlogs', () => {
    expect(OFFICIAL_SUMMARY_STATS.totalPendingNationwide).toBeGreaterThan(4500000);
    expect(OFFICIAL_SUMMARY_STATS.subordinatePending).toBeGreaterThan(4000000);
    expect(OFFICIAL_SUMMARY_STATS.highCourtPending).toBeGreaterThan(500000);
    expect(OFFICIAL_SUMMARY_STATS.appellatePending).toBeGreaterThan(35000);
  });

  it('ensures subordinate civil and criminal backlog totals match the subordinate sum', () => {
    const sum =
      OFFICIAL_SUMMARY_STATS.subordinateCivilPending +
      OFFICIAL_SUMMARY_STATS.subordinateCriminalPending;
    expect(sum).toBe(OFFICIAL_SUMMARY_STATS.subordinatePending);
  });

  it('ensures 2026 drive disposals exceed filings by exactly the reported net reduction', () => {
    const drive = OFFICIAL_SUMMARY_STATS.supremeCourtDrive2026;
    expect(drive.disposals - drive.filings).toBe(drive.netReduction);
    expect(drive.clearanceRate).toBeGreaterThan(100);
  });

  it('has civil and criminal counts that add up to the total for the same date', () => {
    for (const c of OFFICIAL_COURT_CASELOADS) {
      expect(c.split.civil + c.split.criminal).toBe(c.split.total);
      if (c.split.asOf === c.reportingDate) expect(c.split.total).toBe(c.pending);
    }
    const nationwide = OFFICIAL_COURT_CASELOADS.reduce((sum, c) => sum + c.split.total, 0);
    expect(nationwide).toBe(OFFICIAL_SUMMARY_STATS.totalPendingNationwide);
  });

  it('starts 2026 from the reported end-of-2025 backlog', () => {
    const { appellate, highCourt, pendingStart, pendingEnd } = OFFICIAL_SUMMARY_STATS.supremeCourtDrive2026;
    const end2025 = (court: string) =>
      OFFICIAL_YEARLY_TRENDS.find((t) => t.year === 2025 && t.court === court)?.pending;
    expect(end2025('Appellate Division')).toBe(appellate.pendingStart);
    expect(end2025('High Court Division')).toBe(highCourt.pendingStart);
    expect(appellate.pendingStart + highCourt.pendingStart).toBe(pendingStart);
    expect(appellate.pendingEnd + highCourt.pendingEnd).toBe(pendingEnd);
  });

  it('links every yearly figure to an article rather than a homepage', () => {
    for (const t of OFFICIAL_YEARLY_TRENDS) {
      expect(t.pending === null).toBe(t.pendingReport === null);
      for (const r of [t.report, t.pendingReport]) {
        if (r) expect(new URL(r.url).pathname.length).toBeGreaterThan(10);
      }
    }
  });

  it('verifies court caseload items have non-empty names and reporting dates', () => {
    for (const c of OFFICIAL_COURT_CASELOADS) {
      expect(c.nameEn.length).toBeGreaterThan(0);
      expect(c.nameBn.length).toBeGreaterThan(0);
      expect(c.reportingDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(c.pending).toBeGreaterThan(0);
    }
  });

  it('verifies yearly trends span from 2023 through 2026', () => {
    const years = OFFICIAL_YEARLY_TRENDS.map((y) => y.year);
    expect(years).toContain(2023);
    expect(years).toContain(2024);
    expect(years).toContain(2025);
    expect(years).toContain(2026);
  });
});

describe('Data Source Transparency Registry', () => {
  it('registers all key official institutions with valid URLs', () => {
    expect(OFFICIAL_DATA_SOURCES.length).toBeGreaterThanOrEqual(4);
    const urls = OFFICIAL_DATA_SOURCES.map((s) => s.url);
    expect(urls).toContain('https://www.supremecourt.gov.bd/');
    expect(urls).toContain('https://judiciary.gov.bd/');
    expect(urls).toContain('http://bdlaws.minlaw.gov.bd/');
  });

  it('provides asynchronous data fetching via getJudicialStatsData', async () => {
    const data = await getJudicialStatsData();
    expect(data.summary).toBeDefined();
    expect(data.courtCaseloads.length).toBeGreaterThan(0);
    expect(data.sources.length).toBeGreaterThan(0);
  });

  it('supports refreshJudicialStats without throwing and preserves data', async () => {
    const res = await refreshJudicialStats(false);
    expect(res.success).toBe(true);
    expect(res.summary.totalPendingNationwide).toBe(4639476);
  });
});

describe('Elapsed time', () => {
  it('counts from midnight in Dhaka whatever the visitor time zone', () => {
    const original = process.env.TZ;
    try {
      for (const tz of ['America/New_York', 'UTC', 'Asia/Dhaka']) {
        process.env.TZ = tz;
        const now = Date.parse('2026-01-02T01:00:00+06:00');
        assert.deepEqual(getTimeParts('2026-01-01T00:00:00', now), { d: 1, h: 1, m: 0, s: 0 }, tz);
        assert.equal(parseDhaka('2026-01-01'), Date.parse('2025-12-31T18:00:00Z'));
        assert.equal(parseDhaka('2026-01-01T00:00:00Z'), Date.parse('2026-01-01T00:00:00Z'));
      }
    } finally {
      if (original === undefined) delete process.env.TZ;
      else process.env.TZ = original;
    }
  });
});

describe('News Media Ingestion & Extraction', () => {
  it('correctly maps news article domains to publisher names', () => {
    expect(getPublisherFromUrl('https://www.thedailystar.net/news/bangladesh/court-123')).toBe(
      'The Daily Star'
    );
    expect(getPublisherFromUrl('https://en.prothomalo.com/bangladesh/crime/post-456')).toBe(
      'Prothom Alo'
    );
    expect(getPublisherFromUrl('https://www.dhakatribune.com/bangladesh/law-789')).toBe(
      'Dhaka Tribune'
    );
    expect(getPublisherFromUrl('https://unknownsite.org/news')).toBe('Verified National Media');
  });

  it('includes English and Bengali judicial keywords', () => {
    expect(JUDICIAL_KEYWORDS).toContain('court');
    expect(JUDICIAL_KEYWORDS).toContain('supreme court');
    expect(JUDICIAL_KEYWORDS).toContain('bail');
    expect(JUDICIAL_KEYWORDS).toContain('আদালত');
    expect(JUDICIAL_KEYWORDS).toContain('রায়');
    expect(JUDICIAL_KEYWORDS).toContain('মামলা');
  });

  it('returns no articles, never placeholders, when every feed fails', async (t) => {
    t.mock.method(globalThis, 'fetch', async () => {
      throw new Error('offline');
    });
    const news = await getPublicNewsArticles(true);
    expect(news.articles).toHaveLength(0);
    expect(news.isStale).toBe(true);
  });

  it('returns fetched articles, then serves them as stale when feeds fail', async (t) => {
    const rss =
      '<rss><channel><item><title>High Court verdict</title><link>https://www.thedailystar.net/a</link></item></channel></rss>';
    const mock = t.mock.method(globalThis, 'fetch', async () => new Response(rss));
    const fresh = await getPublicNewsArticles(true);
    expect(fresh.articles).toHaveLength(1);
    expect(fresh.articles[0].publisher).toBe('The Daily Star');
    expect(fresh.isStale).toBe(false);

    mock.mock.mockImplementation(async () => {
      throw new Error('offline');
    });
    const stale = await getPublicNewsArticles(true);
    expect(stale.articles).toHaveLength(1);
    expect(stale.isStale).toBe(true);
  });
});
