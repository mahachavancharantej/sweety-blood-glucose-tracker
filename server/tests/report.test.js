import test from 'node:test';
import assert from 'node:assert/strict';
import { getReportRanges, isValidDate } from '../src/lib/dates.js';
import { summarize, buildReport } from '../src/lib/report.js';

test('report ranges for 15 Oct 2026', () => {
  assert.deepEqual(getReportRanges('2026-10-15'), {
    daily: { from: '2026-10-15', to: '2026-10-15' },
    monthToDate: { from: '2026-10-01', to: '2026-10-15' },
    previousMonth: { from: '2026-09-01', to: '2026-09-30' },
  });
});

test('previous month handles January and leap February', () => {
  assert.deepEqual(getReportRanges('2026-01-10').previousMonth, { from: '2025-12-01', to: '2025-12-31' });
  assert.deepEqual(getReportRanges('2024-03-05').previousMonth, { from: '2024-02-01', to: '2024-02-29' });
});

test('isValidDate', () => {
  assert.ok(isValidDate('2026-10-15'));
  assert.ok(!isValidDate('2026-13-01'));
  assert.ok(!isValidDate('15/10/2026'));
});

test('summarize rounds the average to 1 decimal', () => {
  assert.deepEqual(summarize([100, 101, 105]), { count: 3, highest: 105, lowest: 100, average: 102 });
  assert.equal(summarize([100, 101]).average, 100.5);
  assert.equal(summarize([100, 100, 101]).average, 100.3);
});

test('summarize returns an empty result for no readings', () => {
  assert.deepEqual(summarize([]), { count: 0, highest: null, lowest: null, average: null });
});

test('buildReport splits rows into daily, month-to-date and previous month', () => {
  const rows = [
    { id: 1, reading_date: '2026-10-15', slot: 'after_lunch', value: 160 },
    { id: 2, reading_date: '2026-10-15', slot: 'morning', value: 100 },
    { id: 3, reading_date: '2026-10-02', slot: 'morning', value: 120 },
    { id: 4, reading_date: '2026-09-30', slot: 'morning', value: 90 },
    { id: 5, reading_date: '2026-09-01', slot: 'morning', value: 110 },
    { id: 6, reading_date: '2026-08-31', slot: 'morning', value: 500 }, // outside every range
  ];
  const r = buildReport(rows, '2026-10-15');
  assert.deepEqual(r.daily.readings.map((x) => x.slot), ['morning', 'after_lunch']);
  assert.equal(r.daily.average, 130);
  assert.equal(r.monthToDate.count, 3);
  assert.equal(r.monthToDate.highest, 160);
  assert.equal(r.previousMonth.count, 2);
  assert.equal(r.previousMonth.lowest, 90);
});
