/**
 * Calendar dates as "YYYY-MM-DD" strings, counted in UTC so a time zone or a
 * clock change can never move a court date by a day.
 */
const DAY = 86_400_000;

const toUtc = (iso) => {
  const [year, month, day] = iso.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
};
const fromUtc = (ms) => new Date(ms).toISOString().slice(0, 10);

export function isDate(iso) {
  return /^\d{4}-\d{2}-\d{2}$/.test(iso ?? '') && fromUtc(toUtc(iso)) === iso;
}

/** Today where the person is, not in UTC. */
export function today(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const daysBetween = (from, to) => Math.round((toUtc(to) - toUtc(from)) / DAY);
export const weekday = (iso) => new Date(toUtc(iso)).getUTCDay();
export const addDays = (iso, days) => fromUtc(toUtc(iso) + days * DAY);

/**
 * Counts forward from the day after `start`.
 * With `workingOnly`, days off are skipped. Friday (5) is the default day off.
 */
export function deadline(start, days, { workingOnly = false, daysOff = [5] } = {}) {
  if (!workingOnly) return addDays(start, days);
  if (new Set(daysOff).size >= 7) throw new RangeError('At least one working day is needed');
  let date = start;
  let left = days;
  while (left > 0) {
    date = addDays(date, 1);
    if (!daysOff.includes(weekday(date))) left -= 1;
  }
  return date;
}
