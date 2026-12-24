const pad = (n) => String(n).padStart(2, '0');
const fmt = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;

export function isValidDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return false;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function todayString(now = new Date()) {
  return fmt(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/** Date ranges used by the three reports, relative to the selected date. */
export function getReportRanges(date) {
  const [y, m] = date.split('-').map(Number);
  const pm = m === 1 ? 12 : m - 1;
  const py = m === 1 ? y - 1 : y;
  const lastDay = new Date(Date.UTC(py, pm, 0)).getUTCDate(); // day 0 of next month = last day of pm
  return {
    daily: { from: date, to: date },
    monthToDate: { from: fmt(y, m, 1), to: date },
    previousMonth: { from: fmt(py, pm, 1), to: fmt(py, pm, lastDay) },
  };
}
