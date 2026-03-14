#!/usr/bin/env node

import { stdin, stdout } from 'node:process';
import { readFileSync } from 'node:fs';

import { parseNotesToTimeline } from '../src/timeline.js';
import { formatMarkdown, formatJson } from '../src/format.js';
import { parseArgs } from '../src/args.js';

function readAllStdin() {
  return new Promise((resolve) => {
    let data = '';
    stdin.setEncoding('utf8');
    stdin.on('data', (c) => (data += c));
    stdin.on('end', () => resolve(data));
  });
}

const opts = parseArgs(process.argv.slice(2));

const input = opts.file ? readFileSync(opts.file, 'utf8') : await readAllStdin();

const rows = parseNotesToTimeline(input, {
  baseDate: opts.date,
  tzOffsetMinutes: opts.tzOffsetMinutes,
  keepOrder: opts.keepOrder
});

if (opts.format === 'json') {
  stdout.write(formatJson(rows));
} else {
  const burn = opts.burnrateFile ? JSON.parse(readFileSync(opts.burnrateFile, 'utf8')) : null;
  stdout.write(formatMarkdown(rows, { burnrate: burn }));
}
