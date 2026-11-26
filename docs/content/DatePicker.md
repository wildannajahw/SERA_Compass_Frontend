# DatePicker

Picks a date from a calendar popover. `DateRangePicker` picks a start and end date.

- `value` / `defaultValue` / `onChange` use `@internationalized/date` values (`parseDate('2026-12-04')`, `today(getLocalTimeZone())`, both exported by Compass); `onApply` / `onCancel` handle the footer buttons.
- `InputDate` is a typed date field (day / month / year segments) with the same `label`, `hint` and `errorMessage` props as Input, for forms where people know the date.
- The calendar on its own is the Calendar card.
