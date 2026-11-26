import type { ReactNode } from "react";
import { cx } from "@/utils/cx";
import { Breadcrumbs, type BreadcrumbItem } from "./breadcrumbs";

export interface PageHeaderProps {
    /** The page title, rendered as the page's only h1. */
    title: ReactNode;
    /** One line explaining what the page is for. */
    description?: ReactNode;
    /** Path to this page; shown above the title from the second level down. */
    breadcrumbs?: BreadcrumbItem[];
    /** Buttons on the right; primary action last. */
    actions?: ReactNode;
    /** Tabs or filters under the title. */
    children?: ReactNode;
    /** Draws a divider under the header. Default true. */
    isDivided?: boolean;
    className?: string;
}

/** The top of every page: breadcrumbs, title, description, actions. One per page; the title is the page's only h1. */
export const PageHeader = ({ title, description, breadcrumbs, actions, children, isDivided: divider = true, className }: PageHeaderProps) => {
    return (
        <header className={cx("flex flex-col gap-5", divider && "border-b border-secondary pb-5", className)}>
            {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0">
                    <h1 className="text-display-xs font-semibold text-primary">{title}</h1>
                    {description && <p className="mt-1 text-md text-tertiary">{description}</p>}
                </div>
                {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
            </div>
            {children}
        </header>
    );
};
