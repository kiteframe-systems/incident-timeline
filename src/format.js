function esc(s) {
  return String(s).replace(/\|/g, '\\|');
}

export function formatMarkdown(rows, { burnrate } = {}) {
  let out = '';

  if (burnrate) {
    const overall = burnrate.overall || burnrate.status || 'unknown';
    out += `### SLO burn rate: ${overall}\n\n`;
    if (Array.isArray(burnrate.windows)) {
      out += '| Window | Burn rate | Status |\n|---:|---:|---|\n';
      for (const w of burnrate.windows) {
        const ws = w.window_seconds ?? w.windowSeconds ?? w.window;
        const br = w.burn_rate ?? w.burnRate ?? w.burn;
        const st = w.status ?? 'unknown';
        out += `| ${ws}s | ${Number(br).toFixed(3)} | ${st} |\n`;
      }
      out += '\n';
    }
  }

  out += '| Time (UTC) | Event |\n';
  out += '|---|---|\n';
  for (const r of rows) {
    out += `| ${esc(r.time)} | ${esc(r.event)} |\n`;
  }
  return out;
}

export function formatJson(rows) {
  return JSON.stringify({ rows }, null, 2) + '\n';
}
