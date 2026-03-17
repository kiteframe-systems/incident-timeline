# incident-timeline

A tiny CLI that turns raw incident notes into a clean UTC Markdown timeline.

## Why?
In incidents, artifacts matter. A readable timeline is the cheapest artifact.

## Install (dev)
```bash
npm i
npm test
```

## Usage
Input format (stdin):
- `2026-03-14T12:01:02Z message`
- `12:01:02 message` (assumes you pass `--date`)
- Relative offsets from the previous timestamp: `+5m message`, `+30s message`, `+2h message`, `+1d message`
  - If there is no previous timestamp, relative offsets use midnight of `--date` as the base.

Example:
```bash
cat notes.txt | incident-timeline --date 2026-03-14
```

## Output
Markdown table with time + event.

## License
MIT
