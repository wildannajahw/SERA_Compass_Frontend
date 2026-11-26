import type { FC, ReactNode, Ref } from "react";
import { isValidElement } from "react";
import { cx } from "@/utils/cx";
import { isReactComponent } from "@/utils/is-react-component";

/** How the icon container looks: `tinted` is a soft tinted circle, `gradient` a solid circle inside a fading ring, `solid` a filled rounded square, `outline` two rings around a bare icon, `modern` and `modern-neue` white squares with a border and shadow. */
export type FeaturedIconVariant = "tinted" | "gradient" | "solid" | "outline" | "modern" | "modern-neue";
type FeaturedIconSize = "sm" | "md" | "lg" | "xl";
type FeaturedIconColor = "brand" | "gray" | "accent" | "success" | "warning" | "error";

/** Default icon size per container size. A variant may override it in its own `box` classes. */
const iconScale: Record<FeaturedIconSize, string> = {
    sm: "*:data-icon:size-4 *:data-icon:stroke-[2.25px]",
    md: "*:data-icon:size-5",
    lg: "*:data-icon:size-6",
    xl: "*:data-icon:size-7",
};

const roundedSquare: Record<FeaturedIconSize, string> = {
    sm: "size-8 rounded-md",
    md: "size-10 rounded-lg",
    lg: "size-12 rounded-[10px]",
    xl: "size-14 rounded-xl",
};

/** The stacked shadow that gives `modern-neue` its raised inner tile. */
const raisedTileShadow =
    "before:shadow-[0px_1px_2px_0px_rgba(0,0,0,0.1),0px_3px_3px_0px_rgba(0,0,0,0.09),1px_8px_5px_0px_rgba(0,0,0,0.05),2px_21px_6px_0px_rgba(0,0,0,0),0px_0px_0px_1px_rgba(0,0,0,0.08),1px_13px_5px_0px_rgba(0,0,0,0.01),0px_-2px_2px_0px_rgba(0,0,0,0.13)_inset]";

interface Look {
    /** Classes shared by every size and color of the variant. */
    frame: string;
    /** Container (and pseudo-element) dimensions per size. */
    box: Record<FeaturedIconSize, string>;
    /** Color classes per meaning. Written out in full so Tailwind can find every class. */
    tone: Record<FeaturedIconColor, string>;
}

