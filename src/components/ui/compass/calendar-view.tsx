"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDate } from "@internationalized/date";
import { useControlledState } from "@react-stately/utils";
import { ArrowLeft, ArrowRight, Bell, Calendar as CalendarIcon, Clock, Copy, Pencil, Plus, Search, TextAlignStart, Trash } from "@/components/ui/icons";
import { Button as AriaButton, useLocale } from "react-aria-components";
import { Calendar } from "@/components/ui/application/date-picker/calendar";
import { Badge } from "@/components/ui/base/badges/badges";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import { ButtonUtility } from "@/components/ui/base/buttons/button-utility";
import { Button } from "@/components/ui/base/buttons/button";
import { Select } from "@/components/ui/base/select/select";
import { cx } from "@/utils/cx";
import { focusRing } from "./focus";

export type CalendarViewMode = "month" | "week" | "day";
export type CalendarViewEventColor = "brand" | "gray" | "accent" | "success" | "warning" | "error";

export interface CalendarViewGuest {
    /** The person's name. Read by screen readers and used for the initials when there is no picture. */
    name: string;
    /** A picture of the person. */
    avatarUrl?: string;
    /** Whether they are coming. Default `awaiting`: no answer yet. */
    status?: "yes" | "no" | "maybe" | "awaiting";
}

export interface CalendarViewEvent {
    /** Unique id, passed back in `onEventPress`. */
    id: string;
    /** What the event is called. Shown on the event and read by screen readers. */
    title: string;
    /** When it starts: a `Date` or an ISO string such as `"2027-01-08T13:30"`. A date on its own (`"2027-01-08"`) means that day in local time. */
    start: Date | string;
    /** When it ends. Default: one hour after `start`, or the same day for an all-day event. */
    end?: Date | string;
    /** An event without a time of day, shown at the top of its day. It can span several days. */
    isAllDay?: boolean;
    /** What kind of event it is, with the same names as the other semantic colors. Default `brand`. The title always carries the meaning; color only groups. */
    color?: CalendarViewEventColor;
    /** A longer note, shown in the details panel of the day view. */
    description?: string;
    /** When the person is reminded, in words: "10 min before". Shown in the details panel of the day view. */
    reminder?: string;
    /** Who is invited. Shown in the details panel of the day view with a count of the answers. */
    guests?: CalendarViewGuest[];
}

export interface CalendarViewProps {
    /** The events to show. Events outside the visible month, week or day are ignored. */
    events: CalendarViewEvent[];
    /** `month`, `week` or `day` (controlled). Pair with `onViewChange`. */
    view?: CalendarViewMode;
    /** The view on first render (uncontrolled). Default `month`. */
    defaultView?: CalendarViewMode;
    /** Called with the new view when the person picks another one. */
    onViewChange?: (view: CalendarViewMode) => void;
    /** The selected day, which decides the month, week or day shown (controlled). Pair with `onDateChange`. */
    date?: Date;
    /** The selected day on first render (uncontrolled). Default: today. */
    defaultDate?: Date;
    /** Called with the newly selected day when the person moves forward, back, to today, or picks a day. */
    onDateChange?: (date: Date) => void;
    /** The id of the event whose details the day view shows, or null (controlled). Pair with `onSelectedEventChange`. */
    selectedEventId?: string | null;
    /** The event selected on first render (uncontrolled). */
    defaultSelectedEventId?: string | null;
    /** Called with the id of the event when a different one is selected. */
    onSelectedEventChange?: (id: string | null) => void;
    /** Called with the event when it is pressed. Open your own details or an editor here. */
    onEventPress?: (event: CalendarViewEvent) => void;
    /** Called with the day when an empty part of it is pressed, or Enter is pressed on it. Use it to create an event on that day. */
    onDatePress?: (date: Date) => void;
    /** Shows an "Add event" button and is called when it is pressed. */
    onAddEventPress?: () => void;
    /** Shows a search button and is called when it is pressed. Open your own search here. */
    onSearchPress?: () => void;
    /** Shows a duplicate button in the details panel of the day view and is called with the event when it is pressed. Create the copy in your own data. */
    onEventDuplicatePress?: (event: CalendarViewEvent) => void;
    /** Shows an edit button in the details panel of the day view and is called with the event when it is pressed. */
    onEventEditPress?: (event: CalendarViewEvent) => void;
    /** Shows a delete button in the details panel of the day view and is called with the event when it is pressed. Confirm before deleting. */
    onEventDeletePress?: (event: CalendarViewEvent) => void;
    /** Extra content for the details panel in the day view, under the description: guests, a join link, actions. */
    renderEventDetails?: (event: CalendarViewEvent) => ReactNode;
    /** The first column. Default `monday`. */
    firstDayOfWeek?: "monday" | "sunday";
    /** How many events a day shows in the month view before the rest collapse into "3 more…". Default 3. */
    maxEventsPerDay?: number;
    /** The first hour on the timeline of the week and day views, 0 to 23. Default 0. */
    dayStartHour?: number;
    /** The hour the timeline ends at, 1 to 24. Default 24. */
    dayEndHour?: number;
    /** How tall the timeline is, in pixels, before it scrolls. Default 480, which shows ten hours. On a laptop it shrinks with the rest of the app. */
    timelineHeight?: number;
    /** The hour at the top of the timeline when it first appears, and after the view changes. Default 8. */
    initialHour?: number;
    /** The current date and time: marks today and draws the current-time line. Default: now. Set it in tests and demos so they don't change from day to day. */
    now?: Date;
    /** Names the calendar for screen readers. Default "Calendar". */
    "aria-label"?: string;
    /** Extra classes for the outer element. */
    className?: string;
}

