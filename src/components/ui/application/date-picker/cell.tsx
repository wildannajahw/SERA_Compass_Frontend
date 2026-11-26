import { getDayOfWeek, getLocalTimeZone, isToday } from "@internationalized/date";
import type { CalendarCellProps as AriaCalendarCellProps, CalendarCellRenderProps } from "react-aria-components";
import { CalendarCell as AriaCalendarCell, RangeCalendarContext, useLocale, useSlottedContext } from "react-aria-components";
import { cx } from "@/utils/cx";

interface CalendarCellProps extends AriaCalendarCellProps {
    /** Marks the cell as part of a range calendar. Detected from the surrounding range calendar, so it rarely needs setting. */
    isRangeCalendar?: boolean;
    /** Draws a small dot under the day number, for dates worth pointing out. */
    isHighlighted?: boolean;
    /** In a range calendar, keeps days from the neighbouring months visible instead of hiding them. */
    showOutOfRangeDates?: boolean;
}

/** The soft band that continues a selected range past the first or last day of a month. */
const RANGE_FADE = {
    towardNextMonth:
        "after:absolute after:inset-0 after:translate-x-full after:bg-gradient-to-l after:from-transparent after:to-bg-secondary in-[[role=gridcell]:last-child]:after:hidden",
    towardPreviousMonth:
        "after:absolute after:inset-0 after:-translate-x-full after:bg-gradient-to-r after:from-transparent after:to-bg-secondary in-[[role=gridcell]:first-child]:after:hidden",
};

/** One day in a `Calendar` or `RangeCalendar` grid. */
export const CalendarCell = ({ date, isHighlighted, showOutOfRangeDates = false, isRangeCalendar: _isRangeCalendar, ...cellProps }: CalendarCellProps) => {
    const { locale } = useLocale();
    const range = useSlottedContext(RangeCalendarContext);
    const inRangeCalendar = Boolean(range);

    const rangeStart = range?.value?.start;
    const rangeEnd = range?.value?.end;
    const startsBefore = rangeStart ? date.compare(rangeStart) > 0 : true;
    const endsAfter = rangeEnd ? date.compare(rangeEnd) < 0 : true;
    const withinRange = Boolean(rangeStart && rangeEnd && date.compare(rangeStart) >= 0 && date.compare(rangeEnd) <= 0);

    const weekdayIndex = getDayOfWeek(date, locale);
    const isMonthStart = date.day === 1;
    const isMonthEnd = date.day === date.calendar.getDaysInMonth(date);
    const isCurrentDay = isToday(date, getLocalTimeZone());

    const cellClass = (s: CalendarCellRenderProps) =>
        cx(
            "relative size-10 focus:outline-hidden",
            s.isFocusVisible ? "z-10" : "z-0",
            s.isDisabled ? "pointer-events-none" : "cursor-pointer",
            (s.isSelectionStart || weekdayIndex === 0) && "rounded-l-full",
            (s.isSelectionEnd || weekdayIndex === 6) && "rounded-r-full",
            ((withinRange && s.isDisabled) || (inRangeCalendar && s.isSelected)) && "bg-secondary",
            s.isOutsideMonth && "opacity-50",
            s.isOutsideMonth && inRangeCalendar && !showOutOfRangeDates && "hidden",
            inRangeCalendar && s.isSelected && isMonthEnd && endsAfter && RANGE_FADE.towardNextMonth,
            inRangeCalendar && s.isSelected && isMonthStart && startsBefore && RANGE_FADE.towardPreviousMonth,
        );

    return (
        <AriaCalendarCell {...cellProps} date={date} className={cellClass}>
            {(s) => {
                const isRangeEdge = s.isSelectionStart || s.isSelectionEnd;
                const isFilled = isRangeEdge || (s.isSelected && !s.isDisabled && !inRangeCalendar);

                return (
                    <div
                        className={cx(
                            "relative flex size-full items-center justify-center rounded-full text-sm text-secondary hover:text-secondary_hover",
                            s.isDisabled && "text-secondary/50",
                            s.isFocusVisible && "outline-2 outline-offset-2 outline-focus-ring",
                            s.isSelected && !s.isDisabled && inRangeCalendar && "font-medium",
                            isFilled && "bg-brand-solid font-medium text-white hover:bg-brand-solid_hover hover:text-white",
                            !s.isSelected && !s.isDisabled && "hover:bg-primary_hover hover:font-medium!",
                            !s.isSelected && isCurrentDay && "bg-secondary font-medium hover:bg-secondary_hover",
                        )}
                    >
                        {s.formattedDate}
                        {(isHighlighted || isCurrentDay) && (
                            <span
                                aria-hidden="true"
                                className={cx(
                                    "absolute bottom-1 left-1/2 block size-1.25 -translate-x-1/2 rounded-full",
                                    isFilled ? "bg-fg-white" : "bg-fg-brand-primary",
                                    s.isDisabled && "opacity-50",
                                )}
                            />
                        )}
                    </div>
                );
            }}
        </AriaCalendarCell>
    );
};
