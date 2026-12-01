import type { MouseEventHandler, ReactNode } from "react";
import { Dot } from "@/components/ui/foundations/dot-icon";
import { X } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import type { BadgeColors, BadgeTypes, BadgeVariant, FlagTypes, IconComponentType, Sizes } from "./badge-types";
import { variantToType } from "./badge-types";

/**
 * The tinted palette of the `pill` and `rounded` looks. For each color: `root` paints the badge, `addon` tints
 * what sits beside the label (a dot or an icon), and `addonButton` styles the small button inside the badge.
 */
export const filledColors: Record<BadgeColors, { root: string; addon: string; addonButton: string }> = {
    gray: {
        root: "bg-neutral-50 text-neutral-700 ring-neutral-200",
        addon: "text-neutral-500",
        addonButton: "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-500",
    },
    brand: {
        root: "bg-brand-50 text-brand-700 ring-brand-200",
        addon: "text-brand-500",
        addonButton: "text-brand-400 hover:bg-brand-100 hover:text-brand-500",
    },
    accent: {
        root: "bg-accent-50 text-accent-700 ring-accent-200",
        addon: "text-accent-500",
        addonButton: "text-accent-400 hover:bg-accent-100 hover:text-accent-500",
    },
    success: {
        root: "bg-success-50 text-success-700 ring-success-200",
        addon: "text-success-500",
        addonButton: "text-success-400 hover:bg-success-100 hover:text-success-500",
    },
    warning: {
        root: "bg-warning-50 text-warning-700 ring-warning-200",
        addon: "text-warning-500",
        addonButton: "text-warning-400 hover:bg-warning-100 hover:text-warning-500",
    },
    error: {
        root: "bg-error-50 text-error-700 ring-error-200",
        addon: "text-error-500",
        addonButton: "text-error-400 hover:bg-error-100 hover:text-error-500",
    },
};

/** The colors a look offers to a badge that is tinted as a whole. `modern` stays neutral, so it has gray only. */
export type BadgeColor<T extends BadgeTypes> = T extends "modern" ? "gray" : BadgeColors;
/** The colors a look offers to a badge whose dot or icon carries the color. Every look has all of them. */
type BadgeAddonColor<T extends BadgeTypes> = T extends BadgeTypes ? BadgeColors : never;

const outline = "flex size-max items-center whitespace-nowrap ring-1 ring-inset";
const modernSurface = "bg-primary text-secondary shadow-xs ring-primary";

/**
 * Works out the classes for a badge.
 * A `modern` badge is always a neutral surface. When `tintsAddon` is set, its dot or icon still takes the color;
 * otherwise everything inside it is gray. A color the palette does not have is treated as gray.
 */
const paint = (variant: BadgeVariant | undefined, color: string, tintsAddon = false) => {
    const kind: BadgeTypes = variantToType[variant ?? "pill"];
    const tint = (filledColors as Record<string, (typeof filledColors)[BadgeColors]>)[color] ?? filledColors.gray;
    const isPill = kind === "pill-color";

    if (kind === "modern") {
        return {
            isPill,
            shell: cx(outline, "rounded-md"),
            root: modernSurface,
            addon: (tintsAddon ? tint : filledColors.gray).addon,
            addonButton: filledColors.gray.addonButton,
        };
    }

    return { isPill, shell: cx(outline, isPill ? "rounded-full" : "rounded-md"), root: tint.root, addon: tint.addon, addonButton: tint.addonButton };
};

/** Text size and vertical padding per size, the same for every badge that holds text. */
const text: Record<Sizes, string> = {
    sm: "py-0.5 text-xs font-medium",
    md: "py-0.5 text-sm font-medium",
    lg: "py-1 text-sm font-medium",
};

/** Horizontal spacing for one kind of badge, per size: first for the pill shape, then for the rectangular shapes. */
type Spacing = Record<Sizes, readonly [pill: string, box: string]>;

