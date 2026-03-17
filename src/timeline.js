function addMs(isoZ, ms) {
  const d = new Date(isoZ);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(d.getTime() + ms).toISOString().replace(/\.\d{3}Z$/, 'Z');
}

function parseRelativeDelta(token) {
  const m = token.match(/^\+(\d+)([smhd])$/i);
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n)) return null;
  const unit = m[2].toLowerCase();
  const msPer = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return n * msPer[unit];
}

export function parseNotesToTimeline(input, { baseDate } = {}) {
  const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const out = [];

  let lastAbsoluteTime = baseDate ? `${baseDate}T00:00:00Z` : null;

  for (const line of lines) {
    // ISO
    const iso = line.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z)\s+(.*)$/);
    if (iso) {
      out.push({ time: iso[1], event: iso[2] });
      lastAbsoluteTime = iso[1];
      continue;
    }

    // HH:MM:SS
    const hms = line.match(/^(\d{2}:\d{2}:\d{2})\s+(.*)$/);
    if (hms) {
      const d = baseDate || '1970-01-01';
      const t = `${d}T${hms[1]}Z`;
      out.push({ time: t, event: hms[2] });
      lastAbsoluteTime = t;
      continue;
    }

    // Relative time: +5m, +30s, +2h, +1d
    const rel = line.match(/^(\+\d+[smhd])\s+(.*)$/i);
    if (rel) {
      const deltaMs = parseRelativeDelta(rel[1]);
      const base = lastAbsoluteTime;
      const next = base && deltaMs != null ? addMs(base, deltaMs) : null;
      if (next) {
        out.push({ time: next, event: rel[2] });
        lastAbsoluteTime = next;
      } else {
        out.push({ time: baseDate ? `${baseDate}T00:00:00Z` : 'unknown', event: line });
      }
      continue;
    }

    // Fallback: keep line
    out.push({ time: baseDate ? `${baseDate}T00:00:00Z` : 'unknown', event: line });
  }

  // stable sort by time when ISO available
  out.sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0));
  return out;
}
