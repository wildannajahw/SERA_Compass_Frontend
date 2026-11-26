# CalendarView

A calendar that lays events out by month, week or day, for schedules, bookings and due dates. To pick a date, use Calendar or DatePicker instead.

- `events`: each has an `id`, a `title`, a `start` (a `Date` or an ISO string such as `"2027-01-08T13:30"`) and optionally an `end`, `isAllDay`, a `color` and a `description`.
- `view` / `defaultView` / `onViewChange` switch between `month`, `week` and `day`. `date` / `defaultDate` / `onDateChange` set the selected day, which decides what is shown.
- `onEventPress` is called for any event; `onDatePress` is for creating one on an empty day. `onAddEventPress` and `onSearchPress` each add a button to the header when set.
- The day view has a side panel with a small calendar for jumping to a day and the details of the selected event (`selectedEventId` / `defaultSelectedEventId` / `onSelectedEventChange`): its date, time, `reminder`, `guests` and `description`.
- `guests` take a `name`, an optional `avatarUrl` and a `status` (`yes`, `no`, `maybe` or `awaiting`). The panel shows their pictures and counts the answers in words.
- `onEventDuplicatePress`, `onEventDeletePress` and `onEventEditPress` each add a button to the panel when set. They only call your handler: create the copy, or confirm and delete, in your own data. `reminder` is text you supply, such as "10 min before". Add anything else, such as a join link, with `renderEventDetails`.
- `color` groups events (`brand`, `gray`, `accent`, `success`, `warning`, `error`). It never carries meaning on its own: put what matters in the title.
- A day in the month view shows up to `maxEventsPerDay` events; the rest collapse into "3 more…", which opens that day.
- The week and day views are a timeline of the whole day that scrolls inside `timelineHeight` (480px by default, about ten hours) and opens at `initialHour` (8). The day headings and all-day events stay in place while the hours scroll. Overlapping events sit side by side, and a line marks the current time. Narrow the day with `dayStartHour` and `dayEndHour` if you never need the night.
- It adapts to its container, not the screen. Under 640px wide the month shows a dot per event and lists the selected day's events below, and the week shows one day at a time under a strip of days.
- Keyboard: arrow keys move between days, Home and End go to the start and end of the week, Page Up and Page Down change the month or week, Enter presses the day. Tab moves from a day to its events.
- Set `now` in tests and demos so they don't change from day to day.
