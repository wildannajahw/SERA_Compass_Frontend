import type { ReactNode } from "react";
import { cx } from "@/utils/cx";

export interface SectionHeaderProps {
    /** The section's title. */
    title: ReactNode;
    /** One line explaining the section. */
    description?: ReactNode;
    /** Buttons or links on the right; at most one primary. */
    actions?: ReactNode;
    /** A badge or count next to the title, e.g. a Badge with "3". */
    badge?: ReactNode;
    /** Heading level for the title. Default 2 (the page title is the h1). */
    headingLevel?: 2 | 3 | 4;
    /** `sm` (16px title) for cards and side panels, `md` (default, 18px). */
    size?: "sm" | "md";
    /** Hairline under the header. Default true. */
    isDivided?: boolean;
    /** Content under the title row, such as tabs or a FilterBar. */
    children?: ReactNode;
    className?: string;
}

/** The title row of a section inside a page: title, description, actions. The page itself uses PageHeader. */
export const SectionHeader = ({ title, description, actions, badge, headingLevel = 2, size = "md", isDivided: divider = true, children, className }: SectionHeaderProps) => {
    const H = `h${headingLevel}` as "h2" | "h3" | "h4";
    return (
        <div className={cx("flex flex-col gap-4", divider && "border-b border-secondary pb-5", className)}>
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                    <div className="flex items-center gap-2">
                        <H className={cx("font-semibold text-primary", size === "sm" ? "text-md" : "text-lg")}>{title}</H>
                        {badge}
                    </div>
                    {description && <p className="mt-1 text-sm text-tertiary">{description}</p>}
                </div>
                {actions && <div className="flex shrink-0 items-center gap-3">{actions}</div>}
            </div>
            {children}
        </div>
    );
};

export interface SectionFooterProps {
    /** The buttons, primary last (e.g. "Cancel", "Save changes"). */
    children: ReactNode;
    /** Text on the left, e.g. "Unsaved changes" or "Last saved 2 minutes ago". */
    description?: ReactNode;
    /** Content on the far left, before the description (e.g. a destructive "Delete project" button). */
    leading?: ReactNode;
    /** Keeps the footer stuck to the bottom of the scroll area, for long forms. */
    isSticky?: boolean;
    /** Hairline above the footer. Default true. */
    isDivided?: boolean;
    className?: string;
}

/** The action row at the end of a form section or settings page. With `isSticky`, it stays visible while the form scrolls. */
export const SectionFooter = ({ children, description, leading, isSticky: sticky, isDivided: divider = true, className }: SectionFooterProps) => {
    return (
        <div
            className={cx(
                "flex flex-wrap items-center justify-between gap-3 pt-4",
                divider && "border-t border-secondary",
                sticky && "sticky bottom-0 z-sticky -mx-4 bg-primary px-4 pb-4 md:-mx-8 md:px-8",
                className,
            )}
        >
            <div className="flex min-w-0 items-center gap-3">
                {leading}
                {description && (
                    <p className="text-sm text-tertiary" aria-live="polite">
                        {description}
                    </p>
                )}
            </div>
            <div className="ml-auto flex items-center gap-3">{children}</div>
        </div>
    );
};