const looks: Record<FeaturedIconVariant, Look> = {
    tinted: {
        frame: "rounded-full",
        box: { sm: "size-8", md: "size-10", lg: "size-12", xl: "size-14" },
        tone: {
            brand: "bg-brand-secondary text-featured-icon-light-fg-brand",
            gray: "bg-tertiary text-featured-icon-light-fg-gray",
            accent: "bg-accent-secondary text-fg-accent-primary",
            success: "bg-success-secondary text-featured-icon-light-fg-success",
            warning: "bg-warning-secondary text-featured-icon-light-fg-warning",
            error: "bg-error-secondary text-featured-icon-light-fg-error",
        },
    },
    gradient: {
        frame: "rounded-full text-fg-white before:absolute before:inset-0 before:size-full before:rounded-full before:border before:mask-b-from-0% after:absolute after:block after:rounded-full",
        box: {
            sm: "size-8 after:size-6 *:data-icon:size-4",
            md: "size-10 after:size-7 *:data-icon:size-4",
            lg: "size-12 after:size-8 *:data-icon:size-5",
            xl: "size-14 after:size-10 *:data-icon:size-5",
        },
        tone: {
            brand: "before:border-brand-200 before:bg-brand-50 after:bg-brand-solid",
            gray: "before:border-neutral-200 before:bg-neutral-50 after:bg-secondary-solid",
            accent: "before:border-accent-200 before:bg-accent-50 after:bg-accent-solid",
            success: "before:border-success-200 before:bg-success-50 after:bg-success-solid",
            warning: "before:border-warning-200 before:bg-warning-50 after:bg-warning-solid",
            error: "before:border-error-200 before:bg-error-50 after:bg-error-solid",
        },
    },
    solid: {
        frame: "text-fg-white shadow-xs-skeuomorphic before:absolute before:inset-px before:border before:border-white/12 before:mask-b-from-0%",
        box: {
            sm: `${roundedSquare.sm} before:rounded-[5px]`,
            md: `${roundedSquare.md} before:rounded-[7px]`,
            lg: `${roundedSquare.lg} before:rounded-[9px]`,
            xl: `${roundedSquare.xl} before:rounded-[11px]`,
        },
        tone: {
            brand: "bg-brand-solid before:border-brand-200/12",
            gray: "bg-secondary-solid before:border-neutral-200/12",
            accent: "bg-accent-solid before:border-accent-200/12",
            success: "bg-success-solid before:border-success-200/12",
            warning: "bg-warning-solid before:border-warning-200/12",
            error: "bg-error-solid before:border-error-200/12",
        },
    },
    outline: {
        frame: "before:absolute before:rounded-full before:border-2 after:absolute after:rounded-full after:border-2",
        box: {
            sm: "size-4 before:size-6 after:size-8.5",
            md: "size-5 before:size-7 after:size-9.5",
            lg: "size-6 before:size-8 after:size-10.5",
            xl: "size-7 before:size-9 after:size-11.5",
        },
        tone: {
            brand: "text-fg-brand-primary before:border-fg-brand-primary/30 after:border-fg-brand-primary/10",
            gray: "text-fg-tertiary before:border-fg-tertiary/30 after:border-fg-tertiary/10",
            accent: "text-fg-accent-primary before:border-fg-accent-primary/30 after:border-fg-accent-primary/10",
            success: "text-fg-success-primary before:border-fg-success-primary/30 after:border-fg-success-primary/10",
            warning: "text-fg-warning-primary before:border-fg-warning-primary/30 after:border-fg-warning-primary/10",
            error: "text-fg-error-primary before:border-fg-error-primary/30 after:border-fg-error-primary/10",
        },
    },
    modern: {
        frame: "bg-primary shadow-xs-skeuomorphic ring-1 ring-primary ring-inset",
        box: roundedSquare,
        tone: {
            brand: "text-fg-brand-primary",
            gray: "text-fg-secondary",
            accent: "text-fg-accent-primary",
            success: "text-fg-success-primary",
            warning: "text-fg-warning-primary",
            error: "text-fg-error-primary",
        },
    },
    "modern-neue": {
        frame: `bg-primary_alt ring-1 ring-inset before:absolute before:inset-1 before:ring-1 before:ring-secondary_alt ${raisedTileShadow}`,
        box: {
            sm: "size-8 rounded-[8px] before:rounded-[4px]",
            md: "size-10 rounded-[10px] before:rounded-[6px]",
            lg: "size-12 rounded-[12px] before:rounded-[8px]",
            xl: "size-14 rounded-[14px] before:rounded-[10px]",
        },
        // Only the neutral color is designed for this variant; the others fall back to the inherited text color.
        tone: {
            brand: "",
            gray: "text-fg-secondary ring-primary",
            accent: "",
            success: "",
            warning: "",
            error: "",
        },
    },
};

interface FeaturedIconProps {
    /** A ref to the container element. */
    ref?: Ref<HTMLDivElement>;
    /** Anything else to render inside the container, after the icon. */
    children?: ReactNode;
    /** Classes added to the container. */
    className?: string;
    /** The icon to show: either an icon component (`Search`) or an element you have already rendered (`<Search />`). */
    icon?: FC<{ className?: string }> | ReactNode;
    /** The size of the container. The icon inside scales with it. */
    size?: FeaturedIconSize;
    /** What the icon means. It picks the background, icon and border colors for the chosen variant. `modern` and `modern-neue` are designed for `gray` only. */
    color: FeaturedIconColor;
    /**
     * How the icon container looks. `tinted` is a soft tinted circle, `gradient` a solid circle inside a fading ring, `solid` a filled rounded square, `outline` two rings around a bare icon, and `modern` / `modern-neue` are white squares with a border and shadow.
     * @default "tinted"
     */
    variant?: FeaturedIconVariant;
}

export const FeaturedIcon = ({ size = "sm", variant = "tinted", color = "brand", icon: Icon, className, children, ...rootProps }: FeaturedIconProps) => {
    const look = looks[variant];

    return (
        <div
            {...rootProps}
            data-featured-icon
            className={cx("relative flex shrink-0 items-center justify-center", iconScale[size], look.frame, look.box[size], look.tone[color], className)}
        >
            {isReactComponent(Icon) ? <Icon data-icon className="z-1" /> : isValidElement(Icon) ? <div className="z-1">{Icon}</div> : null}
            {children}
        </div>
    );
};