/* ---------- dates ---------- */

const DAY = 86_400_000;
const HOUR = 3_600_000;
/** A date-only string such as "2027-01-08" means that day in local time. `new Date()` alone would read it as UTC and can land on the day before. */
const toDate = (value: Date | string) => {
    if (value instanceof Date) return value;
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    return dateOnly ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3])) : new Date(value);
};
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate()));
const isSameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const startOfWeek = (d: Date, first: 0 | 1) => addDays(d, -((d.getDay() - first + 7) % 7));
const toCalendarDate = (d: Date) => new CalendarDate(d.getFullYear(), d.getMonth() + 1, d.getDate());
/** ISO 8601 week number: the week with the year's first Thursday is week 1. */
const weekNumber = (d: Date) => {
    const thursday = addDays(d, 3 - ((d.getDay() + 6) % 7));
    const firstThursday = new Date(thursday.getFullYear(), 0, 4);
    return 1 + Math.round((thursday.getTime() - addDays(firstThursday, 3 - ((firstThursday.getDay() + 6) % 7)).getTime()) / (7 * DAY));
};

interface Placed {
    event: CalendarViewEvent;
    start: Date;
    end: Date;
    isAllDay: boolean;
}

const place = (event: CalendarViewEvent): Placed => {
    const isAllDay = !!event.isAllDay;
    if (isAllDay) {
        // All-day events cover whole days, up to and including the end day.
        const start = startOfDay(toDate(event.start));
        const lastDay = event.end ? startOfDay(toDate(event.end)) : start;
        return { event, start, end: new Date((lastDay < start ? start : lastDay).getTime() + DAY - 1), isAllDay };
    }
    const start = toDate(event.start);
    const end = event.end ? toDate(event.end) : new Date(start.getTime() + HOUR);
    return { event, start, end: end < start ? start : end, isAllDay };
};

/** Whether the event touches the day. An event ending exactly at midnight does not count for the next day. */
const isOnDay = (p: Placed, day: Date) => {
    const dayStart = startOfDay(day).getTime();
    const end = p.end.getTime();
    return p.start.getTime() < dayStart + DAY && (end > dayStart || (end === p.start.getTime() && end >= dayStart));
};

const byStart = (a: Placed, b: Placed) => Number(b.isAllDay) - Number(a.isAllDay) || a.start.getTime() - b.start.getTime() || a.event.title.localeCompare(b.event.title);

/* ---------- colors ---------- */

const COLORS: Record<CalendarViewEventColor, { chip: string; dot: string }> = {
    brand: { chip: "bg-brand-50 text-brand-700 ring-brand-200 hover:bg-brand-100", dot: "bg-fg-brand-primary" },
    gray: { chip: "bg-neutral-50 text-neutral-700 ring-neutral-200 hover:bg-neutral-100", dot: "bg-fg-quaternary" },
    accent: { chip: "bg-accent-50 text-accent-700 ring-accent-200 hover:bg-accent-100", dot: "bg-fg-accent-primary" },
    success: { chip: "bg-success-50 text-success-700 ring-success-200 hover:bg-success-100", dot: "bg-fg-success-primary" },
    warning: { chip: "bg-warning-50 text-warning-700 ring-warning-200 hover:bg-warning-100", dot: "bg-fg-warning-primary" },
    error: { chip: "bg-error-50 text-error-700 ring-error-200 hover:bg-error-100", dot: "bg-fg-error-primary" },
};

/* ---------- timeline layout ---------- */

/** Puts overlapping events side by side: each gets a lane and the number of lanes in its group. */
const layOut = (items: Placed[]) => {
    const result: { item: Placed; lane: number; lanes: number }[] = [];
    let group: { item: Placed; lane: number }[] = [];
    let groupEnd = 0;
    const flush = () => {
        const lanes = Math.max(0, ...group.map((g) => g.lane)) + 1;
        for (const g of group) result.push({ ...g, lanes });
        group = [];
    };
    for (const item of [...items].sort(byStart)) {
        if (group.length && item.start.getTime() >= groupEnd) flush();
        const laneEnds: number[] = [];
        for (const g of group) laneEnds[g.lane] = Math.max(laneEnds[g.lane] ?? 0, g.item.end.getTime());
        let lane = laneEnds.findIndex((end) => end <= item.start.getTime());
        if (lane === -1) lane = laneEnds.length;
        group.push({ item, lane });
        groupEnd = Math.max(groupEnd, item.end.getTime());
    }
    flush();
    return result;
};