/** Puts together the size classes. The large rectangular badge has slightly rounder corners. */
const measure = (spacing: Spacing, size: Sizes, isPill: boolean, hasText = true) =>
    cx(hasText && text[size], spacing[size][isPill ? 0 : 1], !isPill && size === "lg" && "rounded-lg");

const plainSpacing: Spacing = {
    sm: ["px-2", "px-1.5"],
    md: ["px-2.5", "px-2"],
    lg: ["px-3", "px-2.5"],
};

const dotSpacing: Spacing = {
    sm: ["gap-1 pl-1.5 pr-2", "gap-1 px-1.5"],
    md: ["gap-1.5 pl-2 pr-2.5", "gap-1.5 px-2"],
    lg: ["gap-1.5 pl-2.5 pr-3", "gap-1.5 px-2.5"],
};

// The side that holds the icon is the tighter one.
const iconLeadingSpacing: Spacing = {
    sm: ["gap-0.5 pl-1.5 pr-2", "gap-0.5 pl-1.5 pr-2"],
    md: ["gap-1 pl-2 pr-2.5", "gap-1 pl-1.5 pr-2"],
    lg: ["gap-1 pl-2.5 pr-3", "gap-1 pl-2 pr-2.5"],
};

const iconTrailingSpacing: Spacing = {
    sm: ["gap-0.5 pl-2 pr-1.5", "gap-0.5 pl-2 pr-1.5"],
    md: ["gap-1 pl-2.5 pr-2", "gap-1 pl-2 pr-1.5"],
    lg: ["gap-1 pl-3 pr-2.5", "gap-1 pl-2.5 pr-2"],
};

/** For a badge that starts with a small round picture (a flag or an image). */
const pictureSpacing: Spacing = {
    sm: ["gap-1 pl-0.75 pr-2", "gap-1 pl-1 pr-1.5"],
    md: ["gap-1.5 pl-1 pr-2.5", "gap-1.5 pl-1.5 pr-2"],
    lg: ["gap-1.5 pl-1.5 pr-3", "gap-1.5 pl-2 pr-2.5"],
};

const buttonSpacing: Spacing = {
    sm: ["gap-0.5 pl-2 pr-0.75", "gap-0.5 pl-1.5 pr-0.75"],
    md: ["gap-0.5 pl-2.5 pr-1", "gap-0.5 pl-2 pr-1"],
    lg: ["gap-0.5 pl-3 pr-1.5", "gap-0.5 pl-2.5 pr-1.5"],
};

const iconOnlySpacing: Spacing = {
    sm: ["p-1.25", "p-1.25"],
    md: ["p-1.5", "p-1.5"],
    lg: ["p-2", "p-2"],
};

interface BadgeProps<T extends BadgeTypes> {
    /**
     * The look of the badge. `pill` has fully round ends, `rounded` is a rectangle with rounded corners, and `modern` is white with a border and a soft shadow.
     * @default "pill"
     */
    variant?: BadgeVariant;
    /** The size of the badge: its padding and text size. */
    size?: Sizes;
    /** The color of the background, text and border. `modern` is always gray. */
    color?: BadgeColor<T>;
    /** What the badge says, normally a word or two. */
    children: ReactNode;
    /** Additional classes for the badge. */
    className?: string;
}

export const Badge = <T extends BadgeTypes>(props: BadgeProps<T>) => {
    const { variant, size = "md", color = "gray", children, className } = props;
    const look = paint(variant, color);

    return <span className={cx(look.shell, measure(plainSpacing, size, look.isPill), look.root, className)}>{children}</span>;
};

interface BadgeWithDotProps<T extends BadgeTypes> {
    /**
     * The look of the badge. `pill` has fully round ends, `rounded` is a rectangle with rounded corners, and `modern` is white with a border and a soft shadow.
     * @default "pill"
     */
    variant?: BadgeVariant;
    /** The size of the badge: its padding, spacing and text size. */
    size?: Sizes;
    /** The color of the background, text, border and dot. In the `modern` look it colors the dot alone. */
    color?: BadgeAddonColor<T>;
    /** Additional classes for the badge. */
    className?: string;
    /** The text after the dot, normally a short status. */
    children: ReactNode;
}

