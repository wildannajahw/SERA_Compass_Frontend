# ChartGauge

Progress toward up to three related goals as concentric rings (an activity gauge).

- `ChartGauge` (`data` as `{ name, value, max?, role? }`, outermost first; `centerLabel`, `centerValue`, `height`, `valueFormatter`). Values are drawn as a share of `max` (default 100); the legend shows the real numbers.
- For a single goal use ProgressBarCircle.
