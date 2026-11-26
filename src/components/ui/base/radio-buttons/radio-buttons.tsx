import { type MouseEvent, type ReactNode, type Ref, createContext, useContext, useMemo } from "react";
import {
    Radio as AriaRadio,
    RadioGroup as AriaRadioGroup,
    type RadioGroupProps as AriaRadioGroupProps,
    type RadioProps as AriaRadioProps,
} from "react-aria-components";
import { cx } from "@/utils/cx";

export interface RadioGroupContextType {
    /** Size shared by every `RadioButton` in the group. It overrides a `size` set on a single radio. */
    size?: "sm" | "md";
}

/** Lets a group hand its size down to the radios inside it. */
const GroupSizeContext = createContext<RadioGroupContextType | null>(null);

export interface RadioButtonBaseProps {
    /** How big the circle and its inner dot are. */
    size?: "sm" | "md";
    /** Extra classes for the circle itself. */
    className?: string;
    /** Shows the keyboard focus outline around the circle. `RadioButton` sets this for you from React Aria's state. */
    isFocusVisible?: boolean;
    /** Shows the chosen look: a brand-coloured circle with a dot in the middle. `RadioButton` sets this for you. */
    isSelected?: boolean;
    /** Shows the faded, not-allowed look. `RadioButton` sets this for you. */
    isDisabled?: boolean;
}

/** The circle on its own, with no behaviour. Use it inside controls that manage selection themselves. */
export const RadioButtonBase = ({ className, isFocusVisible, isSelected, isDisabled, size = "sm" }: RadioButtonBaseProps) => {
    const isLarge = size === "md";

    return (
        <div
            className={cx(
                "flex shrink-0 appearance-none items-center justify-center rounded-full ring-1 ring-inset",
                isLarge ? "size-5" : "size-4",
                isSelected ? "bg-brand-solid ring-brand-solid" : isDisabled ? "bg-tertiary ring-primary" : "bg-primary ring-primary",
                isDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
                isFocusVisible && "outline-2 outline-offset-2 outline-focus-ring",
                className,
            )}
        >
            <span
                className={cx(
                    "block rounded-full bg-fg-white transition-inherit-all",
                    isLarge ? "size-2" : "size-1.5",
                    isSelected ? "opacity-100" : "opacity-0",
                )}
            />
        </div>
    );
};
RadioButtonBase.displayName = "RadioButtonBase";

interface RadioButtonProps extends AriaRadioProps {
    /** Sets the circle size, the space between circle and text, and the text size. A surrounding `RadioGroup` size takes over when present. */
    size?: "sm" | "md";
    /** Text shown next to the circle. It names the radio for assistive technology, and clicking it selects the radio. */
    label?: ReactNode;
    /** Helper text shown under the label. Clicking it does not select the radio. */
    hint?: ReactNode;
    /** Ref to the label element that wraps the circle and its text. */
    ref?: Ref<HTMLLabelElement>;
}

/** Keeps a click on the hint from reaching the surrounding label. */
const swallowClick = (event: MouseEvent) => event.stopPropagation();

export const RadioButton = ({ label, hint, className, size: ownSize = "sm", ...radioProps }: RadioButtonProps) => {
    const group = useContext(GroupSizeContext);
    const size = group?.size ?? ownSize;
    const textSize = size === "md" ? "text-md" : "text-sm";
    const hasText = Boolean(label || hint);

    return (
        <AriaRadio
            {...radioProps}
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
                    <RadioButtonBase
                        size={size}
                        isSelected={renderProps.isSelected}
                        isDisabled={renderProps.isDisabled}
                        isFocusVisible={renderProps.isFocusVisible}
                        className={hasText ? "mt-0.5" : undefined}
                    />
                    {hasText && (
                        <div className={cx("inline-flex flex-col", size === "md" && "gap-0.5")}>
                            {label && <p className={cx("font-medium text-secondary select-none", textSize)}>{label}</p>}
                            {hint && (
                                <span className={cx("text-tertiary", textSize)} onClick={swallowClick}>
                                    {hint}
                                </span>
                            )}
                        </div>
                    )}
                </>
            )}
        </AriaRadio>
    );
};
RadioButton.displayName = "RadioButton";

interface RadioGroupProps extends RadioGroupContextType, AriaRadioGroupProps {
    /** The `RadioButton` elements in the group. They stack in a column. */
    children: ReactNode;
    /** Extra classes for the wrapper that lays the radios out. */
    className?: string;
}

export const RadioGroup = ({ children, className, size = "sm", ...groupProps }: RadioGroupProps) => {
    const shared = useMemo<RadioGroupContextType>(() => ({ size }), [size]);

    return (
        <GroupSizeContext.Provider value={shared}>
            <AriaRadioGroup {...groupProps} className={cx("flex flex-col gap-4", className)}>
                {children}
            </AriaRadioGroup>
        </GroupSizeContext.Provider>
    );
};
