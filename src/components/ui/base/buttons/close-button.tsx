import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { X } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

type CloseButtonSize = "xs" | "sm" | "md" | "lg";
type CloseButtonVariant = "light" | "dark";

/** Outer square and cross size for each `size`. */
const dimensions: Record<CloseButtonSize, [box: string, cross: string]> = {
    xs: ["size-7", "size-4"],
    sm: ["size-9", "size-5"],
    md: ["size-10", "size-5"],
    lg: ["size-11", "size-6"],
};

/** Resting and hover colors for the surface the button sits on. */
const tone: Record<CloseButtonVariant, string> = {
    light: "text-fg-quaternary hover:bg-primary_hover hover:text-fg-quaternary_hover",
    dark: "text-fg-white/70 hover:bg-white/20 hover:text-fg-white",
};

interface CloseButtonProps extends AriaButtonProps {
    /** The surface the button sits on: `light` for a light background, `dark` for a dark one. */
    variant?: "light" | "dark";
    /** The size of the button and of the cross inside it. */
    size?: "xs" | "sm" | "md" | "lg";
    /** The name screen readers announce, set as `aria-label`. "Close" when not given. */
    label?: string;
    /**
     * The React Aria slot this button takes. With the default, `"close"`, it dismisses the
     * `Dialog` or `Modal` around it with no handler of its own. Pass `null` to turn that off
     * (as the clear button of a `SearchField`, for instance, where the slot is not needed).
     * @default "close"
     */
    slot?: string | null;
}

export const CloseButton = ({ label, className, size = "sm", variant = "light", slot = "close", ...rest }: CloseButtonProps) => {
    const [box, cross] = dimensions[size];

    return (
        <AriaButton
            {...rest}
            slot={slot}
            aria-label={label || "Close"}
            className={(renderProps) =>
                cx(
                    "flex cursor-pointer items-center justify-center rounded-lg p-2 transition duration-100 ease-linear",
                    "outline-focus-ring focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2",
                    box,
                    tone[variant],
                    typeof className === "function" ? className(renderProps) : className,
                )
            }
        >
            <X aria-hidden="true" className={cx("shrink-0 transition-inherit-all", cross)} />
        </AriaButton>
    );
};
