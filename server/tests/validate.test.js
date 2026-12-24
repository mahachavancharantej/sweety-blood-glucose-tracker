import test from 'node:test';
import assert from 'node:assert/strict';
import { validateReading } from '../src/lib/validate.js';

const today = '2026-10-15';
const ok = { date: '2026-10-15', slot: 'morning', value: 110 };
const check = (input, opts = {}) => validateReading(input, { today, ...opts });

test('accepts a valid reading', () => assert.equal(check(ok), null));

test('value is required', () => {
  for (const value of [undefined, null, '', '  ']) {
    assert.equal(check({ ...ok, value }).message, 'Please enter a glucose value.');
  }
});

test('value must be a whole number between 40 and 600', () => {
  for (const value of [39, 601, 12.5, 'abc', -5]) {
    assert.equal(check({ ...ok, value }).message, 'Value must be between 40 and 600 mg/dl.');
  }
  assert.equal(check({ ...ok, value: 40 }), null);
  assert.equal(check({ ...ok, value: 600 }), null);
  assert.equal(check({ ...ok, value: '120' }), null);
});

test('date cannot be in the future', () => {
  assert.equal(check({ ...ok, date: '2026-10-16' }).message, 'Date cannot be in the future.');
  assert.equal(check({ ...ok, date: '2026-10-15' }), null);
});

test('rejects invalid slot and invalid date', () => {
  assert.equal(check({ ...ok, slot: 'midnight' }).field, 'slot');
  assert.equal(check({ ...ok, date: '2026-02-30' }).field, 'date');
});

test('only one reading per slot per day', () => {
  const existing = [{ id: 1, slot: 'after_lunch' }];
  const err = check({ ...ok, slot: 'after_lunch' }, { existing });
  assert.equal(err.message, 'You already have an After lunch reading for this date.');
  assert.equal(check({ ...ok, slot: 'morning' }, { existing }), null);
});

test('maximum 4 readings per day', () => {
  const existing = ['morning', 'after_breakfast', 'after_lunch', 'after_dinner'].map((slot, i) => ({ id: i + 1, slot }));
  assert.equal(check(ok, { existing }).message, 'You can add only 4 readings per day.');
});

test('editing a reading does not clash with itself', () => {
  const existing = [{ id: 7, slot: 'morning' }];
  assert.equal(check({ ...ok, value: 130 }, { existing, excludeId: 7 }), null);
});
