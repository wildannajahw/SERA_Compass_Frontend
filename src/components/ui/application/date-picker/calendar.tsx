import type { PropsWithChildren, ReactNode } from "react";
import { useContext, useState } from "react";
import { getLocalTimeZone, today } from "@internationalized/date";
import type { CalendarProps as AriaCalendarProps, DateValue } from "react-aria-components";
import {
    Calendar as AriaCalendar,
    CalendarContext,
    CalendarGrid,
    CalendarGridBody,
    CalendarGridHeader,
    CalendarHeaderCell,
    CalendarStateContext,
    Heading,
    useSlottedContext,
} from "react-aria-components";
import { Button } from "@/components/ui/base/buttons/button";
import { InputDateBase } from "@/components/ui/base/input/input-date";
import { ChevronLeft, ChevronRight } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { CalendarCell } from "./cell";

type SingleDate = DateValue | null;

interface CalendarContextProviderProps extends PropsWithChildren {
    /** The date the shared state starts with, taken from a standalone calendar's `defaultValue`. */
    initialValue?: DateValue | null;
    /** The calendar's own `value` when it is controlled. Leave undefined to let the provider hold the date. */
    controlledValue?: DateValue | null;
    /** Runs with the newly picked date, so a standalone calendar can pass it on to its `onChange`. */
    onValueChange?: (value: DateValue | null) => void;
}

/** Holds the selected and focused date for a calendar, its date field and its Today button, so they stay in step. */
export const CalendarContextProvider = ({ children, initialValue = null, controlledValue, onValueChange }: CalendarContextProviderProps) => {
    const [heldValue, setHeldValue] = useState<SingleDate>(initialValue);
    const [focusedValue, onFocusChange] = useState<DateValue | undefined>(controlledValue ?? initialValue ?? undefined);
    const isControlled = controlledValue !== undefined;

    // The context accepts a list for multi-select calendars. This one picks a single day, so only the first entry counts.
    const onChange = (picked: DateValue | readonly DateValue[] | null) => {
        const next: SingleDate = Array.isArray(picked) ? ((picked as readonly DateValue[])[0] ?? null) : (picked as SingleDate);
        setHeldValue(next);
        onValueChange?.(next);
    };

    return (
        <CalendarContext.Provider value={{ value: isControlled ? controlledValue : heldValue, onChange, focusedValue, onFocusChange }}>
            {children}
        </CalendarContext.Provider>
    );
};

/** Jumps the selection and the visible month to the current day. */
const TodayButton = () => {
    const calendar = useContext(CalendarStateContext);

    const selectToday = () => {
        const now = today(getLocalTimeZone());
        calendar?.setValue(now);
        calendar?.setFocusedDate(now);
    };

    return (
        <Button slot={null} size="sm" variant="secondary" onClick={selectToday}>
            Today
        </Button>
    );
};

const DateFieldRow = () => (
    <div className="flex gap-3">
        <InputDateBase aria-label="Date" size="sm" className="flex-1" />
        <TodayButton />
    </div>
);

interface CalendarProps extends AriaCalendarProps<DateValue> {
    /** Dates that get a small dot under the day number, such as today or days with events. */
    highlightedDates?: DateValue[];
    /**
     * Shown between the month header and the day grid. Without it, the calendar shows
     * a date field and a Today button there.
     */
    children?: ReactNode;
}

/** A one-month calendar for picking a single day. Works on its own or inside a `DatePicker`. */
export const Calendar = ({ highlightedDates, className, children, ...calendarProps }: CalendarProps) => {
    const hasSharedState = Boolean(useSlottedContext(CalendarContext));
    const isMarked = (date: DateValue) => highlightedDates?.some((marked) => date.compare(marked) === 0);

    const calendar = (
        <AriaCalendar {...calendarProps} className={(state) => cx("flex flex-col gap-3", typeof className === "function" ? className(state) : className)}>
            <header className="flex items-center justify-between">
                <Button slot="previous" iconLeading={ChevronLeft} size="sm" variant="tertiary" className="size-8" />
                <Heading className="text-sm font-semibold text-fg-secondary" />
                <Button slot="next" iconLeading={ChevronRight} size="sm" variant="tertiary" className="size-8" />
            </header>

            {children || <DateFieldRow />}

            <CalendarGrid weekdayStyle="short" className="w-max">
                <CalendarGridHeader className="border-b-4 border-transparent">
                    {(weekday) => (
                        <CalendarHeaderCell className="p-0">
                            <div className="flex size-10 items-center justify-center text-sm font-medium text-secondary">{weekday.slice(0, 2)}</div>
                        </CalendarHeaderCell>
                    )}
                </CalendarGridHeader>
                <CalendarGridBody className="[&_td]:p-0 [&_tr]:border-b-4 [&_tr]:border-transparent [&_tr:last-of-type]:border-none">
                    {(date) => <CalendarCell date={date} isHighlighted={isMarked(date)} />}
                </CalendarGridBody>
            </CalendarGrid>
        </AriaCalendar>
    );

    // Inside a DatePicker (or a provider the caller set up) the state is already shared.
    if (hasSharedState) return calendar;

    // On its own, the calendar's value props feed a provider so the date field and Today button work too.
    const own = calendarProps as { value?: SingleDate; defaultValue?: SingleDate; onChange?: (value: DateValue) => void };

    return (
        <CalendarContextProvider
            initialValue={own.defaultValue ?? null}
            controlledValue={own.value}
            onValueChange={(next) => {
                if (next) own.onChange?.(next);
            }}
        >
            {calendar}
        </CalendarContextProvider>
    );
};
