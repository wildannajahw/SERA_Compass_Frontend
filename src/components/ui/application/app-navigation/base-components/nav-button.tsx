import type { FC, MouseEventHandler, ReactNode } from "react";
import { Pressable } from "react-aria-components";
import { Tooltip } from "@/components/ui/base/tooltip/tooltip";
import { focusRing } from "@/components/ui/compass/focus";
import { cx } from "@/utils/cx";

interface NavButtonProps {
    /** Whether the group this button belongs to is expanded. Accepted for parity with the list rows; it does not change the look. */
    open?: boolean;
    /** Where the button leads. */
    href?: string;
    /** Name of the destination. It is the accessible name and the tooltip text, which matters most when only an icon shows. */
    label?: string;
    /** Icon drawn in the button. */
    icon?: FC<{ className?: string }>;
    /** Marks the button as the page the person is on. */
    current?: boolean;
    /** Called when the button is clicked. */
    onClick?: MouseEventHandler;
    /** Extra classes for the button. */
    className?: string;
    /** Side of the button the tooltip opens on. Default: `right`. */
    tooltipPlacement?: "top" | "right" | "bottom" | "left";
    /** Visible text. Leave it out for a square, icon-only button. */
    children?: ReactNode;
}

const BUTTON = cx(
    "group/item relative flex w-full cursor-pointer items-center justify-center gap-1 rounded-md bg-primary transition duration-100 ease-linear select-none hover:bg-primary_hover focus-visible:z-10",
    focusRing,
);

export const NavButton = ({ current, label, href, icon: Glyph, className, tooltipPlacement = "right", onClick, children }: NavButtonProps) => {
    const hasText = Boolean(children);

    return (
        <Tooltip title={label} placement={tooltipPlacement} isDisabled={!label}>
            <Pressable>
                <a
                    href={href}
                    aria-label={label}
                    onClick={onClick}
                    className={cx(BUTTON, current && "bg-secondary hover:bg-secondary_hover", hasText ? "px-2 py-1.5" : "size-9", className)}
                >
                    {Glyph && (
                        <Glyph
                            aria-hidden="true"
                            className={cx(
                                "size-5 shrink-0 text-fg-quaternary transition-inherit-all group-hover/item:text-fg-quaternary_hover",
                                current && "text-fg-quaternary_hover",
                            )}
                        />
                    )}

                    {hasText && (
                        <span
                            className={cx(
                                "px-0.5 text-sm font-semibold transition duration-100 ease-linear group-hover/item:text-secondary_hover",
                                current && "text-secondary_hover",
                            )}
                        >
                            {children}
                        </span>
                    )}
                </a>
            </Pressable>
        </Tooltip>
    );
};
