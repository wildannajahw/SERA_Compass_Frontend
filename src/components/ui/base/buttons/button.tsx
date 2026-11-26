import type { FC, ReactElement, ReactNode } from "react";
import { isValidElement } from "react";
import type { ButtonProps as AriaButtonProps, LinkProps as AriaLinkProps } from "react-aria-components";
import { Button as AriaButton, Link as AriaLink } from "react-aria-components";
import { cx } from "@/utils/cx";
import { isReactComponent } from "@/utils/is-react-component";

/** How the button looks: its emphasis in the view. */
export type ButtonVariant = "primary" | "secondary" | "tertiary" | "link";
/** What the button means. The same names as the other semantic colors (`Alert`, `Badge`). */
export type ButtonColor = "brand" | "gray" | "accent" | "success" | "warning" | "error";

type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";
type IconSlot = "leading" | "trailing";

/*
 * Icons and the label are styled from the root through `data-icon` and `data-text`, so an icon passed as a
 * ready-made element (which only needs to carry `data-icon`) gets the same treatment as an icon component,
 * and callers can adjust either one from `className`.
 */

/** Layout, focus and disabled behaviour shared by every button, plus the fit inside an `InputGroup`. */
const frame = cx(
    "group relative inline-flex h-max cursor-pointer items-center justify-center whitespace-nowrap",
    "outline-brand transition duration-100 ease-linear before:absolute focus-visible:outline-2 focus-visible:outline-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-50 in-data-input-wrapper:disabled:opacity-100",
    "*:data-icon:pointer-events-none *:data-icon:size-5 *:data-icon:shrink-0 *:data-icon:transition-inherit-all",
    "in-data-input-wrapper:shadow-xs in-data-input-wrapper:focus:!z-50",
    "in-data-input-wrapper:in-data-leading:-mr-px in-data-input-wrapper:in-data-leading:rounded-r-none in-data-input-wrapper:in-data-leading:before:rounded-r-none",
    "in-data-input-wrapper:in-data-trailing:-ml-px in-data-input-wrapper:in-data-trailing:rounded-l-none in-data-input-wrapper:in-data-trailing:before:rounded-l-none",
);

/** Classes given to an icon passed as a component. */
const iconBox = "pointer-events-none size-5 shrink-0 transition-inherit-all";

const shape = "rounded-lg font-semibold before:rounded-[7px]";
const inFieldPadding = "in-data-input-wrapper:px-3.5 in-data-input-wrapper:py-2.5 in-data-input-wrapper:data-icon-only:p-2.5";

/** Per size: `box` is the padded button, `link` is what the `link` variant adds once its padding is removed. */
const sizes: Record<ButtonSize, { box: string; link: string }> = {
    xs: {
        box: cx(shape, "gap-1 px-2.5 py-1.5 text-sm data-icon-only:p-2 *:data-icon:size-4 *:data-icon:stroke-[2.25px]", inFieldPadding),
        link: "gap-1 *:data-text:underline-offset-3",
    },
    sm: {
        box: cx(shape, "gap-1 px-3 py-2 text-sm data-icon-only:p-2", inFieldPadding),
        link: "gap-1 *:data-text:underline-offset-3",
    },
    md: {
        box: cx(
            shape,
            "gap-1 px-3.5 py-2.5 text-sm data-icon-only:p-2.5",
            "in-data-input-wrapper:gap-1.5 in-data-input-wrapper:px-4 in-data-input-wrapper:text-md in-data-input-wrapper:data-icon-only:p-3",
        ),
        link: "gap-1 *:data-text:underline-offset-4",
    },
    lg: {
        box: cx(shape, "gap-1.5 px-4 py-2.5 text-md data-icon-only:p-3"),
        link: "gap-1.5 *:data-text:underline-offset-4",
    },
    xl: {
        box: cx(shape, "gap-1.5 px-4.5 py-3 text-md data-icon-only:p-3.5"),
        link: "gap-1.5 *:data-text:underline-offset-4",
    },
};

// The pieces each look is assembled from.
const filled = cx(
    "text-white shadow-xs-skeuomorphic ring-1 ring-transparent ring-inset",
    // A faint highlight along the top edge.
    "before:absolute before:inset-px before:border before:border-white/12 before:mask-b-from-0%",
    "*:data-icon:text-white/60 hover:*:data-icon:text-white/70",
);
const bordered = "bg-primary shadow-xs-skeuomorphic ring-1 ring-inset";
const inline = "justify-normal rounded p-0! *:data-text:underline *:data-text:decoration-transparent";
const neutralIcon = "*:data-icon:text-fg-quaternary hover:*:data-icon:text-fg-quaternary_hover";
const errorIcon = "*:data-icon:text-fg-error-secondary hover:*:data-icon:text-fg-error-primary";
const brandIcon = "*:data-icon:text-fg-brand-secondary";

