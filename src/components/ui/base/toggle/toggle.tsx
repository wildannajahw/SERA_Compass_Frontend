import type { CSSProperties, MouseEvent, ReactNode } from "react";
import type { SwitchProps as AriaSwitchProps } from "react-aria-components";
import { Switch as AriaSwitch } from "react-aria-components";
import { cx } from "@/utils/cx";

type ToggleSize = "sm" | "md";

interface ToggleBaseProps {
    /** How big the track and knob are, and how far the knob travels when on. */
    size?: "sm" | "md";
    /** Uses the slim look: a shorter track with a bordered knob that reaches over its edges. */
    isSlim?: boolean;
    /** Extra classes for the track. */
    className?: string;
    /** Darkens the track of a toggle that is on, as the hover look. `Toggle` sets this for you from React Aria's state. */
    isHovered?: boolean;
    /** Shows the keyboard focus outline around the track. `Toggle` sets this for you. */
    isFocusVisible?: boolean;
    /** Shows the on look: a brand-coloured track with the knob on the right. `Toggle` sets this for you. */
    isSelected?: boolean;
    /** Shows the faded, not-allowed look. `Toggle` sets this for you. */
    isDisabled?: boolean;
}

/** Track dimensions. The regular track pads the knob by 2px; the slim track is as tall as the knob minus 4px, so the knob overhangs. */
const TRACK: Record<"regular" | "slim", Record<ToggleSize, string>> = {
    regular: { sm: "h-5 w-9 p-0.5", md: "h-6 w-11 p-0.5" },
    slim: { sm: "h-4 w-8", md: "h-5 w-10" },
};

/** Knob diameter and the distance it slides, which is the same as its diameter. */
const KNOB: Record<ToggleSize, { rest: string; on: string }> = {
    sm: { rest: "size-4", on: "translate-x-4" },
    md: { rest: "size-5", on: "translate-x-5" },
};

/** The knob slides a little slower than its colours change, so the movement reads as one gesture. */
const knobMotion: CSSProperties = {
    transition: "transform 0.15s ease-in-out, translate 0.15s ease-in-out, border-color 0.1s linear, background-color 0.1s linear",
};

const slimKnobBorder = (isSelected?: boolean, isHovered?: boolean) => {
    if (!isSelected) return "border-toggle-border";
    return isHovered ? "border-toggle-slim-border_pressed-hover" : "border-toggle-slim-border_pressed";
};

/** The track and knob on their own, with no behaviour. Use it inside controls that manage the on/off state themselves. */
export const ToggleBase = ({ className, isHovered, isDisabled, isFocusVisible, isSelected, isSlim, size = "sm" }: ToggleBaseProps) => {
    const trackFill = !isSelected ? "bg-tertiary" : isHovered ? "bg-brand-solid_hover" : "bg-brand-solid";
    const trackEdge = !isSlim ? "ring-[0.5px] ring-secondary" : isSelected ? "ring-1 ring-transparent" : "ring-1 ring-secondary";

    return (
        <div
            className={cx(
                "shrink-0 rounded-full outline-focus-ring transition duration-150 ease-linear ring-inset",
                TRACK[isSlim ? "slim" : "regular"][size],
                trackFill,
                trackEdge,
                isDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
                isFocusVisible && "outline-2 outline-offset-2",
                className,
            )}
        >
            <div
                style={knobMotion}
                className={cx(
                    "rounded-full bg-fg-white",
                    KNOB[size].rest,
                    isSelected && KNOB[size].on,
                    isSlim ? cx("border shadow-xs", slimKnobBorder(isSelected, isHovered)) : "shadow-sm",
                )}
            />
        </div>
    );
};

interface ToggleProps extends AriaSwitchProps {
    /** Sets the toggle size, the space between toggle and text, and the text size. */
    size?: "sm" | "md";
    /** Text shown next to the toggle. It names the switch for assistive technology, and clicking it flips the toggle. */
    label?: string;
    /** Helper text shown under the label. Clicking it does not flip the toggle. */
    hint?: ReactNode;
    /** Uses the slim look, with a shorter track and a bordered knob that reaches over its edges. */
    isSlim?: boolean;
}

/** Keeps a click on the hint from reaching the surrounding label. */
const swallowClick = (event: MouseEvent) => event.stopPropagation();

export const Toggle = ({ label, hint, className, size = "sm", isSlim, ...switchProps }: ToggleProps) => {
    const textSize = size === "md" ? "text-md" : "text-sm";

    return (
        <AriaSwitch
            {...switchProps}
            className={(renderProps) =>
                cx(
                    "relative flex w-max max-w-full items-start",
                    size === "md" ? "gap-3" : "gap-2",
                    renderProps.isDisabled && "cursor-not-allowed",
                    typeof className === "function" ? className(renderProps) : className,
                )
            }
        >
            {(renderProps) => (
                <>
                    <ToggleBase
                        size={size}
                        isSlim={isSlim}
                        isSelected={renderProps.isSelected}
                        isHovered={renderProps.isHovered}
                        isDisabled={renderProps.isDisabled}
                        isFocusVisible={renderProps.isFocusVisible}
                        className={isSlim ? "mt-0.5" : undefined}
                    />

                    {(label || hint) && (
                        <div className={cx("flex flex-col", size === "md" && "gap-0.5")}>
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
        </AriaSwitch>
    );
};
