import { SLOTS, MAX_READINGS_PER_DAY } from './slots.js';
import { isValidDate, todayString } from './dates.js';

const fail = (field, message) => ({ field, message });

/**
 * Validates one reading. Returns null when valid, otherwise { field, message }.
 * `existing` = the user's readings already saved for that date.
 * `excludeId` = the reading being edited (so it doesn't clash with itself).
 */
export function validateReading(
  { value, date, slot },
  { existing = [], today = todayString(), excludeId = null } = {}
) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return fail('value', 'Please enter a glucose value.');
  }
  const n = Number(value);
  if (!Number.isInteger(n) || n < 40 || n > 600) {
    return fail('value', 'Value must be between 40 and 600 mg/dl.');
  }
  if (!SLOTS[slot]) return fail('slot', 'Please choose a time slot.');
  if (!isValidDate(date)) return fail('date', 'Please choose a valid date.');
  if (date > today) return fail('date', 'Date cannot be in the future.');

  const others = existing.filter((r) => r.id !== excludeId);
  // Max-4 is checked first: once a day is full, every slot is taken and
  // "4 per day" is the more helpful message than "slot already used".
  if (others.length >= MAX_READINGS_PER_DAY) {
    return fail('date', 'You can add only 4 readings per day.');
  }
  if (others.some((r) => r.slot === slot)) {
    return fail('slot', `You already have an ${SLOTS[slot]} reading for this date.`);
  }
  return null;
}