/** Every `variant` and `color` pair. The loading state holds the hover background. */
const looks: Record<ButtonVariant, Record<ButtonColor, string>> = {
    primary: {
        brand: cx(filled, "bg-brand-solid hover:bg-brand-solid_hover data-loading:bg-brand-solid_hover"),
        gray: cx(filled, "bg-secondary-solid hover:bg-secondary-solid/90 data-loading:bg-secondary-solid/90"),
        accent: cx(filled, "bg-accent-solid outline-accent-700 hover:bg-accent-solid_hover data-loading:bg-accent-solid_hover"),
        success: cx(filled, "bg-success-strong outline-success-700 hover:bg-success-strong_hover data-loading:bg-success-strong_hover"),
        warning: cx(filled, "bg-warning-strong outline-warning-700 hover:bg-warning-strong_hover data-loading:bg-warning-strong_hover"),
        error: cx(filled, "bg-error-solid outline-error hover:bg-error-solid_hover data-loading:bg-error-solid_hover"),
    },
    secondary: {
        brand: cx(bordered, brandIcon, "text-brand-700 ring-brand-300 hover:bg-brand-50 data-loading:bg-brand-50"),
        gray: cx(bordered, neutralIcon, "text-secondary ring-primary hover:bg-primary_hover hover:text-secondary_hover data-loading:bg-primary_hover"),
        accent: cx(bordered, "text-accent-primary ring-accent-300 outline-accent-700 hover:bg-accent-primary data-loading:bg-accent-primary"),
        success: cx(bordered, "text-success-primary ring-success-300 outline-success-700 hover:bg-success-primary data-loading:bg-success-primary"),
        warning: cx(bordered, "text-warning-primary ring-warning-300 outline-warning-700 hover:bg-warning-primary data-loading:bg-warning-primary"),
        error: cx(
            bordered,
            errorIcon,
            "text-error-primary ring-error_subtle outline-error hover:bg-error-primary hover:text-error-primary_hover data-loading:bg-error-primary",
        ),
    },
    tertiary: {
        brand: cx(brandIcon, "text-brand-700 hover:bg-brand-50 data-loading:bg-brand-50"),
        gray: cx(neutralIcon, "text-tertiary hover:bg-primary_hover hover:text-tertiary_hover data-loading:bg-primary_hover"),
        accent: "text-accent-primary outline-accent-700 hover:bg-accent-primary data-loading:bg-accent-primary",
        success: "text-success-primary outline-success-700 hover:bg-success-primary data-loading:bg-success-primary",
        warning: "text-warning-primary outline-warning-700 hover:bg-warning-primary data-loading:bg-warning-primary",
        error: cx(errorIcon, "text-error-primary outline-error hover:bg-error-primary hover:text-error-primary_hover data-loading:bg-error-primary"),
    },
    link: {
        brand: cx(
            inline,
            "text-brand-secondary hover:text-brand-secondary_hover hover:*:data-text:decoration-fg-brand-secondary_alt",
            "*:data-icon:text-fg-brand-secondary_alt hover:*:data-icon:text-fg-brand-secondary_hover",
        ),
        gray: cx(inline, neutralIcon, "text-tertiary hover:text-tertiary_hover hover:*:data-text:decoration-fg-quaternary"),
        accent: cx(inline, "text-accent-primary outline-accent-700 hover:*:data-text:decoration-current"),
        success: cx(inline, "text-success-primary outline-success-700 hover:*:data-text:decoration-current"),
        warning: cx(inline, "text-warning-primary outline-warning-700 hover:*:data-text:decoration-current"),
        error: cx(inline, errorIcon, "text-error-primary outline-error hover:text-error-primary_hover hover:*:data-text:decoration-current"),
    },
};

/** The color a variant takes when `color` is not set. */
const fallbackColor: Record<ButtonVariant, ButtonColor> = { primary: "brand", secondary: "gray", tertiary: "gray", link: "brand" };

/** The class lists behind the button, for components that need to match it. */
export const styles = { frame, icon: iconBox, sizes, looks };

/**
 * Props that the button and the link form have in common.
 */
export interface CommonProps {
    /** Makes the button unavailable: it is dimmed and cannot be pressed or focused. */
    isDisabled?: boolean;
    /** Swaps the label for a spinner and ignores presses until it turns false. Add `isTextVisibleWhileLoading` to keep the label on screen. */
    isLoading?: boolean;
    /**
     * The size of the button. Use `md` on pages and in forms, `sm` in tables and toolbars, `xs` in dense rows, and `lg` or `xl` on sign-in and marketing screens.
     * @default "sm"
     */
    size?: ButtonSize;
    /**
     * The look of the button. `primary` marks the single main action of a view, `secondary` suits every other action, `tertiary` is quiet, and `link` sits inline with text.
     * @default "primary"
     */
    variant?: ButtonVariant;
    /**
     * The meaning of the button, named like the other semantic colors. `brand` is for ordinary actions, `gray` for neutral ones, `error` for destructive ones (deleting, or anything that cannot be undone),
     * `success` for approving or confirming, `warning` for actions that call for care, and `accent` for a highlight that is not a status.
     * When it is not set, `primary` and `link` use brand, and `secondary` and `tertiary` use gray.
     */
    color?: ButtonColor;
    /** An icon shown before the label. Pass a component from `@/components/ui/icons` (`iconLeading={Plus}`) or an element. With no `children`, the result is an icon-only button. */
    iconLeading?: FC<{ className?: string }> | ReactNode;
    /** An icon shown after the label, such as a chevron that opens a menu or an arrow that means "next". */
    iconTrailing?: FC<{ className?: string }> | ReactNode;
    /** Drops the slight padding around the label so it lines up with nearby text. The `link` variant always behaves this way. */
    isFlush?: boolean;
    /** Shows the label beside the spinner during `isLoading` (for example "Saving"). Otherwise the spinner takes the label's place and the button keeps its width. */
    isTextVisibleWhileLoading?: boolean;