export const BadgeWithDot = <T extends BadgeTypes>(props: BadgeWithDotProps<T>) => {
    const { variant, size = "md", color = "gray", className, children } = props;
    const look = paint(variant, color, true);

    return (
        <span className={cx(look.shell, measure(dotSpacing, size, look.isPill), look.root, className)}>
            <Dot size="sm" className={look.addon} />
            {children}
        </span>
    );
};

interface BadgeWithIconProps<T extends BadgeTypes> {
    /**
     * The look of the badge. `pill` has fully round ends, `rounded` is a rectangle with rounded corners, and `modern` is white with a border and a soft shadow.
     * @default "pill"
     */
    variant?: BadgeVariant;
    /** The size of the badge: its padding, spacing and text size. */
    size?: Sizes;
    /** The color of the background, text, border and icons. In the `modern` look it colors the icons alone. */
    color?: BadgeAddonColor<T>;
    /** An icon shown before the label. When present, the tighter padding moves to the leading side. */
    iconLeading?: IconComponentType;
    /** An icon shown after the label. */
    iconTrailing?: IconComponentType;
    /** The text between the icons, normally a word or two. */
    children: ReactNode;
    /** Additional classes for the badge. */
    className?: string;
}

export const BadgeWithIcon = <T extends BadgeTypes>(props: BadgeWithIconProps<T>) => {
    const { variant, size = "md", color = "gray", iconLeading: Leading, iconTrailing: Trailing, children, className } = props;
    const look = paint(variant, color, true);
    const spacing = Leading ? iconLeadingSpacing : iconTrailingSpacing;
    const iconClasses = cx(look.addon, "size-3 stroke-3");

    return (
        <span className={cx(look.shell, measure(spacing, size, look.isPill), look.root, className)}>
            {Leading && <Leading className={iconClasses} />}
            {children}
            {Trailing && <Trailing className={iconClasses} />}
        </span>
    );
};

/**
 * Turns a `flag` value into an emoji: a globe for `earth`, otherwise the flag built from the first two letters
 * of the code (each letter maps to its regional indicator symbol).
 */
const flagEmoji = (flag: FlagTypes): string => {
    if (flag === "earth") return "\u{1F30D}";
    const regionalIndicatorA = 0x1f1e6;
    return String.fromCodePoint(
        ...flag
            .slice(0, 2)
            .toUpperCase()
            .split("")
            .map((letter) => regionalIndicatorA + letter.charCodeAt(0) - 65),
    );
};

interface BadgeWithFlagProps<T extends BadgeTypes> {
    /**
     * The look of the badge. `pill` has fully round ends, `rounded` is a rectangle with rounded corners, and `modern` is white with a border and a soft shadow.
     * @default "pill"
     */
    variant?: BadgeVariant;
    /** The size of the badge: its padding, spacing and text size. */
    size?: Sizes;
    /** The two-letter country code of the flag shown before the label, or `earth` for a globe. The flag is drawn as an emoji inside a circle, and the code is used in its accessible name. */
    flag?: FlagTypes;
    /** The color of the background, text and border. `modern` is always gray. */
    color?: BadgeColor<T>;
    /** The text after the flag, normally the name of a country or region. */
    children: ReactNode;
}

export const BadgeWithFlag = <T extends BadgeTypes>(props: BadgeWithFlagProps<T>) => {
    const { variant, size = "md", color = "gray", flag = "AU", children } = props;
    const look = paint(variant, color);

    return (
        <span className={cx(look.shell, measure(pictureSpacing, size, look.isPill), look.root)}>
            <span
                role="img"
                aria-label={`${flag} flag`}
                className="flex size-4 shrink-0 items-center justify-center overflow-hidden rounded-full bg-tertiary text-[1.375rem] leading-none select-none"
            >
                {flagEmoji(flag)}
            </span>
            {children}
        </span>
    );
};

