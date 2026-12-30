import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildResearchedDrafts, RESEARCHED_ON } from '../src/data/researchedCases';
import { arrangePublicCases } from '../src/utils/caseLabels';

const drafts = buildResearchedDrafts();

describe('Researched cases', () => {
  it('are all unpublished, unverified drafts with valid unique ids', () => {
    assert.equal(new Set(drafts.map((c) => c.id)).size, drafts.length);
    for (const c of drafts) {
      assert.match(c.id, /^[a-zA-Z0-9_-]{1,64}$/);
      assert.equal(c.publicationStatus, 'draft', c.id);
      assert.equal(c.verificationStatus, 'unverified', c.id);
    }
  });

  it('have both languages, a source and dates in order', () => {
    for (const c of drafts) {
      for (const text of [c.titleEn, c.titleBn, c.summaryEn, c.summaryBn]) assert.ok(text, c.id);
      assert.match(c.titleBn, /[\u0980-\u09FF]/, c.id);
      assert.ok(c.sources!.length > 0, c.id);
      for (const s of c.sources!) assert.ok(new URL(s.url).pathname.length > 10, s.url);
      const dates = c.events!.map((e) => e.eventDate!);
      assert.deepEqual(dates, [...dates].sort(), c.id);
      assert.ok(dates.every((d) => !isNaN(Date.parse(d)) && d <= RESEARCHED_ON), c.id);
      assert.equal(c.events!.some((e) => e.stage === 'judgment'), c.legalStatus === 'judgment', c.id);
    }
  });

  it('say "alleged" when no court has given a verdict, unless rape was confirmed by tests', () => {
    for (const c of drafts.filter((d) => d.legalStatus !== 'judgment' && d.id !== 'JC-BD-2016-03A')) {
      assert.match(c.titleEn, /alleged/i, c.id);
      assert.match(c.titleBn, /অভিযোগ/, c.id);
    }
  });
});

describe('Public case order', () => {
  const item = (id: string, date: string | null, publisher = 'UNB') =>
    ({ id, date, raw: { sources: [{ publisher }] } }) as any;
  it('puts the newest incident first, unknown dates last, and hides demo cases', () => {
    const out = arrangePublicCases([
      item('old', '2017-01-01'),
      item('none', null),
      item('demo', '2027-01-01', 'Public Legal Repository'),
      item('new', '2026-12-06'),
    ]);
    assert.deepEqual(out.map((c) => c.id), ['new', 'old', 'none']);
    assert.deepEqual(out.map((c) => c.n), [1, 2, 3]);
  });
  it('still shows demo cases when there are no real ones', () => {
    assert.equal(arrangePublicCases([item('demo', '2025-01-01', 'Public Legal Repository')]).length, 1);
  });
});
