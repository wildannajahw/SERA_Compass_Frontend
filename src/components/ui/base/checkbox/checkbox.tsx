import type { MouseEvent, ReactNode, Ref } from "react";
import { Checkbox as AriaCheckbox, type CheckboxProps as AriaCheckboxProps } from "react-aria-components";
import { cx } from "@/utils/cx";

type CheckboxSize = "sm" | "md";

export interface CheckboxBaseProps {
    /** How big the box is. `md` is a little larger, with rounder corners and larger marks. */
    size?: "sm" | "md";
    /** Extra classes for the box itself. */
    className?: string;
    /** Shows the keyboard focus outline around the box. `Checkbox` sets this for you from React Aria's state. */
    isFocusVisible?: boolean;
    /** Shows the checked look: a brand-coloured box with a tick. `Checkbox` sets this for you. */
    isSelected?: boolean;
    /** Shows the faded, not-allowed look. `Checkbox` sets this for you. */
    isDisabled?: boolean;
    /** Shows the mixed look: a brand-coloured box with a dash. The dash wins over the tick when both this and `isSelected` are set. `Checkbox` sets this for you. */
    isIndeterminate?: boolean;
}

/** The two marks share one stroke style and one 14 by 14 drawing area. */
const Mark = ({ kind, isShown, className }: { kind: "tick" | "dash"; isShown: boolean; className: string }) => (
    <svg
        aria-hidden="true"
        viewBox="0 0 14 14"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cx("pointer-events-none absolute text-fg-white transition-inherit-all", isShown ? "opacity-100" : "opacity-0", className)}
    >
        {kind === "tick" ? <polyline points="11.6666,3.5 5.24992,9.91667 2.33325,7" /> : <line x1="2.91675" y1="7" x2="11.0834" y2="7" />}
    </svg>
);

/** The box on its own, with no behaviour. Use it inside other controls (menu items, table rows) that manage selection themselves. */
export const CheckboxBase = ({ className, isSelected, isDisabled, isIndeterminate, size = "sm", isFocusVisible = false }: CheckboxBaseProps) => {
    const isFilled = Boolean(isSelected || isIndeterminate);
    const isLarge = size === "md";

    return (
        <div
            className={cx(
                "relative flex shrink-0 appearance-none items-center justify-center ring-1 ring-inset",
                isLarge ? "size-5 rounded-md" : "size-4 rounded",
                isFilled ? "bg-brand-solid ring-brand-solid" : isDisabled ? "bg-tertiary ring-primary" : "bg-primary ring-primary",
                isDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
                isFocusVisible && "outline-2 outline-offset-2 outline-focus-ring",
                className,
            )}
        >
            <Mark kind="dash" isShown={Boolean(isIndeterminate)} className={isLarge ? "size-3.5" : "h-3 w-2.5"} />
            <Mark kind="tick" isShown={Boolean(isSelected) && !isIndeterminate} className={isLarge ? "size-3.5" : "size-3"} />
        </div>
    );
};
CheckboxBase.displayName = "CheckboxBase";

interface CheckboxProps extends AriaCheckboxProps {
    /** Ref to the label element that wraps the box and its text. */
    ref?: Ref<HTMLLabelElement>;
    /** Sets the box size, the space between box and text, and the text size. */
    size?: "sm" | "md";
    /** Text shown next to the box. It names the checkbox for assistive technology, and clicking it toggles the checkbox. */
    label?: ReactNode;
    /** Helper text shown under the label. Clicking it does not toggle the checkbox. */
    hint?: ReactNode;
}

const TEXT_SIZE: Record<CheckboxSize, string> = { sm: "text-sm", md: "text-md" };

/** Keeps a click on the hint from reaching the surrounding label, so reading it never changes the value. */
const swallowClick = (event: MouseEvent) => event.stopPropagation();

export const Checkbox = ({ label, hint, size = "sm", className, ...checkboxProps }: CheckboxProps) => {
    const hasText = Boolean(label || hint);

    return (
        <AriaCheckbox
            {...checkboxProps}
            className={(renderProps) =>
                cx(
                    "relative flex items-start",
                    size === "md" ? "gap-3" : "gap-2",
                    renderProps.isDisabled && "cursor-not-allowed",
                    typeof className === "function" ? className(renderProps) : className,
                )
            }
        >
            {(renderProps) => (
                <>
                    <CheckboxBase
                        size={size}
                        isSelected={renderProps.isSelected}
                        isIndeterminate={renderProps.isIndeterminate}
                        isDisabled={renderProps.isDisabled}
                        isFocusVisible={renderProps.isFocusVisible}
                        className={hasText ? "mt-0.5" : undefined}
                    />
                    {hasText && (
                        <div className={cx("inline-flex flex-col", size === "md" && "gap-0.5")}>
                            {label && <p className={cx("font-medium text-secondary select-none", TEXT_SIZE[size])}>{label}</p>}
                            {hint && (
                                <span className={cx("text-tertiary", TEXT_SIZE[size])} onClick={swallowClick}>
                                    {hint}
                                </span>
                            )}
                        </div>
                    )}
                </>
            )}
        </AriaCheckbox>
    );
};
Checkbox.displayName = "Checkbox";
