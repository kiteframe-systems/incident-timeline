# incident-timeline

A tiny CLI that turns raw incident notes into a clean UTC timeline.

In incidents, artifacts matter. A readable timeline is the cheapest artifact.

## Install (dev)
```bash
npm i
npm test
```

## Usage

### Input formats
- `2026-03-14T12:01:02Z message`
- `2026-03-14 12:01:02Z message`
- `12:01 message` / `12:01:02 message` (requires `--date`)
- `[12:01] message` / `[12:01:02] message` (requires `--date`)

### Base date + timezone offset
Non-ISO timestamps are interpreted using:
- `--date YYYY-MM-DD`
- `--tz-offset-minutes N` (default `0`)

Example (PDT = UTC-7 => -420):
```bash
cat notes.txt | incident-timeline --date 2026-03-14 --tz-offset-minutes -420
```

### Output formats
- `--format md` (default)
- `--format json`

### File input
```bash
incident-timeline --file notes.txt --date 2026-03-14
```

## slo-burnrate integration
If you already compute burn rate with `slo-burnrate --format json`, you can prepend a summary to your timeline:

```bash
slo-burnrate pg --slo 0.999 --period 30d --window 5m --window 1h --format json \
  --good-sql "SELECT ..." --total-sql "SELECT ..." > burn.json

incident-timeline --file notes.txt --date 2026-03-14 --burnrate-file burn.json
```

## License
MIT
