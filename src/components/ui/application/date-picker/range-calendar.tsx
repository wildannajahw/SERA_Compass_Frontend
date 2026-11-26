import type { HTMLAttributes, PropsWithChildren, ReactElement } from "react";
import { useContext, useState } from "react";
import type { CalendarDate } from "@internationalized/date";
import { useDateFormatter } from "react-aria";
import type { RangeCalendarProps as AriaRangeCalendarProps, DateValue } from "react-aria-components";
import {
    CalendarGrid,
    CalendarGridBody,
    CalendarGridHeader,
    CalendarHeaderCell,
    RangeCalendar as AriaRangeCalendar,
    RangeCalendarContext,
    RangeCalendarStateContext,
    useSlottedContext,
} from "react-aria-components";
import type { ButtonProps } from "@/components/ui/base/buttons/button";
import { Button } from "@/components/ui/base/buttons/button";
import { InputDateBase } from "@/components/ui/base/input/input-date";
import { ChevronLeft, ChevronRight } from "@/components/ui/icons";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { cx } from "@/utils/cx";
import { CalendarCell } from "./cell";

type DateSpan = { start: DateValue; end: DateValue };

interface RangeCalendarContextProviderProps extends PropsWithChildren {
    /** The range the shared state starts with, taken from a standalone calendar's `defaultValue`. */
    initialValue?: DateSpan | null;
    /** The calendar's own `value` when it is controlled. Leave undefined to let the provider hold the range. */
    controlledValue?: DateSpan | null;
    /** Runs with the newly picked range, so a standalone calendar can pass it on to its `onChange`. */
    onValueChange?: (value: DateSpan | null) => void;
}

/** Holds the selected range and focused date for a range calendar, its date fields and its preset buttons. */
export const RangeCalendarContextProvider = ({ children, initialValue = null, controlledValue, onValueChange }: RangeCalendarContextProviderProps) => {
    const [heldValue, setHeldValue] = useState<DateSpan | null>(initialValue);
    const [focusedValue, onFocusChange] = useState<DateValue | undefined>((controlledValue ?? initialValue)?.start);
    const isControlled = controlledValue !== undefined;

    const onChange = (next: DateSpan | null) => {
        setHeldValue(next);
        onValueChange?.(next);
    };

    return (
        <RangeCalendarContext.Provider value={{ value: isControlled ? controlledValue : heldValue, onChange, focusedValue, onFocusChange }}>
            {children}
        </RangeCalendarContext.Provider>
    );
};

const isSameSpan = (a: Partial<DateSpan> | null | undefined, b: DateSpan) => a?.start?.compare(b.start) === 0 && a?.end?.compare(b.end) === 0;

interface RangePresetButtonProps extends HTMLAttributes<HTMLButtonElement> {
    /** The range this shortcut stands for. The button looks selected while the calendar's range matches it. */
    value: { start: DateValue; end: DateValue };
}

/** A shortcut in the list beside a range calendar, such as "Last week". */
export const RangePresetButton = ({ value, className, children, ...buttonProps }: RangePresetButtonProps) => {
    const calendar = useSlottedContext(RangeCalendarContext);
    const isCurrent = isSameSpan(calendar?.value, value);

    return (
        <button
            {...buttonProps}
            className={cx(
                "cursor-pointer rounded-md px-3 py-2 text-left text-sm font-medium outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2 focus-visible:outline-offset-2",
                isCurrent ? "bg-secondary text-secondary_hover hover:bg-secondary_hover" : "text-secondary hover:bg-primary_hover hover:text-secondary_hover",
                className,
            )}
        >
            {children}
        </button>
    );
};

/** A compact link-style shortcut shown above the grid, where the side list has no room. */
const InlinePreset = ({ value, children, ...buttonProps }: Omit<ButtonProps, "value" | "slot" | "size" | "color" | "onClick"> & { value: DateSpan }) => {
    const calendar = useContext(RangeCalendarStateContext);

    const apply = () => {
        calendar?.setValue(value);
        calendar?.setFocusedDate(value.start as CalendarDate);
    };

    return (
        <Button {...buttonProps} slot={null} size="sm" variant="link" onClick={apply}>
            {children}
        </Button>
    );
};

/** The month and year of the first or last visible month. */
const MonthTitle = ({ month }: { month: "first" | "last" }) => {
    const calendar = useContext(RangeCalendarStateContext);
    if (!calendar) throw new Error("The month title of a RangeCalendar can only be rendered inside the RangeCalendar.");

    const edge = month === "first" ? calendar.visibleRange.start : calendar.visibleRange.end;
    const monthFormat = useDateFormatter({ month: "long", year: "numeric", calendar: edge.calendar.identifier, timeZone: calendar.timeZone });

    return (
        <h2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-sm font-semibold text-fg-secondary">
            {monthFormat.format(edge.toDate(calendar.timeZone))}
        </h2>
    );
};

const StepButton = ({ to }: { to: "previous" | "next" }) => (
    <Button slot={to} iconLeading={to === "previous" ? ChevronLeft : ChevronRight} size="sm" variant="tertiary" className="size-8" />
);