    /** The label. Start with a verb and use sentence case ("Save changes"). Omit it and pass an icon to get a square icon-only button; that button needs an `aria-label`. */
    children?: ReactNode;
    /** Additional classes for the button. They are applied after the built-in ones. */
    className?: string;
}

/**
 * Props when the button renders as a `<button>`.
 */
export interface ButtonProps extends CommonProps, Omit<AriaButtonProps, "children" | "className"> {}
/**
 * Props when the button renders as a link.
 */
interface LinkProps extends CommonProps, Omit<AriaLinkProps, "children" | "className"> {
    /** A URL. When set, the button is rendered as a link (`<a>`) with the same look; when absent it is a `<button>`. */
    href: NonNullable<AriaLinkProps["href"]>;
}

/** Either form of the button's props. */
export type Props = ButtonProps | LinkProps;

/** Draws an icon prop: an element is used as it is, a component is rendered with the standard icon classes. */
const renderIcon = (icon: CommonProps["iconLeading"], slot: IconSlot): ReactNode => {
    if (isValidElement(icon)) return icon;
    if (isReactComponent(icon)) {
        const Icon = icon;
        return <Icon data-icon={slot} className={iconBox} />;
    }
    return null;
};

/** The progress ring shown while loading. Centered over the button unless the label stays visible. */
const Spinner = ({ isInline }: { isInline: boolean }) => (
    <svg
        data-icon="loading"
        viewBox="0 0 20 20"
        fill="none"
        className={cx(iconBox, !isInline && "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2")}
    >
        <circle cx="10" cy="10" r="8" strokeWidth="2" className="stroke-current opacity-30" />
        <circle cx="10" cy="10" r="8" strokeWidth="2" strokeLinecap="round" strokeDasharray="12.5 50" className="origin-center animate-spin stroke-current" />
    </svg>
);

// While loading, the spinner (and the label, when asked for) is all that shows. Without the label the other parts
// keep their space so the width does not change.
const loadingWithLabel = "[&>*:not([data-icon=loading]):not([data-text])]:hidden";
const loadingAlone = "[&>*:not([data-icon=loading])]:invisible";

export const Button: {
    (props: LinkProps): ReactElement<LinkProps>;
    (props: ButtonProps): ReactElement<ButtonProps>;
} = ({
    size = "sm",
    variant,
    color,
    children,
    className,
    isFlush,
    isTextVisibleWhileLoading,
    iconLeading,
    iconTrailing,
    isDisabled,
    isLoading,
    ...rest
}: Props) => {
    const look: ButtonVariant = variant ?? "primary";
    const isInlineLink = look === "link";
    const hasLabel = Boolean(children);
    const isIconOnly = !hasLabel && Boolean(iconLeading || iconTrailing);
    const rendersAnchor = "href" in rest;
    const keepsLabel = Boolean(isTextVisibleWhileLoading);

    const classes = cx(
        frame,
        sizes[size].box,
        looks[look][color ?? fallbackColor[look]],
        isInlineLink && sizes[size].link,
        (isLoading || (rendersAnchor && rest.href && isDisabled)) && "pointer-events-none",
        isLoading && (keepsLabel ? loadingWithLabel : loadingAlone),
        className,
    );

    const content = (
        <>
            {renderIcon(iconLeading, "leading")}
            {isLoading && <Spinner isInline={keepsLabel} />}
            {hasLabel && (
                <span data-text className={cx("transition-inherit-all", !(isInlineLink || isFlush) && "px-0.5")}>
                    {children}
                </span>
            )}
            {renderIcon(iconTrailing, "trailing")}
        </>
    );

    const stateAttributes = {
        "data-loading": isLoading ? true : undefined,
        "data-icon-only": isIconOnly ? true : undefined,
    };

    if ("href" in rest) {
        return (
            <AriaLink {...stateAttributes} {...rest} isDisabled={isDisabled} href={isDisabled ? undefined : rest.href} className={classes}>
                {content}
            </AriaLink>
        );
    }

    return (
        <AriaButton {...stateAttributes} {...rest} type={rest.type || "button"} isDisabled={isDisabled} isPending={isLoading} className={classes}>
            {content}
        </AriaButton>
    );
};
