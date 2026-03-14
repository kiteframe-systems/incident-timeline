export function parseNotesToTimeline(input, { baseDate } = {}) {
  const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const out = [];

  for (const line of lines) {
    // ISO
    const iso = line.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z)\s+(.*)$/);
    if (iso) {
      out.push({ time: iso[1], event: iso[2] });
      continue;
    }

    // HH:MM:SS
    const hms = line.match(/^(\d{2}:\d{2}:\d{2})\s+(.*)$/);
    if (hms) {
      const d = baseDate || '1970-01-01';
      out.push({ time: `${d}T${hms[1]}Z`, event: hms[2] });
      continue;
    }

    // Fallback: keep line
    out.push({ time: baseDate ? `${baseDate}T00:00:00Z` : 'unknown', event: line });
  }

  // stable sort by time when ISO available
  out.sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0));
  return out;
}
