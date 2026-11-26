import { getLocalTimeZone, today } from "@internationalized/date";
import { useControlledState } from "@react-stately/utils";
import { useDateFormatter } from "react-aria";
import type { DatePickerProps as AriaDatePickerProps, DateValue, PopoverRenderProps } from "react-aria-components";
import { DatePicker as AriaDatePicker, Dialog, Group, Popover } from "react-aria-components";
import { Button, type ButtonProps } from "@/components/ui/base/buttons/button";
import { Calendar as CalendarIcon } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { Calendar } from "./calendar";

interface DatePickerProps extends AriaDatePickerProps<DateValue> {
    /** Runs when Apply is pressed, just before the calendar closes. */
    onApply?: () => void;
    /** Runs when Cancel is pressed, just before the calendar closes. */
    onCancel?: () => void;
    /** Size of the button that shows the date and opens the calendar. */
    size?: ButtonProps["size"];
}

const popoverMotion = ({ isEntering, isExiting }: PopoverRenderProps) =>
    cx(
        "origin-(--trigger-anchor-point) will-change-transform",
        isEntering &&
            "duration-150 ease-out animate-in fade-in placement-right:slide-in-from-left-0.5 placement-top:slide-in-from-bottom-0.5 placement-bottom:slide-in-from-top-0.5",
        isExiting &&
            "duration-100 ease-in animate-out fade-out placement-right:slide-out-to-left-0.5 placement-top:slide-out-to-bottom-0.5 placement-bottom:slide-out-to-top-0.5",
    );

/** A button that shows the chosen day and opens a calendar to change it. */
export const DatePicker = ({ value: valueProp, defaultValue, onChange, onApply, onCancel, size = "sm", ...pickerProps }: DatePickerProps) => {
    const [value, setValue] = useControlledState(valueProp, defaultValue || null, onChange);
    const dateFormat = useDateFormatter({ day: "numeric", month: "short", year: "numeric" });
    const timeZone = getLocalTimeZone();
    const triggerText = value ? dateFormat.format(value.toDate(timeZone)) : "Select date";

    return (
        <AriaDatePicker aria-label="Date picker" shouldCloseOnSelect={false} {...pickerProps} value={value} onChange={setValue}>
            <Group>
                {({ isInvalid }) => (
                    <Button size={size} variant="secondary" iconLeading={CalendarIcon} className={cx(isInvalid && "ring-error_subtle outline-error")}>
                        {triggerText}
                    </Button>
                )}
            </Group>

            <Popover placement="bottom right" offset={8} className={popoverMotion}>
                <Dialog aria-label="Date picker" className="rounded-2xl bg-primary shadow-xl ring ring-secondary_alt">
                    {({ close }) => {
                        const finish = (callback?: () => void) => () => {
                            callback?.();
                            close();
                        };

                        return (
                            <>
                                <div className="flex px-6 py-5">
                                    <Calendar highlightedDates={[today(timeZone)]} />
                                </div>
                                <footer className="grid grid-cols-2 gap-3 border-t border-secondary p-4">
                                    <Button size="md" variant="secondary" onClick={finish(onCancel)}>
                                        Cancel
                                    </Button>
                                    <Button size="md" variant="primary" onClick={finish(onApply)}>
                                        Apply
                                    </Button>
                                </footer>
                            </>
                        );
                    }}
                </Dialog>
            </Popover>
        </AriaDatePicker>
    );
};
