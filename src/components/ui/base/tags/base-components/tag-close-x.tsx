import type { RefAttributes } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { X } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

type TagSize = "sm" | "md" | "lg";

interface TagCloseXProps extends AriaButtonProps, RefAttributes<HTMLButtonElement> {
    /** The size of the button, matching the size of the tag it sits in. */
    size?: "sm" | "md" | "lg";
    /** Additional classes for the button. */
    className?: string;
}

/** Padding and cross size per tag size. The stroke is set so the cross keeps the same weight at every size. */
const scale: Record<TagSize, { pad: string; cross: string }> = {
    sm: { pad: "p-0.5", cross: "size-2.5 stroke-[3.6px]" },
    md: { pad: "p-0.5", cross: "size-3 stroke-[2.86px]" },
    lg: { pad: "p-0.75", cross: "size-3.5 stroke-3" },
};

/** The small cross at the end of a tag. Inside a tag group that allows removing, it fills the tag's `remove` slot. */
export const TagCloseX = ({ size = "md", className, ...rest }: TagCloseXProps) => (
    <AriaButton
        slot="remove"
        aria-label="Remove this tag"
        className={cx(
            "flex cursor-pointer rounded-[3px] text-fg-quaternary transition duration-100 ease-linear",
            "hover:bg-primary_hover hover:text-fg-quaternary_hover disabled:cursor-not-allowed",
            "outline-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
            scale[size].pad,
            className,
        )}
        {...rest}
    >
        <X className={cx("transition-inherit-all", scale[size].cross)} />
    </AriaButton>
);
