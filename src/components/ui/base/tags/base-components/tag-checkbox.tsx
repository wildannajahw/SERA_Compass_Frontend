import { cx } from "@/utils/cx";

type TagSize = "sm" | "md" | "lg";

interface TagCheckboxProps {
    /** The size of the box, matching the size of the tag it sits in. */
    size?: "sm" | "md" | "lg";
    /** Additional classes for the box. */
    className?: string;
    /** Draws the focus outline around the box. */
    isFocused?: boolean;
    /** Fills the box and shows the tick. */
    isSelected?: boolean;
    /** Dims the box and shows that it cannot be changed. */
    isDisabled?: boolean;
}

/** Box and tick dimensions for each size. */
const scale: Record<TagSize, { box: string; tick: string }> = {
    sm: { box: "size-3.5", tick: "size-2.5" },
    md: { box: "size-4", tick: "size-3" },
    lg: { box: "size-4.5", tick: "size-3.5" },
};

/**
 * The tick box shown at the start of a selectable tag. It only draws the state it is given:
 * the tag itself is what takes focus and handles selection.
 */
export const TagCheckbox = ({ className, isFocused, isSelected, isDisabled, size = "sm" }: TagCheckboxProps) => (
    <div
        className={cx(
            "flex cursor-pointer appearance-none items-center justify-center rounded bg-primary ring-1 ring-primary ring-inset",
            scale[size].box,
            isSelected && "bg-brand-solid ring-brand-solid",
            isDisabled && "cursor-not-allowed opacity-50",
            isDisabled && !isSelected && "bg-tertiary",
            isFocused && "outline-2 outline-offset-2 outline-focus-ring",
            className,
        )}
    >
        <svg
            aria-hidden="true"
            viewBox="0 0 14 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cx("pointer-events-none absolute text-fg-white transition-inherit-all", scale[size].tick, isSelected ? "opacity-100" : "opacity-0")}
        >
            <polyline points="2.333,7 5.25,9.917 11.667,3.5" />
        </svg>
    </div>
);
TagCheckbox.displayName = "TagCheckbox";
