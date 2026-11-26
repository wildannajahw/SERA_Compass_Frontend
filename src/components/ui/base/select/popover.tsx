import type { RefAttributes } from "react";
import type { PopoverProps as AriaPopoverProps, PopoverRenderProps } from "react-aria-components";
import { Popover as AriaPopover } from "react-aria-components";
import { cx } from "@/utils/cx";

interface PopoverProps extends AriaPopoverProps, RefAttributes<HTMLElement> {
    /** Sets the tallest the dropdown may grow before its list scrolls: 14rem for `sm`, 16rem for `md`, 20rem for `lg`. */
    size: "sm" | "md" | "lg";
}

const HEIGHT_LIMIT: Record<PopoverProps["size"], string> = { sm: "max-h-56!", md: "max-h-64!", lg: "max-h-80!" };

/** The dropdown fades in while sliding a couple of pixels away from its trigger, and leaves the same way, a little faster. */
const motion = ({ isEntering, isExiting }: PopoverRenderProps) => {
    if (isEntering) {
        return "duration-150 ease-out animate-in fade-in placement-right:slide-in-from-left-0.5 placement-top:slide-in-from-bottom-0.5 placement-bottom:slide-in-from-top-0.5";
    }
    if (isExiting) {
        return "duration-100 ease-in animate-out fade-out placement-right:slide-out-to-left-0.5 placement-top:slide-out-to-bottom-0.5 placement-bottom:slide-out-to-top-0.5";
    }
    return undefined;
};

/** The dropdown surface used by `Select`, `ComboBox` and `TagSelect`. It opens below its trigger and matches the trigger's width. */
export const Popover = ({ size, className, ...popoverProps }: PopoverProps) => (
    <AriaPopover
        placement="bottom"
        containerPadding={0}
        offset={4}
        {...popoverProps}
        className={(renderProps) =>
            cx(
                "w-(--trigger-width) origin-(--trigger-anchor-point) overflow-x-hidden overflow-y-auto rounded-lg bg-primary py-1 shadow-lg ring-1 ring-secondary_alt outline-hidden will-change-transform",
                motion(renderProps),
                HEIGHT_LIMIT[size],
                typeof className === "function" ? className(renderProps) : className,
            )
        }
    />
);
