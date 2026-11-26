import type { FC, ReactElement, ReactNode, RefAttributes } from "react";
import { isValidElement } from "react";
import type { Placement } from "react-aria";
import type { ButtonProps as AriaButtonProps, LinkProps as AriaLinkProps } from "react-aria-components";
import { Button as AriaButton, Link as AriaLink } from "react-aria-components";
import { Tooltip } from "@/components/ui/base/tooltip/tooltip";
import { cx } from "@/utils/cx";
import { isReactComponent } from "@/utils/is-react-component";

/** The two looks of the utility button, keyed by `variant`. */
export const styles = {
    secondary: cx(
        "bg-primary text-fg-quaternary shadow-xs-skeuomorphic ring-1 ring-primary ring-inset",
        "hover:bg-primary_hover hover:text-fg-quaternary_hover disabled:shadow-xs",
    ),
    tertiary: "text-fg-quaternary hover:bg-primary_hover hover:text-fg-quaternary_hover",
};

const frame = cx(
    "group relative inline-flex h-max cursor-pointer items-center justify-center rounded-md p-1.5",
    "outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2 focus-visible:outline-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-50",
    // The icon follows the button's text color and is sized per `size` below.
    "*:data-icon:pointer-events-none *:data-icon:shrink-0 *:data-icon:text-current *:data-icon:transition-inherit-all",
);

const iconSize = { xs: "*:data-icon:size-4", sm: "*:data-icon:size-5" };
/** The gap between the button and its tooltip. */
const tooltipGap = { xs: 4, sm: 6 };

/**
 * Props that the button and the link form have in common.
 */
export interface CommonProps {
    /** Makes the button unavailable: it is dimmed and cannot be pressed or focused. */
    isDisabled?: boolean;
    /** The size of the button. `sm` (the default) fits toolbars and card headers; `xs` fits dense rows and the inside of inputs. */
    size?: "xs" | "sm";
    /**
     * The look of the button. `secondary` has a background and border and suits a button on its own; `tertiary` shows just the icon and suits rows, toolbars and groups of several.
     * @default "secondary"
     */
    variant?: "secondary" | "tertiary";
    /** The icon to show. Pass a component from `@/components/ui/icons` (`icon={Settings}`) or an element. */
    icon?: FC<{ className?: string }> | ReactNode;
    /** Describes the action. It appears on hover and focus and is the name screen readers announce, so always provide it. */
    tooltip?: string;
    /** The side of the button the tooltip opens on. Default `top`. */
    tooltipPlacement?: Placement;

    /** Additional classes for the button. They are applied after the built-in ones. */
    className?: string;
}

/**
 * Props when the control renders as a `<button>`.
 */
export interface ButtonProps extends CommonProps, Omit<AriaButtonProps, "children" | "className">, RefAttributes<HTMLButtonElement> {}

/**
 * Props when the control renders as a link.
 */
interface LinkProps extends CommonProps, Omit<AriaLinkProps, "children" | "className">, RefAttributes<HTMLAnchorElement> {
    /** Where the link goes. Passing the prop at all selects the link form; its value may still be `undefined` (a disabled navigation button, for example). */
    href: AriaLinkProps["href"];
}

/** Either form of the control's props. */
export type Props = ButtonProps | LinkProps;

const renderIcon = (icon: CommonProps["icon"]): ReactNode => {
    if (isReactComponent(icon)) {
        const Icon = icon;
        return <Icon data-icon />;
    }
    return isValidElement(icon) ? icon : null;
};

export const ButtonUtility: {
    (props: LinkProps): ReactElement<LinkProps>;
    (props: ButtonProps): ReactElement<ButtonProps>;
} = ({ tooltip, className, isDisabled, icon, size = "sm", variant = "secondary", tooltipPlacement = "top", ...rest }: Props) => {
    const classes = cx(frame, styles[variant], iconSize[size], className);
    const glyph = renderIcon(icon);
    let control: ReactElement;

    if ("href" in rest && rest.href) {
        control = (
            <AriaLink aria-label={tooltip} {...rest} isDisabled={isDisabled} href={isDisabled ? undefined : rest.href} className={classes}>
                {glyph}
            </AriaLink>
        );
    } else if ("href" in rest) {
        // The link form without a destination (a disabled previous or next control, say) is a real button, not a link with nowhere to go.
        const { href: _href, ...buttonProps } = rest;
        control = (
            <AriaButton aria-label={tooltip} {...(buttonProps as AriaButtonProps)} type="button" isDisabled={isDisabled} className={classes}>
                {glyph}
            </AriaButton>
        );
    } else {
        control = (
            <AriaButton aria-label={tooltip} {...rest} type={rest.type || "button"} isDisabled={isDisabled} className={classes}>
                {glyph}
            </AriaButton>
        );
    }

    if (!tooltip) return control;

    return (
        <Tooltip title={tooltip} placement={tooltipPlacement} isDisabled={isDisabled} offset={tooltipGap[size]}>
            {control}
        </Tooltip>
    );
};
