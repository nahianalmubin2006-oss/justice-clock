import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getCaseClock } from '../src/utils/caseClock';
import { parseDhaka } from '../src/utils/time';
import { countRapeReports } from '../src/server/newsDiscovery';
import { ASK_2026, TRIBUNAL_STUDY } from '../src/data/rapeStats';

const NOW = Date.parse('2026-12-31T12:00:00Z');
const item = (status: string, tl: [string, string | null][]) => ({ date: '2025-01-01', status, tl }) as any;

describe('Case clock', () => {
  it('stops at the verdict and otherwise keeps running', () => {
    const verdict: [string, string] = ['judgment', '2026-01-01'];
    assert.deepEqual(getCaseClock(item('judgment', [verdict]), NOW), { at: parseDhaka('2026-01-01'), stopped: true });
    assert.deepEqual(getCaseClock(item('judgment', [['judgment', null]]), NOW), { at: NOW, stopped: false });
    assert.deepEqual(getCaseClock(item('appeal', [verdict]), NOW), { at: NOW, stopped: false });
  });
});

describe('Live news count', () => {
  it('counts dated reports from the last day in both languages', () => {
    const fresh = '2026-12-31T06:00:00Z';
    const count = countRapeReports(
      [
        { title: 'Man held over rape', pubDate: fresh },
        { title: 'শিশু ধর্ষণ মামলায় রায়', pubDate: fresh },
        { title: 'Grape prices rise', pubDate: fresh },
        { title: 'Old rape verdict', pubDate: '2026-12-29T06:00:00Z' },
        { title: 'Rape report without a date' },
      ],
      NOW
    );
    assert.equal(count, 2);
  });
});

describe('Rape statistics', () => {
  it('add up', () => {
    assert.equal(ASK_2026.single + ASK_2026.gang, ASK_2026.total);
    const { convicted, acquitted, settled, other } = TRIBUNAL_STUDY;
    assert.equal(convicted + acquitted + settled + other, 100);
  });
});
