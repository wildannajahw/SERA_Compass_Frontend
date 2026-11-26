import { useState } from "react";
import { ChevronRight, House } from "@/components/ui/icons";
import { Button as AriaButton, Breadcrumb as AriaBreadcrumb, Breadcrumbs as AriaBreadcrumbs, Link as AriaLink } from "react-aria-components";
import { cx } from "@/utils/cx";
import { focusRing } from "./focus";

export interface BreadcrumbItem {
    label: string;
    href?: string;
}

export interface BreadcrumbsProps {
    /** Path from the top level to the current page; the last item is the current page. */
    items: BreadcrumbItem[];
    /** Show a home icon as the first crumb. */
    homeHref?: string;
    /** `chevron` (default) or `slash` between items. */
    divider?: "chevron" | "slash";
    /** `sm` (12px text) for dense headers, `md` (default, 14px). */
    size?: "sm" | "md";
    /** Most crumbs shown before the middle ones collapse into a "…" button. The first and the last two always show. Default 4; `0` never collapses. */
    maxVisibleItems?: number;
    className?: string;
}

/** Where the user is in a nested hierarchy. The last crumb is the current page and is not a link. */
export const Breadcrumbs = ({ items, homeHref, divider = "chevron", size = "md", maxVisibleItems = 4, className }: BreadcrumbsProps) => {
    const [expanded, setExpanded] = useState(false);
    const sm = size === "sm";
    const sep =
        divider === "chevron" ? (
            <ChevronRight className={cx(sm ? "size-3.5" : "size-4", "shrink-0 text-fg-quaternary")} aria-hidden="true" />
        ) : (
            <span aria-hidden className="text-fg-quaternary">
                /
            </span>
        );

    const collapse = !expanded && maxVisibleItems > 0 && items.length > maxVisibleItems;
    const hidden = collapse ? items.length - 3 : 0; // keep first + last two
    const shown: (BreadcrumbItem | "more")[] = collapse ? [items[0], "more", ...items.slice(-2)] : items;
    const crumb = cx("rounded-md font-semibold", sm ? "px-1.5 py-0.5 text-xs" : "px-2 py-1 text-sm", focusRing);

    return (
        <AriaBreadcrumbs className={cx("flex flex-wrap items-center", sm ? "gap-1" : "gap-1.5", className)}>
            {homeHref && (
                <AriaBreadcrumb className={cx("flex items-center", sm ? "gap-1" : "gap-1.5")}>
                    <AriaLink href={homeHref} aria-label="Home" className={cx("rounded-md p-1 text-fg-quaternary hover:bg-primary_hover hover:text-fg-quaternary_hover", focusRing)}>
                        <House className={sm ? "size-4" : "size-5"} />
                    </AriaLink>
                    {items.length > 0 && sep}
                </AriaBreadcrumb>
            )}
            {shown.map((item, i) => {
                const last = i === shown.length - 1;
                if (item === "more") {
                    return (
                        <AriaBreadcrumb key="more" className={cx("flex items-center", sm ? "gap-1" : "gap-1.5")}>
                            <AriaButton
                                aria-label={`Show ${hidden} more`}
                                onPress={() => setExpanded(true)}
                                className={cx(crumb, "cursor-pointer text-quaternary hover:bg-primary_hover hover:text-tertiary_hover")}
                            >
                                …
                            </AriaButton>
                            {sep}
                        </AriaBreadcrumb>
                    );
                }
                return (
                    <AriaBreadcrumb key={item.label + i} className={cx("flex items-center", sm ? "gap-1" : "gap-1.5")}>
                        <AriaLink
                            href={last ? undefined : item.href}
                            className={cx(crumb, last ? "bg-primary_hover text-secondary" : "text-quaternary hover:bg-primary_hover hover:text-tertiary_hover")}
                        >
                            {item.label}
                        </AriaLink>
                        {!last && sep}
                    </AriaBreadcrumb>
                );
            })}
        </AriaBreadcrumbs>
    );
};
