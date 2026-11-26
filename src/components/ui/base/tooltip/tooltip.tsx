import type { ReactNode } from "react";
import type {
    ButtonProps as AriaButtonProps,
    TooltipProps as AriaTooltipProps,
    TooltipTriggerComponentProps as AriaTooltipTriggerComponentProps,
} from "react-aria-components";
import { Button as AriaButton, OverlayArrow as AriaOverlayArrow, Tooltip as AriaTooltip, TooltipTrigger as AriaTooltipTrigger } from "react-aria-components";
import { cx } from "@/utils/cx";

export interface TooltipProps extends AriaTooltipTriggerComponentProps, Omit<AriaTooltipProps, "children"> {
    /**
     * The main line of the tooltip.
     */
    title: ReactNode;
    /**
     * A second, quieter line under the title.
     */
    description?: ReactNode;
    /**
     * Adds a small arrow that points at the trigger.
     *
     * @default false
     */
    isArrowVisible?: boolean;
    /**
     * How long to wait, in milliseconds, before the tooltip opens.
     *
     * @default 300
     */
    delay?: number;
}

/**
 * A tooltip aligned to one end of its trigger is nudged past that end, so its body reads as balanced
 * against a small trigger. The value is the nudge in pixels.
 */
const edgeNudge: Record<string, number> = {
    "top left": -12,
    "top end": -12,
    "bottom left": -12,
    "bottom end": -12,
    "top right": 12,
    "top start": 12,
    "bottom right": 12,
    "bottom start": 12,
};

// The bubble fades and scales in, sliding a short way from the side of the trigger, and leaves the same way.
const enterMotion = cx(
    "ease-out animate-in fade-in zoom-in-95",
    "in-placement-top:slide-in-from-bottom-0.5 in-placement-bottom:slide-in-from-top-0.5",
    "in-placement-left:slide-in-from-right-0.5 in-placement-right:slide-in-from-left-0.5",
);
const exitMotion = cx(
    "ease-in animate-out fade-out zoom-out-95",
    "in-placement-top:slide-out-to-bottom-0.5 in-placement-bottom:slide-out-to-top-0.5",
    "in-placement-left:slide-out-to-right-0.5 in-placement-right:slide-out-to-left-0.5",
);

/** The arrow, drawn pointing down and turned to face the trigger. */
const Arrow = () => (
    <AriaOverlayArrow>
        <svg
            viewBox="0 0 100 100"
            className="size-2.5 fill-bg-primary-solid in-placement-top:rotate-0 in-placement-right:rotate-90 in-placement-bottom:rotate-180 in-placement-left:-rotate-90"
        >
            <path d="M0,0 L35.858,35.858 Q50,50 64.142,35.858 L100,0 Z" />
        </svg>
    </AriaOverlayArrow>
);

export const Tooltip = ({
    title,
    description,
    children,
    isArrowVisible = false,
    delay = 300,
    closeDelay = 0,
    trigger,
    isDisabled,
    isOpen,
    defaultOpen,
    offset = 6,
    crossOffset,
    placement = "top",
    onOpenChange,
    ...overlayProps
}: TooltipProps) => {
    const hasDescription = Boolean(description);

    return (
        <AriaTooltipTrigger
            trigger={trigger}
            delay={delay}
            closeDelay={closeDelay}
            isDisabled={isDisabled}
            isOpen={isOpen}
            defaultOpen={defaultOpen}
            onOpenChange={onOpenChange}
        >
            {children}

            <AriaTooltip
                {...overlayProps}
                placement={placement}
                offset={offset}
                crossOffset={crossOffset ?? edgeNudge[placement] ?? 0}
                className={({ isEntering, isExiting }) => cx(isEntering && "ease-out animate-in", isExiting && "ease-in animate-out")}
            >
                {({ isEntering, isExiting }) => (
                    <div
                        className={cx(
                            "z-50 flex max-w-xs origin-(--trigger-anchor-point) flex-col items-start gap-1 rounded-lg bg-primary-solid px-3 shadow-lg will-change-transform",
                            hasDescription ? "py-3" : "py-2",
                            isEntering && enterMotion,
                            isExiting && exitMotion,
                        )}
                    >
                        <span className="text-xs font-semibold text-white">{title}</span>
                        {hasDescription && <span className="text-xs font-medium text-tooltip-supporting-text">{description}</span>}
                        {isArrowVisible && <Arrow />}
                    </div>
                )}
            </AriaTooltip>
        </AriaTooltipTrigger>
    );
};

type TooltipTriggerProps = AriaButtonProps;

/** A bare, unstyled button for content that cannot take focus by itself (an icon, a piece of text) but needs a tooltip. */
export const TooltipTrigger = ({ children, className, ...rest }: TooltipTriggerProps) => (
    <AriaButton {...rest} className={(renderProps) => cx("h-max w-max outline-hidden", typeof className === "function" ? className(renderProps) : className)}>
        {children}
    </AriaButton>
);
