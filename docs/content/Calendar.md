# Calendar

The calendar on its own, for pages where the date is the main input (booking, scheduling, reporting periods). Inside a field, use DatePicker instead.

- `Calendar`: one date. `defaultValue` / `value` / `onChange` take `@internationalized/date` values: `parseDate('2026-12-04')` or `today(getLocalTimeZone())` (exported by Compass). `minValue` / `maxValue` limit the range; `isDateUnavailable` blocks days; `highlightedDates` marks days with events.
- `RangeCalendar`: a start and end date, with optional `presets` ("Last 7 days" …) and two months side by side on wide screens.
- Arrow keys move between days, Page Up / Down between months; the selected date is announced to screen readers.