/** One hour of the timeline: 48px at full size. In rem, so it shrinks with the text when the app is scaled down on a laptop. */
const HOUR_REM = 3;
const hoursTall = (n: number) => `${n * HOUR_REM}rem`;
/** The root font size as a share of 16px: below 1 when the app is scaled down on a laptop (src/styles/index.css). */
const remScale = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
/** Below this width the calendar switches to its compact layout: dots in the month, one day at a time in the week. */
const COMPACT_WIDTH = 640;
/** How many guest pictures the details panel shows before "+3". */
const MAX_GUEST_AVATARS = 5;
const VIEWS: { id: CalendarViewMode; label: string }[] = [
    { id: "month", label: "Month view" },
    { id: "week", label: "Week view" },
    { id: "day", label: "Day view" },
];

/**
 * A calendar that lays events out by month, week or day, for schedules, bookings and due dates.
 * The week and day timelines scroll, starting at the working day. It adapts to the space it is given: in a narrow container the month shows dots and the week shows one day at a time.
 * To pick a date, use `Calendar` or `DatePicker` instead.
 */
export const CalendarView = ({
    events,
    view: viewProp,
    defaultView = "month",
    onViewChange,
    date: dateProp,
    defaultDate,
    onDateChange,
    selectedEventId: selectedEventIdProp,
    defaultSelectedEventId = null,
    onSelectedEventChange,
    onEventPress,
    onDatePress,
    onAddEventPress,
    onSearchPress,
    onEventDuplicatePress,
    onEventEditPress,
    onEventDeletePress,
    renderEventDetails,
    firstDayOfWeek = "monday",
    maxEventsPerDay = 3,
    dayStartHour = 0,
    dayEndHour = 24,
    timelineHeight = 480,
    initialHour = 8,
    now: nowProp,
    "aria-label": ariaLabel = "Calendar",
    className,
}: CalendarViewProps) => {
    const { locale } = useLocale();
    const now = useMemo(() => nowProp ?? new Date(), [nowProp]);
    const today = useMemo(() => startOfDay(now), [now]);
    const [view, setView] = useControlledState<CalendarViewMode>(viewProp, defaultView, onViewChange);
    const [date, setDate] = useControlledState<Date>(dateProp, defaultDate ?? today, onDateChange);
    const [selectedEventId, setSelectedEventId] = useControlledState<string | null>(selectedEventIdProp, defaultSelectedEventId, onSelectedEventChange);
    // The day that holds keyboard focus inside the grid or the day strip. It follows `date` when the visible range changes.
    const [focusedDay, setFocusedDay] = useState<Date>(() => startOfDay(date));
    const moveFocus = useRef(false);
    const root = useRef<HTMLElement>(null);
    const scroller = useRef<HTMLDivElement>(null);
    const [isCompact, setIsCompact] = useState(false);
    const first = firstDayOfWeek === "sunday" ? 0 : 1;

    useEffect(() => {
        const element = root.current;
        if (!element || typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(([entry]) => setIsCompact(entry.contentRect.width < COMPACT_WIDTH * remScale()));
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    // Start the timeline at the working day rather than at midnight. Runs again when the view changes, since that mounts a new timeline.
    useEffect(() => {
        // A little above the hour, so its label is not cut off at the top edge.
        if (scroller.current) scroller.current.scrollTop = Math.max(0, ((initialHour - dayStartHour) * HOUR_REM * 16 - 12) * remScale());
    }, [view, isCompact, initialHour, dayStartHour]);

    const format = useMemo(
        () => ({
            month: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
            monthShort: new Intl.DateTimeFormat(locale, { month: "short" }),
            day: new Intl.DateTimeFormat(locale, { month: "long", day: "numeric", year: "numeric" }),
            weekdayLong: new Intl.DateTimeFormat(locale, { weekday: "long" }),
            weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
            weekdayNarrow: new Intl.DateTimeFormat(locale, { weekday: "narrow" }),
            full: new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric", year: "numeric" }),
            medium: new Intl.DateTimeFormat(locale, { weekday: "long", month: "short", day: "numeric", year: "numeric" }),
            range: new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" }),
            short: new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }),
            time: new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }),
            hour: new Intl.DateTimeFormat(locale, { hour: "numeric" }),
        }),
        [locale],
    );

    const placed = useMemo(() => events.map(place), [events]);
    const eventsOn = (day: Date) => placed.filter((p) => isOnDay(p, day)).sort(byStart);
    const week = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(date, first), i)), [date, first]);
    // Whole weeks covering the month: four to six rows, without a trailing row that belongs entirely to the next month.
    const monthDays = useMemo(() => {
        const start = startOfWeek(new Date(date.getFullYear(), date.getMonth(), 1), first);
        const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        const weeks = Math.ceil((Math.round((lastDay.getTime() - start.getTime()) / DAY) + 1) / 7);
        return Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i));
    }, [date, first]);
    // In the compact layout the week view shows one day at a time, like the day view, under a strip of the week's days.
    const showsOneDay = view === "day" || (view === "week" && isCompact);
    const timelineDays = showsOneDay ? [startOfDay(date)] : week;
    const rovingDays = view === "month" ? monthDays : week;

    // Keep the focused day inside what is shown.
    const visibleFocus = rovingDays.some((d) => isSameDay(d, focusedDay)) && (view !== "month" || focusedDay.getMonth() === date.getMonth()) ? focusedDay : startOfDay(date);
    useEffect(() => {
        if (!moveFocus.current) return;
        moveFocus.current = false;
        root.current?.querySelector<HTMLElement>(`[data-day="${key(visibleFocus)}"]`)?.focus();
    });

    const show = (next: Date) => {
        setDate(startOfDay(next));
        setFocusedDay(startOfDay(next));
    };
    const step = (direction: 1 | -1) => show(view === "month" ? addMonths(new Date(date.getFullYear(), date.getMonth(), 1), direction) : addDays(date, (view === "week" && !isCompact ? 7 : 1) * direction));
    const unit = view === "month" ? "month" : view === "week" && !isCompact ? "week" : "day";

    const focusDay = (next: Date) => {
        moveFocus.current = true;
        setFocusedDay(next);
        const outside = view === "month" ? next.getMonth() !== date.getMonth() || next.getFullYear() !== date.getFullYear() : !week.some((d) => isSameDay(d, next));
        // Where one day is shown at a time, moving between days in the strip also shows that day.
        if (outside || showsOneDay) setDate(next);
    };

    const pressDay = (day: Date) => {
        setFocusedDay(day);
        // In the compact month the pressed day's events are listed below the grid, so the day becomes the selected one.
        if (isCompact || showsOneDay) setDate(day);
        onDatePress?.(day);
    };

    const onDayKeyDown = (e: KeyboardEvent<HTMLElement>, day: Date) => {
        // Keys pressed on an event inside the day belong to that event.
        if (e.target !== e.currentTarget) return;
        const weekStart = startOfWeek(day, first);
        const moves: Record<string, Date | undefined> = {
            ArrowLeft: addDays(day, -1),
            ArrowRight: addDays(day, 1),
            ArrowUp: view === "month" ? addDays(day, -7) : undefined,
            ArrowDown: view === "month" ? addDays(day, 7) : undefined,
            Home: weekStart,
            End: addDays(weekStart, 6),
            PageUp: view === "month" ? addMonths(day, -1) : addDays(day, -7),
            PageDown: view === "month" ? addMonths(day, 1) : addDays(day, 7),
        };
        const next = moves[e.key];
        if (next) {
            e.preventDefault();
            focusDay(next);
        } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            pressDay(day);
        }
    };

    const pressEvent = (event: CalendarViewEvent) => {
        setSelectedEventId(event.id);
        onEventPress?.(event);
    };

    const timeRange = (p: Placed) => (p.isAllDay ? "All day" : `${format.time.format(p.start)} – ${format.time.format(p.end)}`);
    const eventLabel = (p: Placed) => (p.isAllDay ? `${p.event.title}, all day` : `${p.event.title}, ${format.time.format(p.start)} to ${format.time.format(p.end)}`);
    const dayLabel = (day: Date, count: number) => `${format.full.format(day)}${isSameDay(day, today) ? ", today" : ""}, ${count === 0 ? "no events" : count === 1 ? "1 event" : `${count} events`}`;

    const title = view === "day" || (isCompact && view === "week") ? format.day.format(date) : format.month.format(view === "week" ? week[0] : date);
    const subtitle =
        view === "month"
            ? `${format.range.format(new Date(date.getFullYear(), date.getMonth(), 1))} – ${format.range.format(new Date(date.getFullYear(), date.getMonth() + 1, 0))}`
            : showsOneDay
              ? format.weekdayLong.format(date)
              : `${format.range.format(week[0])} – ${format.range.format(week[6])}`;

    /** An event as one line: title on the left, time on the right. Used in the month grid, the all-day row and the compact day list. */
    const chip = (p: Placed, tabbable: boolean, isFaded = false) => (
        <button
            type="button"
            tabIndex={tabbable ? 0 : -1}
            aria-label={eventLabel(p)}
            data-event={p.event.id}
            onClick={(e) => {
                e.stopPropagation();
                pressEvent(p.event);
            }}
            className={cx(
                "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1 text-left text-xs ring-1 ring-inset transition duration-fast",
                COLORS[p.event.color ?? "brand"].chip,
                isFaded && "opacity-60",
                focusRing,
            )}
        >
            <span className="truncate font-semibold">{p.event.title}</span>
            {!p.isAllDay && <span className="shrink-0 tabular-nums opacity-80">{format.time.format(p.start)}</span>}
        </button>
    );

    const dayNumber = (day: Date, isMuted: boolean) => (
        <span className={cx("flex size-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums", isSameDay(day, today) ? "bg-brand-solid text-white" : isMuted ? "text-quaternary" : "text-secondary")}>{day.getDate()}</span>
    );

    /* ---------- header ---------- */

    const header = (
        <header className={cx("flex border-b border-secondary px-4 py-3", isCompact ? "flex-col gap-3" : "flex-wrap items-center gap-3")}>
            <div className="flex min-w-0 flex-1 items-center gap-3">
                {!isCompact && (
                    <div aria-hidden="true" className="flex w-12 shrink-0 flex-col overflow-hidden rounded-lg text-center ring-1 ring-secondary">
                        <span className="bg-secondary py-0.5 text-xs font-semibold text-quaternary uppercase">{format.monthShort.format(date)}</span>
                        <span className="py-0.5 text-md font-bold text-brand-secondary tabular-nums">{date.getDate()}</span>
                    </div>
                )}
                <div className="flex min-w-0 flex-col">
                    <div className="flex items-center gap-2">
                        <h2 aria-live="polite" className="truncate text-lg font-semibold text-primary">
                            {title}
                        </h2>
                        <Badge size="sm" color="gray" variant="modern">
                            Week {weekNumber(showsOneDay || view === "month" ? date : week[0])}
                        </Badge>
                    </div>
                    <p className="truncate text-sm text-tertiary">{subtitle}</p>
                </div>
            </div>

            <div className="flex items-center gap-3">
                {onSearchPress && !isCompact && <ButtonUtility variant="tertiary" size="sm" icon={Search} tooltip="Search events" onPress={onSearchPress} />}
                {!isCompact && nav()}
                <Select
                    aria-label="View"
                    size="sm"
                    className={isCompact ? "min-w-0 flex-1" : "w-36"}
                    items={VIEWS}
                    selectedKey={view}
                    onSelectionChange={(next) => next && setView(next as CalendarViewMode)}
                >
                    {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                </Select>
                {onAddEventPress && (
                    <Button variant="primary" size="sm" iconLeading={Plus} onPress={onAddEventPress}>
                        Add event
                    </Button>
                )}
                {onSearchPress && isCompact && <ButtonUtility variant="tertiary" size="sm" icon={Search} tooltip="Search events" onPress={onSearchPress} />}
            </div>
            {isCompact && nav()}
        </header>
    );

    /** Previous, Today and Next as one joined control. */
    function nav() {
        const item = cx("flex cursor-pointer items-center justify-center bg-primary px-2.5 py-2 text-sm font-semibold text-secondary transition duration-fast hover:bg-primary_hover hover:text-secondary_hover", focusRing, "focus-visible:z-1");
        return (
            <div role="group" aria-label="Move through the calendar" className={cx("flex divide-x divide-border-primary overflow-hidden rounded-lg shadow-xs ring-1 ring-primary ring-inset", isCompact && "w-full")}>
                <AriaButton aria-label={`Previous ${unit}`} onPress={() => step(-1)} className={item}>
                    <ArrowLeft aria-hidden="true" className="size-4 text-fg-quaternary" />
                </AriaButton>
                <AriaButton onPress={() => show(today)} className={cx(item, "px-3.5", isCompact && "flex-1")}>
                    Today
                </AriaButton>
                <AriaButton aria-label={`Next ${unit}`} onPress={() => step(1)} className={item}>
                    <ArrowRight aria-hidden="true" className="size-4 text-fg-quaternary" />
                </AriaButton>
            </div>
        );
    }

    /* ---------- month ---------- */

    const month = (
        <>
            <div role="grid" aria-label={title} className="flex flex-col">
                <div role="row" className="grid grid-cols-7 border-b border-secondary bg-secondary">
                    {monthDays.slice(0, 7).map((day) => (
                        <div key={key(day)} role="columnheader" aria-label={format.weekdayLong.format(day)} className={cx("py-2 text-xs font-semibold text-tertiary", isCompact ? "text-center" : "px-3")}>
                            {isCompact ? format.weekdayNarrow.format(day) : format.weekday.format(day)}
                        </div>
                    ))}
                </div>
                {Array.from({ length: monthDays.length / 7 }, (_, row) => (
                    <div key={row} role="row" className="grid grid-cols-7 border-b border-secondary last:border-b-0">
                        {monthDays.slice(row * 7, row * 7 + 7).map((day) => {
                            const list = eventsOn(day);
                            const shown = list.length > maxEventsPerDay ? list.slice(0, maxEventsPerDay) : list;
                            const hidden = list.length - shown.length;
                            const isFocused = isSameDay(day, visibleFocus);
                            const isOutside = day.getMonth() !== date.getMonth();
                            const isSelected = isCompact && isSameDay(day, date);
                            return (
                                <div
                                    key={key(day)}
                                    role="gridcell"
                                    tabIndex={isFocused ? 0 : -1}
                                    data-day={key(day)}
                                    aria-label={dayLabel(day, list.length)}
                                    aria-current={isSameDay(day, today) ? "date" : undefined}
                                    aria-selected={isCompact ? isSelected : undefined}
                                    onKeyDown={(e) => onDayKeyDown(e, day)}
                                    onFocus={(e) => e.target === e.currentTarget && !isFocused && setFocusedDay(day)}
                                    onClick={() => pressDay(day)}
                                    className={cx(
                                        "flex min-w-0 flex-col gap-1 border-r border-secondary last:border-r-0",
                                        isCompact ? "min-h-16 cursor-pointer items-center p-1" : "min-h-28 p-1.5",
                                        isOutside ? "bg-secondary" : "bg-primary",
                                        isSelected && "bg-brand-primary_alt",
                                        !isCompact && onDatePress && "cursor-pointer hover:bg-primary_hover",
                                        focusRing,
                                        "focus-visible:-outline-offset-2",
                                    )}
                                >
                                    <span className={cx(!isCompact && "self-start")}>{dayNumber(day, isOutside)}</span>
                                    {isCompact
                                        ? list.length > 0 && (
                                              <span aria-hidden="true" className="flex flex-wrap items-center justify-center gap-0.5">
                                                  {list.slice(0, 3).map((p) => (
                                                      <span key={p.event.id} className={cx("size-1.5 rounded-full", COLORS[p.event.color ?? "brand"].dot, isOutside && "opacity-60")} />
                                                  ))}
                                                  {list.length > 3 && <span className="w-full text-center text-xs leading-4 font-medium text-tertiary">+{list.length - 3}</span>}
                                              </span>
                                          )
                                        : shown.length > 0 && (
                                              <ul className="flex flex-col gap-1">
                                                  {shown.map((p) => (
                                                      <li key={p.event.id}>{chip(p, isFocused, isOutside)}</li>
                                                  ))}
                                              </ul>
                                          )}
                                    {!isCompact && hidden > 0 && (
                                        <button
                                            type="button"
                                            tabIndex={isFocused ? 0 : -1}
                                            aria-label={`Show all ${list.length} events on ${format.short.format(day)} in the day view`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                show(day);
                                                setView("day");
                                            }}
                                            className={cx("cursor-pointer self-start rounded px-2 text-xs font-semibold text-tertiary hover:text-secondary", focusRing)}
                                        >
                                            {hidden} more…
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
            {isCompact && (
                <section aria-label={`Events on ${format.full.format(date)}`} className="flex flex-col gap-2 border-t border-secondary p-4">
                    <h3 className="text-sm font-semibold text-primary">{format.medium.format(date)}</h3>
                    {eventsOn(date).length === 0 ? (
                        <p className="text-sm text-tertiary">No events.</p>
                    ) : (
                        <ul className="flex flex-col gap-1.5">
                            {eventsOn(date).map((p) => (
                                <li key={p.event.id}>{chip(p, true)}</li>
                            ))}
                        </ul>
                    )}
                </section>
            )}
        </>
    );

    /* ---------- week and day ---------- */

    const columns = showsOneDay ? "grid-cols-[4rem_minmax(0,1fr)]" : "grid-cols-[4rem_repeat(7,minmax(0,1fr))]";
    const hours = dayEndHour - dayStartHour;
    const nowOffset = (now.getTime() - new Date(today.getFullYear(), today.getMonth(), today.getDate(), dayStartHour).getTime()) / HOUR;
    const showsNow = timelineDays.some((d) => isSameDay(d, today)) && nowOffset >= 0 && nowOffset <= hours;

    /** The week's days as buttons: column headings in the week view, a strip for picking the day where one day is shown. */
    const dayStrip = (isPicker: boolean) => (
        <div role="group" aria-label="Days" className={cx("grid border-b border-secondary bg-secondary", isPicker ? "grid-cols-7" : columns)}>
            {!isPicker && <span />}
            {week.map((day) => {
                const isFocused = isSameDay(day, visibleFocus);
                const isSelected = isPicker && isSameDay(day, date);
                return (
                    <button
                        key={key(day)}
                        type="button"
                        tabIndex={isFocused ? 0 : -1}
                        data-day={key(day)}
                        aria-label={dayLabel(day, eventsOn(day).length)}
                        aria-current={isSameDay(day, today) ? "date" : undefined}
                        aria-pressed={isPicker ? isSelected : undefined}
                        onKeyDown={(e) => onDayKeyDown(e, day)}
                        onFocus={() => !isFocused && setFocusedDay(day)}
                        onClick={() => pressDay(day)}
                        className={cx(
                            "flex items-center text-xs font-semibold text-tertiary",
                            isPicker ? "cursor-pointer flex-col gap-0.5 py-2 hover:bg-secondary_hover" : "gap-2 border-l border-secondary px-3 py-2 text-left",
                            !isPicker && onDatePress && "cursor-pointer hover:bg-secondary_hover",
                            isSelected && "bg-primary",
                            focusRing,
                            "focus-visible:-outline-offset-2",
                        )}
                    >
                        {isPicker ? format.weekdayNarrow.format(day) : format.weekday.format(day)}
                        {dayNumber(day, false)}
                    </button>
                );
            })}
        </div>
    );

    const timeline = (
        // The scrolling part. It can take focus so the keyboard can scroll it even on a day with no events.
        <div ref={scroller} role="group" aria-label="Timeline" tabIndex={0} style={{ maxHeight: `${timelineHeight / 16}rem` }} className={cx("min-w-0 flex-1 overflow-y-auto", focusRing, "focus-visible:-outline-offset-2")}>
            {/* The days and all-day events stay in place while the hours scroll under them. */}
            <div className="sticky top-0 z-10 bg-primary">
            {(view === "week" || isCompact) && dayStrip(showsOneDay)}
            {timelineDays.some((day) => eventsOn(day).some((p) => p.isAllDay)) && (
                <div className={cx("grid border-b border-secondary", columns)}>
                    <span className="px-2 py-2 text-right text-xs text-quaternary">All day</span>
                    {timelineDays.map((day) => (
                        <ul key={key(day)} aria-label={`All-day events, ${format.full.format(day)}`} className="flex min-w-0 flex-col gap-1 border-l border-secondary p-1.5">
                            {eventsOn(day)
                                .filter((p) => p.isAllDay)
                                .map((p) => (
                                    <li key={p.event.id}>{chip(p, true)}</li>
                                ))}
                        </ul>
                    ))}
                </div>
            )}
            </div>

            <div className={cx("relative grid", columns)}>
                <div aria-hidden="true" className="flex flex-col">
                    {Array.from({ length: hours }, (_, i) => (
                        <span key={i} style={{ height: hoursTall(1) }} className="-translate-y-2 px-2 text-right text-xs text-quaternary tabular-nums first:invisible">
                            {format.hour.format(new Date(2000, 0, 1, dayStartHour + i))}
                        </span>
                    ))}
                </div>
                {timelineDays.map((day) => {
                    const rangeStart = new Date(day.getFullYear(), day.getMonth(), day.getDate(), dayStartHour).getTime();
                    const rangeEnd = new Date(day.getFullYear(), day.getMonth(), day.getDate(), dayEndHour).getTime();
                    const timed = eventsOn(day).filter((p) => !p.isAllDay && p.end.getTime() > rangeStart && p.start.getTime() < rangeEnd);
                    return (
                        <ul
                            key={key(day)}
                            aria-label={`Events, ${format.full.format(day)}`}
                            style={{ height: hoursTall(hours), backgroundSize: `100% ${hoursTall(1)}` }}
                            className="relative min-w-0 border-l border-secondary bg-[linear-gradient(to_bottom,var(--color-border-secondary)_1px,transparent_1px)]"
                        >
                            {layOut(timed).map(({ item, lane, lanes }) => {
                                const top = (Math.max(item.start.getTime(), rangeStart) - rangeStart) / HOUR;
                                const bottom = (Math.min(item.end.getTime(), rangeEnd) - rangeStart) / HOUR;
                                // Under 45 minutes there is room for one line only.
                                const isShort = bottom - top < 0.75;
                                return (
                                    <li key={item.event.id} className="absolute p-px" style={{ top: hoursTall(top), height: hoursTall(Math.max(bottom - top, 0.5)), left: `${(lane / lanes) * 100}%`, width: `${100 / lanes}%` }}>
                                        <button
                                            type="button"
                                            aria-label={eventLabel(item)}
                                            aria-pressed={view === "day" && !isCompact ? selectedEventId === item.event.id : undefined}
                                            data-event={item.event.id}
                                            onClick={() => pressEvent(item.event)}
                                            className={cx(
                                                "flex size-full cursor-pointer overflow-hidden rounded-md px-2 text-left text-xs ring-1 ring-inset transition duration-fast",
                                                isShort ? "items-center gap-2 py-0.5" : "flex-col py-1.5",
                                                COLORS[item.event.color ?? "brand"].chip,
                                                focusRing,
                                            )}
                                        >
                                            <span className="truncate font-semibold">{item.event.title}</span>
                                            <span className="truncate tabular-nums opacity-80">{format.time.format(item.start)}</span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    );
                })}
                {showsNow && (
                    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 flex items-center" style={{ top: hoursTall(nowOffset), transform: "translateY(-50%)" }}>
                        <span className="w-16 shrink-0 bg-primary pr-2 text-right text-xs font-semibold whitespace-nowrap text-brand-secondary tabular-nums">{format.time.format(now)}</span>
                        <span className="-ml-1 size-2 shrink-0 rounded-full bg-fg-brand-primary" />
                        <span className="h-px flex-1 bg-fg-brand-primary" />
                    </div>
                )}
            </div>
        </div>
    );

    /* ---------- details panel (day view) ---------- */

    const selected = placed.find((p) => p.event.id === selectedEventId);

    /** Guests as a row of pictures, with a line that counts the answers in words. */
    const guestList = (guests: CalendarViewGuest[]) => {
        const count = (status: CalendarViewGuest["status"]) => guests.filter((g) => (g.status ?? "awaiting") === status).length;
        const answers = [
            [count("yes"), "yes"],
            [count("maybe"), "maybe"],
            [count("no"), "no"],
            [count("awaiting"), "awaiting"],
        ] as const;
        const shown = guests.slice(0, MAX_GUEST_AVATARS);
        return (
            <div className="flex flex-col gap-2">
                <ul aria-label="Guests" className="flex items-center -space-x-1.5">
                    {shown.map((guest) => (
                        <li key={guest.name} className="rounded-full ring-2 ring-bg-primary">
                            <Avatar
                                size="sm"
                                src={guest.avatarUrl}
                                alt=""
                                initials={guest.name
                                    .split(/\s+/)
                                    .slice(0, 2)
                                    .map((part) => part[0]?.toUpperCase() ?? "")
                                    .join("")}
                            />
                            <span className="sr-only">
                                {guest.name}, {guest.status ?? "awaiting"}
                            </span>
                        </li>
                    ))}
                    {guests.length > shown.length && (
                        <li className="flex size-8 items-center justify-center rounded-full bg-tertiary text-xs font-semibold text-tertiary ring-2 ring-bg-primary">
                            <span aria-hidden="true">+{guests.length - shown.length}</span>
                            <span className="sr-only">and {guests.length - shown.length} more</span>
                        </li>
                    )}
                </ul>
                <p className="text-sm text-tertiary">
                    <span className="font-semibold text-secondary">{guests.length === 1 ? "1 guest" : `${guests.length} guests`}</span>
                    {answers
                        .filter(([n]) => n > 0)
                        .map(([n, word]) => (
                            <span key={word}>
                                <span aria-hidden="true" className="mx-1.5 text-quaternary">
                                    ·
                                </span>
                                {n} {word}
                            </span>
                        ))}
                </p>
            </div>
        );
    };
    const details = (
        <aside aria-label="Selected day and event" className="flex w-80 shrink-0 flex-col overflow-y-auto border-l border-secondary">
            <div className="flex justify-center border-b border-secondary p-4">
                <Calendar key={key(date)} aria-label="Pick a day" firstDayOfWeek={firstDayOfWeek === "sunday" ? "sun" : "mon"} value={toCalendarDate(date)} onChange={(value) => show(new Date(value.year, value.month - 1, value.day))} highlightedDates={[toCalendarDate(today)]}>
                    {/* An empty child replaces Calendar's own date field and Today button: the header above already has Today. */}
                    <></>
                </Calendar>
            </div>
            {selected ? (
                <section aria-label="Event details" className="flex flex-col gap-4 p-4">
                    <div className="flex flex-col gap-2">
                        <div className="flex items-start justify-between gap-2">
                            <h3 className="min-w-0 text-md font-semibold text-primary">{selected.event.title}</h3>
                            {(onEventDuplicatePress || onEventEditPress || onEventDeletePress) && (
                                <div className="-my-1 -mr-1.5 flex shrink-0 items-center gap-0.5">
                                    {onEventDuplicatePress && <ButtonUtility variant="tertiary" size="xs" icon={Copy} tooltip="Duplicate event" onPress={() => onEventDuplicatePress(selected.event)} />}
                                    {onEventDeletePress && <ButtonUtility variant="tertiary" size="xs" icon={Trash} tooltip="Delete event" onPress={() => onEventDeletePress(selected.event)} />}
                                    {onEventEditPress && <ButtonUtility variant="tertiary" size="xs" icon={Pencil} tooltip="Edit event" onPress={() => onEventEditPress(selected.event)} />}
                                </div>
                            )}
                        </div>
                        <p className="flex items-center gap-2 text-sm text-tertiary">
                            <CalendarIcon aria-hidden="true" className="size-4 shrink-0 text-fg-quaternary" />
                            {format.medium.format(selected.start)}
                        </p>
                        <p className="flex items-center gap-2 text-sm text-tertiary">
                            <Clock aria-hidden="true" className="size-4 shrink-0 text-fg-quaternary" />
                            {timeRange(selected)}
                        </p>
                        {selected.event.reminder && (
                            <p className="flex items-center gap-2 text-sm text-tertiary">
                                <Bell aria-hidden="true" className="size-4 shrink-0 text-fg-quaternary" />
                                <span className="sr-only">Reminder:</span>
                                {selected.event.reminder}
                            </p>
                        )}
                    </div>
                    {selected.event.guests && selected.event.guests.length > 0 && guestList(selected.event.guests)}
                    {selected.event.description && (
                        <div className="flex flex-col gap-1">
                            <h4 className="flex items-center gap-2 text-sm font-semibold text-primary">
                                <TextAlignStart aria-hidden="true" className="size-4 shrink-0 text-fg-quaternary" />
                                About this event
                            </h4>
                            <p className="text-sm text-tertiary">{selected.event.description}</p>
                        </div>
                    )}
                    {renderEventDetails?.(selected.event)}
                </section>
            ) : (
                <p className="p-4 text-sm text-tertiary">Select an event to see its details.</p>
            )}
        </aside>
    );

    return (
        <section ref={root} aria-label={ariaLabel} data-compact={isCompact || undefined} className={cx("flex flex-col overflow-hidden rounded-xl bg-primary shadow-xs ring-1 ring-secondary", className)}>
            {header}
            {view === "month" ? (
                month
            ) : (
                <>
                    <div className="flex" style={{ maxHeight: `${timelineHeight / 16}rem` }}>
                        {timeline}
                        {view === "day" && !isCompact && details}
                    </div>
                </>
            )}
        </section>
    );
};
