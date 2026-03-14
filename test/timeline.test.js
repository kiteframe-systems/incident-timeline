import test from 'node:test';
import assert from 'node:assert/strict';
import { parseNotesToTimeline } from '../src/timeline.js';

test('parses ISO notes', () => {
  const rows = parseNotesToTimeline('2026-03-14T12:01:02Z hello');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].time, '2026-03-14T12:01:02Z');
});

test('parses hms with base date', () => {
  const rows = parseNotesToTimeline('12:01:02 hello', { baseDate: '2026-03-14' });
  assert.equal(rows[0].time, '2026-03-14T12:01:02Z');
});
