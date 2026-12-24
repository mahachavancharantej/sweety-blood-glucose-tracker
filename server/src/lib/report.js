import { getReportRanges } from './dates.js';
import { SLOT_ORDER } from './slots.js';

export function summarize(values) {
  if (values.length === 0) return { count: 0, highest: null, lowest: null, average: null };
  const sum = values.reduce((a, b) => a + b, 0);
  return {
    count: values.length,
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average: Math.round((sum / values.length) * 10) / 10,
  };
}

/** rows: [{ id, reading_date, slot, value }] covering at least the previous month up to `date`. */
export function buildReport(rows, date) {
  const r = getReportRanges(date);
  const inRange = ({ from, to }) => rows.filter((x) => x.reading_date >= from && x.reading_date <= to);
  const section = (range) => ({ range, ...summarize(inRange(range).map((x) => x.value)) });

  const dailyRows = inRange(r.daily).sort((a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot));
  return {
    date,
    daily: { ...section(r.daily), readings: dailyRows },
    monthToDate: section(r.monthToDate),
    previousMonth: section(r.previousMonth),
  };
}