interface BadgeWithImageProps<T extends BadgeTypes> {
    /**
     * The look of the badge. `pill` has fully round ends, `rounded` is a rectangle with rounded corners, and `modern` is white with a border and a soft shadow.
     * @default "pill"
     */
    variant?: BadgeVariant;
    /** The size of the badge: its padding, spacing and text size. */
    size?: Sizes;
    /** The URL of the small round picture shown before the label, for example an avatar or a logo. */
    imgSrc: string;
    /** The color of the background, text and border. `modern` is always gray. */
    color?: BadgeColor<T>;
    /** The text after the picture, normally a name or a short label. */
    children: ReactNode;
}

export const BadgeWithImage = <T extends BadgeTypes>(props: BadgeWithImageProps<T>) => {
    const { variant, size = "md", color = "gray", imgSrc, children } = props;
    const look = paint(variant, color);

    return (
        <span className={cx(look.shell, measure(pictureSpacing, size, look.isPill), look.root)}>
            <img src={imgSrc} alt="Badge image" className="size-4 max-w-none rounded-full" />
            {children}
        </span>
    );
};

interface BadgeWithButtonProps<T extends BadgeTypes> {
    /**
     * The look of the badge. `pill` has fully round ends, `rounded` is a rectangle with rounded corners, and `modern` is white with a border and a soft shadow.
     * @default "pill"
     */
    variant?: BadgeVariant;
    /** The size of the badge: its padding, spacing and text size. */
    size?: Sizes;
    /** The icon inside the small button at the end. A cross, for removing, when not given. */
    icon?: IconComponentType;
    /** The color of the background, text and border, and of the button when hovered. `modern` is always gray. */
    color?: BadgeColor<T>;
    /** The text before the button, normally a word or two. */
    children: ReactNode;
    /**
     * The name screen readers announce for the button, for example "Remove filter".
     */
    buttonLabel?: string;
    /**
     * Called when the button is clicked.
     */
    onButtonClick?: MouseEventHandler<HTMLButtonElement>;
}

export const BadgeWithButton = <T extends BadgeTypes>(props: BadgeWithButtonProps<T>) => {
    const { variant, size = "md", color = "gray", icon: Icon = X, buttonLabel, onButtonClick, children } = props;
    const look = paint(variant, color);

    return (
        <span className={cx(look.shell, measure(buttonSpacing, size, look.isPill), look.root)}>
            {children}
            <button
                type="button"
                aria-label={buttonLabel}
                onClick={onButtonClick}
                className={cx(
                    "flex cursor-pointer items-center justify-center p-0.5 outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2",
                    look.isPill ? "rounded-full" : "rounded-[3px]",
                    look.addonButton,
                )}
            >
                <Icon className="size-3 stroke-[3px] transition-inherit-all" />
            </button>
        </span>
    );
};

interface BadgeIconProps<T extends BadgeTypes> {
    /**
     * The look of the badge. `pill` has fully round ends, `rounded` is a rectangle with rounded corners, and `modern` is white with a border and a soft shadow.
     * @default "pill"
     */
    variant?: BadgeVariant;
    /** The space around the icon, which decides how large the badge is. */
    size?: Sizes;
    /** The icon, which is all this badge shows. */
    icon: IconComponentType;
    /** The color of the background, border and icon. `modern` is always gray. */
    color?: BadgeColor<T>;
    /** Allowed so this badge takes the same props as the others, but never shown: the badge is the icon alone. */
    children?: ReactNode;
}

export const BadgeIcon = <T extends BadgeTypes>(props: BadgeIconProps<T>) => {
    const { variant, size = "md", color = "gray", icon: Icon } = props;
    const look = paint(variant, color);

    return (
        <span className={cx(look.shell, measure(iconOnlySpacing, size, look.isPill, false), look.root)}>
            <Icon className={cx("size-3 stroke-[3px]", look.addon)} />
        </span>
    );
};
