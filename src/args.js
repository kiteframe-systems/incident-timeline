export function parseArgs(argv) {
  const out = {
    date: null,
    tzOffsetMinutes: 0,
    format: 'md',
    file: null,
    keepOrder: false,
    burnrateFile: null
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];

    if (a === '--date') out.date = argv[++i];
    else if (a === '--tz-offset-minutes') out.tzOffsetMinutes = Number(argv[++i]);
    else if (a === '--format') out.format = argv[++i];
    else if (a === '--file') out.file = argv[++i];
    else if (a === '--keep-order') out.keepOrder = true;
    else if (a === '--burnrate-file') out.burnrateFile = argv[++i];
    else if (a === '--help' || a === '-h') {
      printHelp();
      process.exit(0);
    } else {
      // ignore unknowns for now
    }
  }

  if (!['md', 'json'].includes(out.format)) {
    throw new Error(`invalid --format ${out.format} (use md|json)`);
  }

  if (out.file && typeof out.file !== 'string') {
    throw new Error('--file requires a path');
  }

  return out;
}

function printHelp() {
  // eslint-disable-next-line no-console
  console.log(`incident-timeline

Usage:
  cat notes.txt | incident-timeline --date 2026-03-14
  incident-timeline --file notes.txt --date 2026-03-14

Options:
  --date YYYY-MM-DD              Base date for HH:MM(:SS) timestamps
  --tz-offset-minutes N          Interpret non-ISO timestamps as local time with offset, convert to UTC (default 0)
  --format md|json               Output format (default md)
  --keep-order                   Do not sort by time
  --burnrate-file path.json      Prepend SLO burn-rate summary (JSON output from slo-burnrate)
`);
}
