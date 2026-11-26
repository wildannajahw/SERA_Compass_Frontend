import { cx } from "@/utils/cx";
import type { NavItemDividerType, NavItemType } from "../config";
import { NavItemBase } from "./nav-item";

type NavEntry = NavItemType | NavItemDividerType;

interface NavListProps {
    /** Address of the page the person is on. The matching row is marked as current. */
    activeUrl?: string;
    /** Extra classes for the list element. */
    className?: string;
    /** The rows to show: links, expandable groups (entries with `items`) and dividers. */
    items: NavEntry[];
}

/** True when the entry itself, or one of its children, points at `url`. */
const leadsTo = (entry: NavEntry, url: string | undefined) => entry.href === url || Boolean(entry.items?.some((child) => child.href === url));

const Separator = () => (
    <li className="w-full px-0.5 py-2">
        <hr className="h-px w-full border-none bg-border-secondary" />
    </li>
);

export const NavList = ({ activeUrl, items, className }: NavListProps) => {
    const activeEntry = items.find((entry) => leadsTo(entry, activeUrl));

    const renderEntry = (entry: NavEntry, position: number) => {
        if (entry.divider) return <Separator key={position} />;

        const children = entry.items ?? [];

        if (children.length === 0) {
            return (
                <li key={entry.label} className="py-px">
                    <NavItemBase type="link" href={entry.href} icon={entry.icon} badge={entry.badge} current={entry.href === activeUrl}>
                        {entry.label}
                    </NavItemBase>
                </li>
            );
        }

        return (
            <li key={entry.label}>
                <details open={activeEntry?.href === entry.href} className="appearance-none py-0.25">
                    <NavItemBase type="collapsible" icon={entry.icon} badge={entry.badge}>
                        {entry.label}
                    </NavItemBase>

                    <ul className="pb-1">
                        {children.map((child) => (
                            <li key={child.label} className="py-0.25">
                                <NavItemBase type="collapsible-child" href={child.href} badge={child.badge} current={child.href === activeUrl}>
                                    {child.label}
                                </NavItemBase>
                            </li>
                        ))}
                    </ul>
                </details>
            </li>
        );
    };

    return <ul className={cx("flex flex-col px-4 pt-5", className)}>{items.map(renderEntry)}</ul>;
};