const RangeDash = () => <div className="text-md text-quaternary">–</div>;

/** One month of days. `monthOffset` picks which visible month it shows. */
const MonthGrid = ({ monthOffset = 0, renderDay }: { monthOffset?: number; renderDay: (date: CalendarDate) => ReactElement }) => (
    <CalendarGrid weekdayStyle="short" offset={monthOffset ? { months: monthOffset } : undefined} className="w-max">
        <CalendarGridHeader>
            {(weekday) => (
                <CalendarHeaderCell className="border-b-4 border-transparent p-0">
                    <div className="flex size-10 items-center justify-center text-sm font-medium text-secondary">{weekday.slice(0, 2)}</div>
                </CalendarHeaderCell>
            )}
        </CalendarGridHeader>
        <CalendarGridBody className="[&_td]:p-0 [&_tr]:border-b-4 [&_tr]:border-transparent [&_tr:last-of-type]:border-none">
            {renderDay}
        </CalendarGridBody>
    </CalendarGrid>
);

interface RangeCalendarProps extends AriaRangeCalendarProps<DateValue> {
    /** Dates that get a small dot under the day number, such as today. */
    highlightedDates?: DateValue[];
    /** Shortcuts shown as links above the grid on small screens (and on desktop with `isPresetsVisibleOnDesktop`). */
    presets?: Record<string, { label: string; value: { start: DateValue; end: DateValue } }>;
    /** Keeps days from the neighbouring months visible in the first month instead of hiding them. */
    isOutOfRangeVisible?: boolean;
    /** Shows the `presets` links on desktop too, where they are normally left to a side list. */
    isPresetsVisibleOnDesktop?: boolean;
}

/** A calendar for picking a start and end day. Shows two months from the `md` breakpoint up, one below it. */
export const RangeCalendar = ({
    presets,
    visibleDuration,
    highlightedDates,
    className,
    isOutOfRangeVisible = false,
    isPresetsVisibleOnDesktop = false,
    ...calendarProps
}: RangeCalendarProps) => {
    const isWide = useBreakpoint("md");
    const hasSharedState = Boolean(useSlottedContext(RangeCalendarContext));

    const monthCount = visibleDuration?.months || (isWide ? 2 : 1);
    const isSingleMonth = monthCount === 1;
    const hasSecondMonth = monthCount > 1;
    const inlinePresets = presets && (isPresetsVisibleOnDesktop || !isWide) ? Object.values(presets) : null;
    const isMarked = (date: DateValue) => highlightedDates?.some((marked) => date.compare(marked) === 0);

    const calendar = (
        <AriaRangeCalendar
            {...calendarProps}
            visibleDuration={{ months: monthCount }}
            className={(state) => cx("flex", typeof className === "function" ? className(state) : className)}
        >
            <section className="flex flex-col gap-3 px-6 py-5 md:gap-2">
                <header className={cx("relative flex items-center", isSingleMonth ? "justify-between" : "justify-start")}>
                    <StepButton to="previous" />
                    <MonthTitle month="first" />
                    {isSingleMonth && <StepButton to="next" />}
                </header>

                {!isWide && (
                    <div className="flex items-center gap-2 md:hidden">
                        <InputDateBase slot="start" size="sm" className="flex-1" />
                        <RangeDash />
                        <InputDateBase slot="end" size="sm" className="flex-1" />
                    </div>
                )}

                {inlinePresets && (
                    <div className="mt-1 flex justify-between gap-3 px-2">
                        {inlinePresets.map((item) => (
                            <InlinePreset key={item.label} value={item.value}>
                                {item.label}
                            </InlinePreset>
                        ))}
                    </div>
                )}

                <MonthGrid renderDay={(date) => <CalendarCell date={date} isHighlighted={isMarked(date)} showOutOfRangeDates={isOutOfRangeVisible} />} />
            </section>

            {hasSecondMonth && (
                <section className="flex flex-col gap-3 border-l border-secondary px-6 py-5">
                    <header className="relative flex items-center justify-end">
                        <MonthTitle month="last" />
                        <StepButton to="next" />
                    </header>

                    <MonthGrid monthOffset={1} renderDay={(date) => <CalendarCell date={date} isHighlighted={isMarked(date)} />} />
                </section>
            )}
        </AriaRangeCalendar>
    );

    // Inside a DateRangePicker (or a provider the caller set up) the state is already shared.
    if (hasSharedState) return calendar;

    // On its own, the calendar's value props feed a provider so the date fields and presets work too.
    const own = calendarProps as { value?: DateSpan | null; defaultValue?: DateSpan | null; onChange?: (value: DateSpan) => void };

    return (
        <RangeCalendarContextProvider
            initialValue={own.defaultValue ?? null}
            controlledValue={own.value}
            onValueChange={(next) => {
                if (next) own.onChange?.(next);
            }}
        >
            {calendar}
        </RangeCalendarContextProvider>
    );
};
