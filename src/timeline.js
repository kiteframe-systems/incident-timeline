function pad(n) {
  return String(n).padStart(2, '0');
}

function toIsoZ(y, m, d, hh, mm, ss) {
  return `${y}-${pad(m)}-${pad(d)}T${pad(hh)}:${pad(mm)}:${pad(ss)}Z`;
}

function parseDateParts(baseDate) {
  if (!baseDate) return { y: 1970, m: 1, d: 1 };
  const m = baseDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) throw new Error('baseDate must be YYYY-MM-DD');
  return { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
}

function applyTzOffsetToUtc({ y, m, d, hh, mm, ss }, tzOffsetMinutes) {
  // Interpret y-m-d hh:mm:ss in a local tz with offset tzOffsetMinutes, convert to UTC.
  // If tzOffsetMinutes = -420 (PDT), local = UTC-7 => UTC = local + 7h.
  const utcMs = Date.UTC(y, m - 1, d, hh, mm, ss) - (tzOffsetMinutes * 60 * 1000);
  const dt = new Date(utcMs);
  return {
    y: dt.getUTCFullYear(),
    m: dt.getUTCMonth() + 1,
    d: dt.getUTCDate(),
    hh: dt.getUTCHours(),
    mm: dt.getUTCMinutes(),
    ss: dt.getUTCSeconds()
  };
}

function parseLine(line, { baseDate, tzOffsetMinutes }) {
  // ISO Z
  const iso = line.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})Z\s+(.*)$/);
  if (iso) return { time: `${iso[1]}Z`, event: iso[2] };

  // ISO with space
  const isoSpace = line.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})Z\s+(.*)$/);
  if (isoSpace) return { time: `${isoSpace[1]}T${isoSpace[2]}Z`, event: isoSpace[3] };

  // [HH:MM(:SS)] msg
  const br = line.match(/^\[(\d{2}:\d{2})(?::(\d{2}))?\]\s+(.*)$/);
  if (br) {
    const { y, m, d } = parseDateParts(baseDate);
    const [hh, mm] = br[1].split(':').map(Number);
    const ss = br[2] ? Number(br[2]) : 0;
    const utc = applyTzOffsetToUtc({ y, m, d, hh, mm, ss }, tzOffsetMinutes);
    return { time: toIsoZ(utc.y, utc.m, utc.d, utc.hh, utc.mm, utc.ss), event: br[3] };
  }

  // HH:MM(:SS) msg
  const hm = line.match(/^(\d{2}:\d{2})(?::(\d{2}))?\s+(.*)$/);
  if (hm) {
    const { y, m, d } = parseDateParts(baseDate);
    const [hh, mm] = hm[1].split(':').map(Number);
    const ss = hm[2] ? Number(hm[2]) : 0;
    const utc = applyTzOffsetToUtc({ y, m, d, hh, mm, ss }, tzOffsetMinutes);
    return { time: toIsoZ(utc.y, utc.m, utc.d, utc.hh, utc.mm, utc.ss), event: hm[3] };
  }

  // Fallback
  const d = baseDate || '1970-01-01';
  return { time: `${d}T00:00:00Z`, event: line };
}

export function parseNotesToTimeline(input, { baseDate = null, tzOffsetMinutes = 0, keepOrder = false } = {}) {
  const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const out = [];

  for (const line of lines) {
    out.push(parseLine(line, { baseDate, tzOffsetMinutes }));
  }

  if (!keepOrder) {
    out.sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0));
  }

  return out;
}
