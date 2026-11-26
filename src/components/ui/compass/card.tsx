import { createContext, useContext } from "react";
import type { FC, HTMLAttributes, ReactNode } from "react";
import { cx } from "@/utils/cx";

export type CardVariant = "outlined" | "elevated" | "plain";
export type CardPadding = "none" | "sm" | "md" | "lg";

const PAD: Record<CardPadding, { x: string; top: string; y: string; footer: string }> = {
    none: { x: "px-0", top: "pt-0", y: "py-0", footer: "px-0 py-0" },
    sm: { x: "px-4", top: "pt-4", y: "py-4", footer: "px-4 py-3" },
    md: { x: "px-5", top: "pt-5", y: "py-5", footer: "px-5 py-4" },
    lg: { x: "px-6", top: "pt-6", y: "py-6", footer: "px-6 py-5" },
};

const CardContext = createContext<CardPadding>("md");

export interface CardRootProps extends HTMLAttributes<HTMLDivElement> {
    /** `outlined` (default): hairline border and a light lift; `elevated`: no border, menu-level shadow; `plain`: no border or shadow, for nesting. */
    variant?: CardVariant;
    /** Inner spacing of Header, Content and Footer. Default `md` (20px); `sm` for dense dashboards, `none` for edge-to-edge tables and images. */
    padding?: CardPadding;
    /** Adds a hover lift. Use only when the whole card is a link or button target. */
    isInteractive?: boolean;
}

/** The standard container. Compose Header / Content / Footer inside. */
const Root = ({ className, variant = "outlined", padding = "md", isInteractive: interactive, ...props }: CardRootProps) => {
    return (
        <CardContext.Provider value={padding}>
            <div
                {...props}
                data-variant={variant}
                className={cx(
                    "flex flex-col rounded-xl bg-primary",
                    variant === "outlined" && "shadow-xs ring-1 ring-secondary ring-inset",
                    variant === "elevated" && "shadow-md",
                    interactive && "transition duration-base hover:shadow-md",
                    interactive && variant === "elevated" && "hover:shadow-lg",
                    className,
                )}
            />
        </CardContext.Provider>
    );
};

export interface CardHeaderProps {
    /** The card's heading (an h3). */
    title?: ReactNode;
    /** One supporting line under the title. */
    description?: ReactNode;
    /** An icon shown before the title, in a tinted square. */
    icon?: FC<{ className?: string }>;
    /** Buttons or a menu on the right. */
    actions?: ReactNode;
    className?: string;
    /** Extra content under the description, such as badges. */
    children?: ReactNode;
}

const Header = ({ title, description, icon: Icon, actions, className, children }: CardHeaderProps) => {
    const p = PAD[useContext(CardContext)];
    return (
        <div className={cx("flex items-start justify-between gap-4", p.x, p.top, className)}>
            <div className="flex min-w-0 items-start gap-3">
                {Icon && (
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary ring-1 ring-secondary ring-inset">
                        <Icon className="size-5 text-fg-quaternary" aria-hidden="true" />
                    </span>
                )}
                <div className="min-w-0">
                    {title && <h3 className="text-md font-semibold text-primary">{title}</h3>}
                    {description && <p className="mt-1 text-sm text-tertiary">{description}</p>}
                    {children}
                </div>
            </div>
            {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
    );
};

const Content = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => {
    const p = PAD[useContext(CardContext)];
    return <div {...props} className={cx(p.x, p.y, className)} />;
};

const Footer = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => {
    const p = PAD[useContext(CardContext)];
    return <div {...props} className={cx("flex items-center justify-end gap-3 border-t border-secondary", p.footer, className)} />;
};

export const Card = { Root, Header, Content, Footer };
