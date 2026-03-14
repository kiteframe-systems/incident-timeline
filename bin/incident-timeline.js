#!/usr/bin/env node

import { stdin, stdout } from 'node:process';
import { parseNotesToTimeline } from '../src/timeline.js';

function readAllStdin() {
  return new Promise((resolve) => {
    let data = '';
    stdin.setEncoding('utf8');
    stdin.on('data', (c) => (data += c));
    stdin.on('end', () => resolve(data));
  });
}

const args = process.argv.slice(2);
const dateIdx = args.indexOf('--date');
const baseDate = dateIdx >= 0 ? args[dateIdx + 1] : null;

const input = await readAllStdin();
const rows = parseNotesToTimeline(input, { baseDate });

stdout.write('| Time (UTC) | Event |\n');
stdout.write('|---|---|\n');
for (const r of rows) {
  stdout.write(`| ${r.time} | ${r.event.replace(/\|/g, '\\|')} |\n`);
}
