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

test('parses relative notes from previous absolute time', () => {
  const rows = parseNotesToTimeline([
    '2026-03-14T12:00:00Z start',
    '+5m mitigation applied',
    '+30s error rate drops'
  ].join('\n'));

  assert.equal(rows[0].time, '2026-03-14T12:00:00Z');
  assert.equal(rows[1].time, '2026-03-14T12:05:00Z');
  assert.equal(rows[2].time, '2026-03-14T12:05:30Z');
});

test('parses relative notes using baseDate midnight when no prior timestamps', () => {
  const rows = parseNotesToTimeline('+30m kickoff', { baseDate: '2026-03-14' });
  assert.equal(rows[0].time, '2026-03-14T00:30:00Z');
});

test('assigns untimestamped lines to the previous timestamp when possible', () => {
  const rows = parseNotesToTimeline([
    '2026-03-14T12:00:00Z start',
    'no timestamp but clearly follows'
  ].join('\n'));

  assert.equal(rows.length, 2);
  assert.equal(rows[1].time, '2026-03-14T12:00:00Z');
  assert.equal(rows[1].event, 'no timestamp but clearly follows');
});
