import { useMemo, useState } from "react";
import type { CalendarDate } from "@internationalized/date";
import { getLocalTimeZone, today } from "@internationalized/date";
import { useControlledState } from "@react-stately/utils";
import { useDateFormatter } from "react-aria";
import type { DateRangePickerProps as AriaDateRangePickerProps, DateValue, PopoverRenderProps } from "react-aria-components";
import { DateRangePicker as AriaDateRangePicker, Dialog, Group, Popover, useLocale } from "react-aria-components";
import { Button, type ButtonProps } from "@/components/ui/base/buttons/button";
import { InputDateBase } from "@/components/ui/base/input/input-date";
import { Calendar as CalendarIcon } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import type { DateRangePreset } from "./date-range-presets";
import { dateRangePresets } from "./date-range-presets";
import { RangeCalendar, RangePresetButton } from "./range-calendar";

interface DateRangePickerProps extends AriaDateRangePickerProps<DateValue> {
    /** Size of the button that shows the range and opens the calendar. */
    size?: ButtonProps["size"];
    /** Runs when Apply is pressed, just before the calendar closes. */
    onApply?: () => void;
    /** Runs when Cancel is pressed, just before the calendar closes. */
    onCancel?: () => void;
    /** Your own shortcut list for the side of the calendar, in place of the built-in one. For example `defaultDateRangePresets`. */
    presets?: DateRangePreset[];
}

/** Everything since the start of 2000, for the built-in "All time" shortcut. */
const allTime: DateRangePreset = {
    id: "all-time",
    label: "All time",
    getRange: (day) => ({ start: day.set({ year: 2000, month: 1, day: 1 }), end: day }),
};

/** The side list shown when no `presets` are passed. */
const BUILT_IN_SIDE_LIST: DateRangePreset[] = [
    dateRangePresets.today,
    dateRangePresets.yesterday,
    dateRangePresets.thisWeek,
    dateRangePresets.lastWeek,
    dateRangePresets.thisMonth,
    dateRangePresets.lastMonth,
    dateRangePresets.thisYear,
    dateRangePresets.lastYear,
    allTime,
];

/** The few shortcuts that fit above the grid on a small screen. */
const COMPACT_LIST = { lastWeek: dateRangePresets.lastWeek, lastMonth: dateRangePresets.lastMonth, lastYear: dateRangePresets.lastYear };

const resolve = (preset: DateRangePreset, day: CalendarDate, locale: string) => ({ label: preset.label, value: preset.getRange(day, locale) });

const popoverMotion = ({ isEntering, isExiting }: PopoverRenderProps) =>
    cx(
        "origin-(--trigger-anchor-point) will-change-transform",
        isEntering &&
            "duration-150 ease-out animate-in fade-in placement-right:slide-in-from-left-0.5 placement-top:slide-in-from-bottom-0.5 placement-bottom:slide-in-from-top-0.5",
        isExiting &&
            "duration-100 ease-in animate-out fade-out placement-right:slide-out-to-left-0.5 placement-top:slide-out-to-bottom-0.5 placement-bottom:slide-out-to-top-0.5",
    );

/** A button that shows the chosen date range and opens a two-month calendar with shortcuts to change it. */
export const DateRangePicker = ({ value: valueProp, defaultValue, onChange, onApply, onCancel, size = "sm", presets, ...pickerProps }: DateRangePickerProps) => {
    const { locale } = useLocale();
    const [value, setValue] = useControlledState(valueProp, defaultValue || null, onChange);
    const [focusedValue, setFocusedValue] = useState<DateValue | null>(null);

    const dateFormat = useDateFormatter({ day: "numeric", month: "short", year: "numeric" });
    const timeZone = getLocalTimeZone();
    const describe = (date: DateValue | null | undefined) => (date ? dateFormat.format(date.toDate(timeZone)) : "Select date");

    const { sideList, compactList, currentDay } = useMemo(() => {
        const day = today(getLocalTimeZone());
        return {
            currentDay: day,
            sideList: (presets ?? BUILT_IN_SIDE_LIST).map((preset) => resolve(preset, day, locale)),
            compactList: {
                lastWeek: resolve(COMPACT_LIST.lastWeek, day, locale),
                lastMonth: resolve(COMPACT_LIST.lastMonth, day, locale),
                lastYear: resolve(COMPACT_LIST.lastYear, day, locale),
            },
        };
    }, [presets, locale]);

    return (
        <AriaDateRangePicker aria-label="Date range picker" shouldCloseOnSelect={false} {...pickerProps} value={value} onChange={setValue}>
            <Group>
                {({ isInvalid }) => (
                    <Button size={size} variant="secondary" iconLeading={CalendarIcon} className={cx(isInvalid && "ring-error_subtle outline-error")}>
                        {value ? `${describe(value.start)} – ${describe(value.end)}` : <span className="text-placeholder">Select dates</span>}
                    </Button>
                )}
            </Group>

            <Popover placement="bottom right" offset={8} className={popoverMotion}>
                <Dialog aria-label="Date range picker" className="flex rounded-2xl bg-primary shadow-xl ring ring-secondary_alt focus:outline-hidden">
                    {({ close }) => {
                        const finish = (callback?: () => void) => () => {
                            callback?.();
                            close();
                        };

                        return (
                            <>
                                <div className="hidden w-38 flex-col gap-0.5 border-r border-solid border-secondary p-3 lg:flex">
                                    {sideList.map((item) => (
                                        <RangePresetButton
                                            key={item.label}
                                            value={item.value}
                                            onClick={() => {
                                                setValue(item.value);
                                                setFocusedValue(item.value.start);
                                            }}
                                        >
                                            {item.label}
                                        </RangePresetButton>
                                    ))}
                                </div>

                                <div className="flex flex-col">
                                    <RangeCalendar focusedValue={focusedValue} onFocusChange={setFocusedValue} highlightedDates={[currentDay]} presets={compactList} />

                                    <footer className="flex justify-between gap-3 border-t border-secondary p-4">
                                        <div className="hidden items-center gap-2 md:flex">
                                            <InputDateBase slot="start" size="sm" />
                                            <div className="text-md text-quaternary">–</div>
                                            <InputDateBase slot="end" size="sm" />
                                        </div>
                                        <div className="grid w-full grid-cols-2 gap-3 md:flex md:w-auto">
                                            <Button size="sm" variant="secondary" onClick={finish(onCancel)}>
                                                Cancel
                                            </Button>
                                            <Button size="sm" variant="primary" onClick={finish(onApply)}>
                                                Apply
                                            </Button>
                                        </div>
                                    </footer>
                                </div>
                            </>
                        );
                    }}
                </Dialog>
            </Popover>
        </AriaDateRangePicker>
    );
};
