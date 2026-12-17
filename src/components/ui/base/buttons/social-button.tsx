import type { ComponentType, ReactElement, ReactNode, RefAttributes } from "react";
import type { ButtonProps as AriaButtonProps, LinkProps as AriaLinkProps } from "react-aria-components";
import { Button as AriaButton, Link as AriaLink } from "react-aria-components";
import { cx } from "@/utils/cx";
import { AppleSignInButton, useAppleSignIn } from "./apple-sign-in-button";
import type { SocialMarkProps } from "./social-logos";
import { AppleLogo, DribbleLogo, FacebookLogo, FigmaLogo, FigmaLogoOutlined, GoogleLogo, TwitterLogo } from "./social-logos";

type Provider = "google" | "facebook" | "apple" | "twitter" | "figma" | "dribble";
type Surface = "gray" | "black" | "facebook" | "dribble";
type LogoComponent = ComponentType<SocialMarkProps>;

/** A filled surface: white text, a clear ring and a faint highlight along the top edge. */
const filled =
    "text-white shadow-xs-skeuomorphic ring-1 ring-transparent ring-inset before:absolute before:inset-px before:border before:border-white/12 before:mask-b-from-0%";

/** The class lists behind the social button. */
export const styles = {
    common: {
        root: cx(
            "group relative inline-flex h-max cursor-pointer items-center justify-center font-semibold whitespace-nowrap",
            "outline-focus-ring transition duration-100 ease-linear before:absolute focus-visible:outline-2 focus-visible:outline-offset-2",
            "disabled:cursor-not-allowed disabled:stroke-fg-disabled disabled:text-fg-disabled disabled:*:text-fg-disabled",
        ),
        icon: "pointer-events-none shrink-0 transition-inherit-all",
    },
    sizes: {
        md: { root: "gap-2 rounded-lg px-3.5 py-2.5 text-sm before:rounded-[7px] data-icon-only:p-3", icon: "size-4" },
        lg: { root: "gap-2.5 rounded-lg px-4 py-2.5 text-md before:rounded-[7px] data-icon-only:p-3", icon: "size-5" },
    },
    colors: {
        gray: {
            root: "bg-primary text-secondary shadow-xs-skeuomorphic ring-1 ring-primary ring-inset hover:bg-primary_hover hover:text-secondary_hover",
            icon: "text-fg-quaternary group-hover:text-fg-quaternary_hover",
        },
        black: { root: cx("bg-black", filled), icon: "" },
        // eslint-disable-next-line compass/no-raw-colors -- Facebook's own brand color, fixed by its guidelines
        facebook: { root: cx("bg-[#0866FF] hover:bg-[#0757D9]", filled), icon: "" },
        // eslint-disable-next-line compass/no-raw-colors -- Dribbble's own brand color, fixed by its guidelines
        dribble: { root: cx("bg-[#EA4C89] hover:bg-[#E62872]", filled), icon: "" },
    } satisfies Record<Surface, { root: string; icon: string }>,
};

/**
 * What each provider needs: its logo, the surface of the `brand` variant, and how the logo is tinted when it is
 * not drawn in full color. `fullColorIn` lists the variants that draw the logo in the provider's own colors.
 */
const providers: Record<
    Provider,
    { logo: LogoComponent; grayLogo?: LogoComponent; brandSurface: Surface; fullColorIn: ReadonlyArray<"brand" | "color">; brandTint?: string; colorTint?: string }
> = {
    google: { logo: GoogleLogo, brandSurface: "gray", fullColorIn: ["brand", "color"] },
    facebook: { logo: FacebookLogo, brandSurface: "facebook", fullColorIn: ["color"], brandTint: "text-white" },
    apple: { logo: AppleLogo, brandSurface: "black", fullColorIn: [], brandTint: "text-white", colorTint: "text-alpha-black" },
    twitter: { logo: TwitterLogo, brandSurface: "black", fullColorIn: [], brandTint: "text-white", colorTint: "text-alpha-black" },
    figma: { logo: FigmaLogo, grayLogo: FigmaLogoOutlined, brandSurface: "black", fullColorIn: ["brand", "color"] },
    dribble: { logo: DribbleLogo, brandSurface: "dribble", fullColorIn: [], brandTint: "text-white", colorTint: "text-alpha-black" },
};

