import type { ReactElement, ReactNode } from "react";
import { useRef } from "react";
import { Dialog, DialogTrigger, Heading, OverlayArrow, Popover as AriaPopover, type PopoverProps as AriaPopoverProps } from "react-aria-components";
import { cx } from "@/utils/cx";

export interface PopoverProps {
    /** The element that opens the popover (usually a Button). */
    trigger: ReactElement;
    /** Heading at the top; also names the dialog for screen readers. */
    title?: ReactNode;
    /** The popover's content. */
    children: ReactNode;
    /** Where it opens relative to the trigger. Default `bottom start`. */
    placement?: AriaPopoverProps["placement"];
    /** Width: `sm` 240px, `md` (default) 320px, `lg` 400px. */
    size?: "sm" | "md" | "lg";
    /** Shows the small arrow pointing at the trigger. Default true. */
    isArrowVisible?: boolean;
    /** Open state (controlled). Pair with `onOpenChange`. */
    isOpen?: boolean;
    /** Open on first render (uncontrolled; useful for onboarding hints). */
    defaultOpen?: boolean;
    /** Called when it opens or closes. */
    onOpenChange?: (isOpen: boolean) => void;
    className?: string;
}

const WIDTH = { sm: "w-60", md: "w-80", lg: "w-100" };

/** Rich, interactive content anchored to a trigger: quick filters, inline forms, help with links. For plain labels use Tooltip. */
export const Popover = ({ trigger, title, children, placement = "bottom start", size = "md", isArrowVisible: arrow = true, isOpen, defaultOpen, onOpenChange, className }: PopoverProps) => {
    // Anchor to a wrapper so any trigger works, including components that don't forward refs.
    const anchor = useRef<HTMLSpanElement>(null);
    return (
        <DialogTrigger isOpen={isOpen} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
            <span ref={anchor} className="inline-flex">
                {trigger}
            </span>
            <AriaPopover
                triggerRef={anchor}
                placement={placement}
                offset={arrow ? 8 : 4}
                className={({ isEntering, isExiting }) =>
                    cx(
                        "z-dropdown max-w-[calc(100vw-2rem)] rounded-xl bg-primary p-4 shadow-lg ring-1 ring-secondary",
                        WIDTH[size],
                        isEntering && "duration-moderate ease-enter animate-in fade-in zoom-in-95",
                        isExiting && "duration-base ease-exit animate-out fade-out zoom-out-95",
                        className,
                    )
                }
            >
                {arrow && (
                    <OverlayArrow>
                        <svg width={12} height={12} viewBox="0 0 12 12" className="block fill-bg-primary stroke-border-secondary group-placement-bottom:rotate-180">
                            <path d="M0 0 L6 6 L12 0" />
                        </svg>
                    </OverlayArrow>
                )}
                <Dialog className="outline-none">
                    {title && (
                        <Heading slot="title" className="mb-1 text-sm font-semibold text-primary">
                            {title}
                        </Heading>
                    )}
                    <div className="text-sm text-tertiary">{children}</div>
                </Dialog>
            </AriaPopover>
        </DialogTrigger>
    );
};
