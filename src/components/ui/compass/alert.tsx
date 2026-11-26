import type { FC, ReactNode } from "react";
import { CircleCheck, CircleExclamationPoint, Info, Sparkles, TriangleExclamationPoint, X } from "@/components/ui/icons";
import { Button as AriaButton } from "react-aria-components";
import { cx } from "@/utils/cx";
import { focusRing } from "./focus";

export type AlertColor = "gray" | "brand" | "accent" | "success" | "warning" | "error";

type IconComponent = FC<{ className?: string }>;

const colors: Record<AlertColor, { icon: IconComponent; iconClass: string; subtle: string; bar: string }> = {
    gray: { icon: Info, iconClass: "text-fg-quaternary", subtle: "bg-neutral-50 ring-neutral-200", bar: "bg-secondary-solid" },
    brand: { icon: Info, iconClass: "text-fg-brand-primary", subtle: "bg-brand-50 ring-brand-200", bar: "bg-brand-solid" },
    accent: { icon: Sparkles, iconClass: "text-fg-accent-primary", subtle: "bg-accent-50 ring-accent-200", bar: "bg-accent-solid" },
    success: { icon: CircleCheck, iconClass: "text-fg-success-primary", subtle: "bg-success-50 ring-success-200", bar: "bg-success-solid" },
    warning: { icon: TriangleExclamationPoint, iconClass: "text-fg-warning-primary", subtle: "bg-warning-50 ring-warning-200", bar: "bg-warning-solid" },
    error: { icon: CircleExclamationPoint, iconClass: "text-fg-error-primary", subtle: "bg-error-50 ring-error-200", bar: "bg-error-solid" },
};

/** Status colors keep their own icon so meaning never depends on color alone. */
const STATUS: AlertColor[] = ["success", "warning", "error"];

export interface AlertProps {
    /** What the message means. `brand` for neutral information, `accent` for highlights that are not status, `gray` for low-priority notes. Default `brand`. */
    color?: AlertColor;
    /** `card` (default): white card with a colored icon; `subtle`: tinted background; `banner`: full-width strip for page-level notices. */
    variant?: "card" | "subtle" | "banner";
    /** Short summary of the message, read first by screen readers. */
    title: ReactNode;
    /** Details: what happened and what to do next. */
    children?: ReactNode;
    /** A custom icon. Only used for `gray`, `brand` and `accent`; status colors always show their own icon. */
    icon?: IconComponent;
    /** Buttons or links, shown under the text (or on the right in a banner). */
    actions?: ReactNode;
    /** Shows a close button and is called when it is pressed. */
    onDismiss?: () => void;
    className?: string;
}

/** An inline message about the state of a page or section. Stays until resolved or dismissed; for transient feedback use a toast. */
export const Alert = ({ color = "brand", variant = "card", title, children, icon, actions, onDismiss, className }: AlertProps) => {
    const resolved: AlertColor = color;
    const c = colors[resolved];
    const Icon = icon && !STATUS.includes(resolved) ? icon : c.icon;
    const banner = variant === "banner";
    return (
        <div
            role={resolved === "error" ? "alert" : "status"}
            data-color={resolved}
            className={cx(
                "relative flex gap-3",
                banner ? "items-center px-4 py-3 md:px-8" : "items-start rounded-xl p-4 ring-1 ring-inset",
                variant === "card" && "bg-primary shadow-xs ring-primary",
                variant === "subtle" && c.subtle,
                banner && "border-b border-secondary bg-secondary",
                className,
            )}
        >
            {banner && <span aria-hidden className={cx("absolute inset-y-0 left-0 w-1", c.bar)} />}
            <Icon className={cx("size-5 shrink-0", c.iconClass, !banner && "mt-0.5")} aria-hidden="true" />
            <div className={cx("min-w-0 flex-1", banner && "md:flex md:items-center md:gap-3")}>
                <p className="text-sm font-semibold text-primary">{title}</p>
                {children && <div className={cx("text-sm text-tertiary", !banner && "mt-1")}>{children}</div>}
                {actions && <div className={cx("flex flex-wrap gap-3", banner ? "mt-2 md:mt-0 md:ml-auto" : "mt-3")}>{actions}</div>}
            </div>
            {onDismiss && (
                <AriaButton
                    aria-label="Dismiss"
                    onPress={onDismiss}
                    className={cx("-m-1 shrink-0 cursor-pointer rounded-md p-1 text-fg-quaternary hover:bg-primary_hover hover:text-fg-quaternary_hover", focusRing)}
                >
                    <X className="size-5" aria-hidden="true" />
                </AriaButton>
            )}
        </div>
    );
};