interface CommonProps {
    /** Which provider the button signs in with. It decides the logo and, in the `brand` variant, the color. */
    social: "google" | "facebook" | "apple" | "twitter" | "figma" | "dribble";
    /** Makes the button unavailable and shows it as disabled. */
    isDisabled?: boolean;
    /**
     * How much of the provider's branding shows. `brand` paints the whole button in the provider's color,
     * `color` uses a neutral button with the logo in full color, and `gray` keeps the button and the logo neutral.
     */
    variant?: "brand" | "color" | "gray";
    /** The size of the button: its padding, text and logo. */
    size?: "md" | "lg";

    /** The label. Without it the button is square and shows only the logo. */
    children?: ReactNode;
    /** Additional classes for the button. */
    className?: string;
}

interface ButtonProps extends CommonProps, Omit<AriaButtonProps, "children" | "className">, RefAttributes<HTMLButtonElement> {}

interface LinkProps extends CommonProps, Omit<AriaLinkProps, "children" | "className">, RefAttributes<HTMLAnchorElement> {
    /** Where the link goes. Passing the prop at all selects the link form; its value may still be `undefined` (a disabled navigation button, for example). */
    href: AriaLinkProps["href"];
}

export type SocialButtonProps = ButtonProps | LinkProps;

export const SocialButton: {
    (props: LinkProps): ReactElement<LinkProps>;
    (props: ButtonProps): ReactElement<ButtonProps>;
} = ({ size = "lg", variant = "brand", social, className, children, isDisabled, ...rest }: SocialButtonProps) => {
    const apple = useAppleSignIn();

    // Apple's mark cannot ship here, so where a page has configured Apple this hands the button to
    // Apple's own script (see apple-sign-in-button.tsx). Apple draws its own surface and wording, so
    // `variant` only chooses between Apple's two colors and `children` is Apple's to decide. Without
    // an AppleSignInProvider the stand-in below is what renders, which is what the docs pages show.
    if (social === "apple" && apple && !isDisabled) {
        return (
            <AppleSignInButton
                size={size}
                color={variant === "brand" ? "black" : "auto"}
                hasBorder={variant !== "brand"}
                label={typeof children === "string" && /sign ?up|create/i.test(children) ? "sign up" : "sign in"}
                className={className}
            />
        );
    }

    const provider = providers[social];
    const surface = styles.colors[variant === "brand" ? provider.brandSurface : "gray"];
    const Logo = (variant === "gray" && provider.grayLogo) || provider.logo;
    const tint = variant === "gray" ? surface.icon : variant === "brand" ? provider.brandTint : provider.colorTint;
    const isFullColor = variant !== "gray" && provider.fullColorIn.includes(variant);

    const classes = cx(styles.common.root, styles.sizes[size].root, surface.root, className);
    const iconOnly = children ? undefined : true;
    const content = (
        <>
            <Logo className={cx(styles.common.icon, styles.sizes[size].icon, tint)} colorful={isFullColor || undefined} />
            {children}
        </>
    );

    if ("href" in rest && rest.href) {
        return (
            <AriaLink data-icon-only={iconOnly} {...rest} isDisabled={isDisabled} href={isDisabled ? undefined : rest.href} className={classes}>
                {content}
            </AriaLink>
        );
    }

    if ("href" in rest) {
        // The link form without a destination is a real button, not a link with nowhere to go.
        const { href: _href, ...buttonProps } = rest;
        return (
            <AriaButton data-icon-only={iconOnly} {...(buttonProps as AriaButtonProps)} type="button" isDisabled={isDisabled} className={classes}>
                {content}
            </AriaButton>
        );
    }

    return (
        <AriaButton data-icon-only={iconOnly} {...rest} type={rest.type || "button"} isDisabled={isDisabled} className={classes}>
            {content}
        </AriaButton>
    );
};
