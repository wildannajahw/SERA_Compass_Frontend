import type { CalendarDate } from "@internationalized/date";
import { endOfMonth, endOfWeek, endOfYear, startOfMonth, startOfWeek, startOfYear } from "@internationalized/date";

type Range = { start: CalendarDate; end: CalendarDate };

export interface DateRangePreset {
    /** A stable name for the preset, for saved filters and analytics. */
    id: string;
    /** The text people see, such as "Last 30 days". */
    label: string;
    /** Returns the range for a given "today". `locale` decides which day a week starts on. */
    getRange: (today: CalendarDate, locale: string) => Range;
}

const preset = (id: string, label: string, getRange: DateRangePreset["getRange"]): DateRangePreset => ({ id, label, getRange });

/** A single-day range. */
const oneDay = (day: CalendarDate): Range => ({ start: day, end: day });

/** The whole month that `day` falls in. */
const monthOf = (day: CalendarDate): Range => ({ start: startOfMonth(day), end: endOfMonth(day) });

/** The whole calendar year that `day` falls in. */
const yearOf = (day: CalendarDate): Range => ({ start: startOfYear(day), end: endOfYear(day) });

/** The calendar quarter (Jan–Mar, Apr–Jun, …) that `day` falls in. */
const quarterOf = (day: CalendarDate): Range => {
    const monthsIntoQuarter = (day.month - 1) % 3;
    const start = startOfMonth(day.subtract({ months: monthsIntoQuarter }));
    return { start, end: endOfMonth(start.add({ months: 2 })) };
};

/** The locale's week that `day` falls in. */
const weekOf = (day: CalendarDate, locale: string): Range => ({ start: startOfWeek(day, locale), end: endOfWeek(day, locale) });

/** A rolling window of `count` days that ends on, and includes, today. */
const trailingDays = (count: number) =>
    preset(`last-${count}-days`, `Last ${count} days`, (today) => ({ start: today.subtract({ days: count - 1 }), end: today }));

/** Ready-made date ranges. "Last N days" includes today; weeks follow the locale's first day; quarters are calendar quarters. */
export const dateRangePresets = {
    today: preset("today", "Today", (today) => oneDay(today)),
    yesterday: preset("yesterday", "Yesterday", (today) => oneDay(today.subtract({ days: 1 }))),
    last7Days: trailingDays(7),
    last30Days: trailingDays(30),
    last90Days: trailingDays(90),
    thisWeek: preset("this-week", "This week", (today, locale) => weekOf(today, locale)),
    lastWeek: preset("last-week", "Last week", (today, locale) => {
        const current = weekOf(today, locale);
        return { start: current.start.subtract({ weeks: 1 }), end: current.end.subtract({ weeks: 1 }) };
    }),
    thisMonth: preset("this-month", "This month", (today) => monthOf(today)),
    lastMonth: preset("last-month", "Last month", (today) => monthOf(today.subtract({ months: 1 }))),
    thisQuarter: preset("this-quarter", "This quarter", (today) => quarterOf(today)),
    lastQuarter: preset("last-quarter", "Last quarter", (today) => quarterOf(startOfMonth(today).subtract({ months: 3 }))),
    yearToDate: preset("year-to-date", "Year to date", (today) => ({ start: startOfYear(today), end: today })),
    thisYear: preset("this-year", "This year", (today) => yearOf(today)),
    lastYear: preset("last-year", "Last year", (today) => yearOf(today.subtract({ years: 1 }))),
} satisfies Record<string, DateRangePreset>;

/** The presets a filter shows unless you pass your own. */
export const defaultDateRangePresets: DateRangePreset[] = [
    dateRangePresets.today,
    dateRangePresets.last7Days,
    dateRangePresets.last30Days,
    dateRangePresets.thisMonth,
    dateRangePresets.lastMonth,
    dateRangePresets.thisQuarter,
    dateRangePresets.lastQuarter,
    dateRangePresets.yearToDate,
];
