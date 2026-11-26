import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Input } from "@/components/ui/base/input/input";
import { CompassLogo } from "@/components/ui/foundations/logo/compass-logo";
import { Search } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { MobileNavigationHeader } from "../base-components/mobile-header";
import { NavAccountCard, type NavAccountType } from "../base-components/nav-account-card";
import { NavItemBase } from "../base-components/nav-item";
import { NavList } from "../base-components/nav-list";
import type { NavItemType } from "../config";

interface SidebarNavigationDualTierProps {
    /** Address of the page the person is on. The matching row is marked as current. */
    activeUrl?: string;
    /** Optional promotional or status card shown above the account card. */
    featureCard?: ReactNode;
    /** First-tier rows. A row with `items` reveals them in a second panel while the pointer is over the sidebar. */
    items: NavItemType[];
    /** Rows pinned to the bottom of the first tier. */
    footerItems?: NavItemType[];
    /** Removes the line on the right edge of the sidebar. */
    hideBorder?: boolean;
    /** `id` of the account shown in the account card. */
    selectedAccountId?: string;
    /** Accounts the account card can show. */
    accountItems?: NavAccountType[];
}

/** Widths of the two tiers, in pixels. */
const FIRST_TIER_WIDTH = 280;
const SECOND_TIER_WIDTH = 256;

const VISIBLE_EDGE = "var(--color-border-secondary)";

const containsUrl = (entry: NavItemType, url: string | undefined) => entry.href === url || Boolean(entry.items?.some((child) => child.href === url));

export const SidebarNavigationDualTier = ({
    activeUrl,
    hideBorder,
    items,
    footerItems = [],
    featureCard,
    selectedAccountId,
    accountItems,
}: SidebarNavigationDualTierProps) => {
    const [focusedEntry, setFocusedEntry] = useState(() => [...items, ...footerItems].find((entry) => containsUrl(entry, activeUrl)) ?? items[1] ?? items[0]);
    const [isPointerInside, setIsPointerInside] = useState(false);

    const secondTier = focusedEntry?.items ?? [];
    const isSecondTierOpen = isPointerInside && secondTier.length > 0;

    const renderFirstTierRow = (entry: NavItemType) => (
        <li key={entry.label + entry.href} className="py-px">
            <NavItemBase
                type="link"
                href={entry.href}
                icon={entry.icon}
                badge={entry.badge}
                current={focusedEntry?.href === entry.href}
                onClick={() => setFocusedEntry(entry)}
            >
                {entry.label}
            </NavItemBase>
        </li>
    );

    const firstTier = (
        <aside className="group flex h-full max-h-full max-w-full overflow-y-auto bg-primary">
            <div
                style={{ "--width": `${FIRST_TIER_WIDTH}px` } as CSSProperties}
                className={cx(
                    "relative flex w-full flex-col border-r border-secondary pt-4 transition duration-300 lg:w-(--width) lg:pt-5",
                    hideBorder && !isSecondTierOpen && "border-transparent",
                )}
            >
                <div className="flex flex-col gap-5 px-4 lg:px-5">
                    <CompassLogo className="h-6" />
                    <Input className="md:hidden" size="md" icon={Search} placeholder="Search" aria-label="Search" />
                    <Input className="max-md:hidden" size="sm" icon={Search} placeholder="Search" aria-label="Search" shortcut />
                </div>

                {/* In the drawer there is no second panel, so groups expand in place. */}
                <NavList className="lg:hidden" activeUrl={activeUrl} items={items} />

                <ul className="mt-5 hidden flex-col px-4 lg:flex">{items.map(renderFirstTierRow)}</ul>

                <div className="mt-auto flex flex-col gap-3 px-2 py-4 lg:px-4 lg:py-6">
                    {footerItems.length > 0 && <ul className="flex flex-col">{footerItems.map(renderFirstTierRow)}</ul>}

                    {featureCard}

                    <NavAccountCard selectedAccountId={selectedAccountId} items={accountItems} />
                </div>
            </div>
        </aside>
    );

    return (
        <>
            <MobileNavigationHeader>{firstTier}</MobileNavigationHeader>

            <div
                className="z-50 hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex"
                onPointerEnter={() => setIsPointerInside(true)}
                onPointerLeave={() => setIsPointerInside(false)}
            >
                {firstTier}

                <AnimatePresence initial={false}>
                    {isSecondTierOpen && (
                        <motion.div
                            initial={{ width: 0, borderColor: VISIBLE_EDGE }}
                            animate={{ width: SECOND_TIER_WIDTH, borderColor: VISIBLE_EDGE }}
                            exit={{ width: 0, borderColor: "rgba(0,0,0,0)", transition: { borderColor: { type: "tween", delay: 0.05 } } }}
                            transition={{ type: "spring", damping: 26, stiffness: 220, bounce: 0 }}
                            className={cx("relative h-full overflow-x-hidden overflow-y-auto bg-primary", !hideBorder && "box-content border-r-[1.5px]")}
                        >
                            <ul style={{ width: SECOND_TIER_WIDTH }} className="flex h-full flex-col p-4 pt-5">
                                {secondTier.map((child) => (
                                    <li key={child.label + child.href} className="py-px">
                                        <NavItemBase type="link" href={child.href} icon={child.icon} badge={child.badge} current={child.href === activeUrl}>
                                            {child.label}
                                        </NavItemBase>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Only the first tier takes room in the layout; the second one slides over the page. */}
            <div style={{ paddingLeft: FIRST_TIER_WIDTH }} className="invisible hidden lg:sticky lg:top-0 lg:bottom-0 lg:left-0 lg:block" />
        </>
    );
};
