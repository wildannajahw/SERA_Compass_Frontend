import type { FC, ReactNode } from "react";
import { isValidElement } from "react";
import { ArrowRight } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { isReactComponent } from "@/utils/is-react-component";

type Size = "md" | "lg";
type Color = "brand" | "accent" | "warning" | "error" | "gray" | "success";
type Align = "leading" | "trailing";
/** The look of the group: `tinted` fills it with the color, `modern` is white with a colored status dot. */
export type BadgeGroupVariant = "tinted" | "modern";

/**
 * What each color contributes. The `tinted` look uses `group` for the outer shape, `addonRing` for the border of
 * the inner pill and `icon` for the trailing icon; the `modern` look uses only `dot`.
 */
const palette: Record<Color, { group: string; addonRing: string; icon: string; dot: string }> = {
    brand: {
        group: "bg-brand-50 text-brand-700 ring-brand-200 hover:bg-brand-100",
        addonRing: "ring-brand-200",
        icon: "text-brand-500",
        dot: "bg-brand-500 outline-brand-100",
    },
    gray: {
        group: "bg-neutral-50 text-neutral-700 ring-neutral-200 hover:bg-neutral-100",
        addonRing: "ring-neutral-200",
        icon: "text-neutral-500",
        dot: "bg-neutral-500 outline-neutral-100",
    },
    accent: {
        group: "bg-accent-50 text-accent-700 ring-accent-200 hover:bg-accent-100",
        addonRing: "ring-accent-200",
        icon: "text-accent-500",
        dot: "bg-accent-500 outline-accent-100",
    },
    success: {
        group: "bg-success-50 text-success-700 ring-success-200 hover:bg-success-100",
        addonRing: "ring-success-200",
        icon: "text-success-500",
        dot: "bg-success-500 outline-success-100",
    },
    warning: {
        group: "bg-warning-50 text-warning-700 ring-warning-200 hover:bg-warning-100",
        addonRing: "ring-warning-200",
        icon: "text-warning-500",
        dot: "bg-warning-500 outline-warning-100",
    },
    error: {
        group: "bg-error-50 text-error-700 ring-error-200 hover:bg-error-100",
        addonRing: "ring-error-200",
        icon: "text-error-500",
        dot: "bg-error-500 outline-error-100",
    },
};

/** Spacing that depends on which side the addon is on and on the size. `modernAddon` replaces part of `addon` in the `modern` look. */
const spacing: Record<Align, Record<Size, { group: string; addon: string; modernAddon: string; icon: string; dot: string }>> = {
    leading: {
        md: { group: "py-1 pr-2 pl-1 text-xs font-medium", addon: "px-2 py-0.5", modernAddon: "gap-1 px-1.5", icon: "ml-1 size-4", dot: "" },
        lg: { group: "py-1 pr-2 pl-1 text-sm font-medium", addon: "px-2.5 py-0.5", modernAddon: "gap-1.5 px-2", icon: "ml-1 size-4", dot: "" },
    },
    trailing: {
        md: { group: "py-1 pr-1 pl-3 text-xs font-medium", addon: "py-0.5 pr-1.5 pl-2", modernAddon: "", icon: "ml-0.5 size-3 stroke-[3px]", dot: "mr-1.5" },
        lg: { group: "py-1 pr-1 pl-3 text-sm font-medium", addon: "py-0.5 pr-2 pl-2.5", modernAddon: "pr-1.5 pl-2", icon: "ml-1 size-3 stroke-[3px]", dot: "mr-2" },
    },
};

interface BadgeGroupProps {
    /** The main text, shown beside the addon. Without it the group closes up around the addon. */
    children?: string | ReactNode;
    /** The text inside the addon, the small pill at the start or end of the group (see `align`). */
    addonText: string;
    /** The size of the group: the padding and text size of the group, the addon and the icon. */
    size?: Size;
    /** The meaning of the group. The `tinted` look uses it for the background, text, border and icon; the `modern` look uses it for the status dot alone. */
    color: Color;
    /**
     * The look of the group. `tinted` has a tinted background and an addon with a border of its own; `modern` is white with a shadow and a colored status dot.
     * @default "tinted"
     */
    variant?: BadgeGroupVariant;
    /** The side the addon is on: `leading` (the default) puts it before the text, `trailing` after. */
    align?: Align;
    /** An icon, as a component or an element, at the end of the group. It goes inside the addon when `align="trailing"` and after the text otherwise. */
    iconTrailing?: FC<{ className?: string }> | ReactNode;
    /** Additional classes for the outermost element. */
    className?: string;
}

export const BadgeGroup = ({
    children,
    addonText,
    size = "md",
    color = "brand",
    variant = "tinted",
    align = "leading",
    className,
    iconTrailing = ArrowRight,
}: BadgeGroupProps) => {
    const isModern = variant === "modern";
    const isTrailing = align === "trailing";
    const hasText = Boolean(children);
    const tone = palette[color];
    const space = spacing[align][size];

    const groupClasses = cx(
        "inline-flex w-max cursor-pointer items-center transition duration-100 ease-linear ring-1 ring-inset",
        isModern ? "rounded-[10px] bg-primary text-secondary shadow-xs ring-primary hover:bg-secondary" : cx("rounded-full", tone.group),
        space.group,
        // The medium modern group with a trailing addon starts a little closer to the edge, next to its dot.
        isModern && isTrailing && size === "md" && "pl-2.5",
        // With nothing after a leading addon, the padding is even on both sides.
        !isTrailing && !hasText && !iconTrailing && "pr-1",
        className,
    );

    const addonClasses = cx(
        "items-center ring-1 ring-inset",
        isModern ? "flex rounded-md bg-primary shadow-xs ring-primary" : cx("inline-flex rounded-full bg-primary text-current", tone.addonRing),
        space.addon,
        isModern && space.modernAddon,
        hasText && (isTrailing ? "ml-2" : "mr-2"),
    );

    const dot = isModern ? <span className={cx("inline-block size-2 shrink-0 rounded-full outline-3 -outline-offset-1", space.dot, tone.dot)} /> : null;

    let icon: ReactNode = null;
    if (isReactComponent(iconTrailing)) {
        const Icon = iconTrailing;
        icon = <Icon className={cx(isModern ? "text-neutral-500" : tone.icon, space.icon)} />;
    } else if (isValidElement(iconTrailing)) {
        icon = iconTrailing;
    }

    return (
        <div className={groupClasses}>
            {isTrailing && dot}
            {isTrailing && children}
            <span className={addonClasses}>
                {!isTrailing && dot}
                {addonText}
                {isTrailing && icon}
            </span>
            {!isTrailing && children}
            {!isTrailing && icon}
        </div>
    );
};
