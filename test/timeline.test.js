import test from 'node:test';
import assert from 'node:assert/strict';
import { parseNotesToTimeline } from '../src/timeline.js';

test('parses ISO notes', () => {
  const rows = parseNotesToTimeline('2026-03-14T12:01:02Z hello');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].time, '2026-03-14T12:01:02Z');
});

test('parses ISO with space', () => {
  const rows = parseNotesToTimeline('2026-03-14 12:01:02Z hello');
  assert.equal(rows[0].time, '2026-03-14T12:01:02Z');
});

test('parses hh:mm:ss with base date', () => {
  const rows = parseNotesToTimeline('12:01:02 hello', { baseDate: '2026-03-14' });
  assert.equal(rows[0].time, '2026-03-14T12:01:02Z');
});

test('parses [hh:mm] with base date', () => {
  const rows = parseNotesToTimeline('[12:01] hello', { baseDate: '2026-03-14' });
  assert.equal(rows[0].time, '2026-03-14T12:01:00Z');
});

test('applies tz offset minutes', () => {
  // local 12:00 at UTC-7 => 19:00Z
  const rows = parseNotesToTimeline('12:00 hello', { baseDate: '2026-03-14', tzOffsetMinutes: -420 });
  assert.equal(rows[0].time, '2026-03-14T19:00:00Z');
});

test('keepOrder preserves input order', () => {
  const rows = parseNotesToTimeline('12:02 a\n12:01 b', { baseDate: '2026-03-14', keepOrder: true });
  assert.equal(rows[0].event, '12:02 a'.split(' ').slice(1).join(' '));
  assert.equal(rows[1].event, '12:01 b'.split(' ').slice(1).join(' '));
});
