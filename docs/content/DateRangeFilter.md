# DateRangeFilter

A date filter for lists and reports: one button with quick ranges ("Last 30 days", "This quarter") and a calendar for anything else. The first row shows it inside FilterBar.

- In a FilterBar, pass `onDateRangeChange` (and `dateRange` or `defaultDateRange`, `dateRangeLabel`, `dateRangePresets`). On its own, use `DateRangeFilter` with `value` / `defaultValue` / `onChange`.
- `onChange(range, presetId)` gives `{ start, end }` dates, or null for all time, and the preset's id so you can save "Last 30 days" rather than fixed dates.
- `presets` picks the quick ranges from `dateRangePresets`: today, yesterday, last 7, 30 and 90 days, this and last week, month, quarter and year, and year to date. "Last 30 days" includes today; quarters are calendar quarters.
- `allTimeLabel={null}` removes "All time" when a range is required; `allowsCustomRange={false}` removes the calendar.
