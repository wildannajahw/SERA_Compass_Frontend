# ChartArea

Trends over time as filled lines. A Compass preset on Recharts (MIT) using the shared Compass chart tooltip and legend.

- `ChartArea` (`data`, `xKey`, `series` as `{ key, label, role? }`, `height`, `valueFormatter`).
- Series take a color **role** (`brand`, `brand-light`, `brand-dark`, `accent`, `neutral`, `success`, `warning`, `error`), never a hue. Keep it to 3 series.
- For custom charts, import Recharts directly and reuse `ChartTooltipContent`, `ChartLegendContent` and `ChartActiveDot`.
