import type { FC, ReactNode } from "react";
import { TabList, Tabs } from "@/components/ui/application/tabs/tabs";
import { BadgeWithDot } from "@/components/ui/base/badges/badges";
import { DropdownAccountButton } from "@/components/ui/base/dropdown/dropdown-account-button";
import { Input } from "@/components/ui/base/input/input";
import { focusRing } from "@/components/ui/compass/focus";
import { CompassLogo } from "@/components/ui/foundations/logo/compass-logo";
import { Bell, LifeBuoy, Search, Settings } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { MobileNavigationHeader } from "./base-components/mobile-header";
import { NavAccountCard } from "./base-components/nav-account-card";
import { NavButton } from "./base-components/nav-button";
import { NavItemBase } from "./base-components/nav-item";
import { NavList } from "./base-components/nav-list";

type NavItem = {
    /** The text shown for this entry. */
    label: string;
    /** Where the entry leads. */
    href: string;
    /** Forces the entry to show as current (or not). When left out, it is worked out from `activeUrl`. */
    current?: boolean;
    /** Icon drawn in front of the label. */
    icon?: FC<{ className?: string }>;
    /** Extra content at the end of the entry. */
    badge?: ReactNode;
    /** Child entries, shown in the second bar while this entry is current. */
    items?: NavItem[];
};

interface HeaderNavigationBaseProps {
    /** Address of the page the person is on. Entries whose `href` equals it, or is a parent path of it, show as current. */
    activeUrl?: string;
    /** Entries of the main bar. */
    items: NavItem[];
    /** Entries of the second bar. Default: the `items` of the current main entry. */
    subItems?: NavItem[];
    /** Removes the line under the header. */
    isBorderHidden?: boolean;
    /** Content for the right side of the main bar. It replaces the built-in icon buttons and account menu entirely. */
    actions?: ReactNode;
    /**
     * Places the main entries in the middle, between the logo and the actions.
     * @default false
     */
    isCentered?: boolean;
    /**
     * How the second bar shows its entries: `buttons` for pill buttons, `tabs` for underlined tabs.
     * @default "buttons"
     */
    secondaryType?: "buttons" | "tabs";
}

/** An address matches when it is the active one or a parent path of it. The root path only matches itself. */
const matchesUrl = (href: string, activeUrl: string | undefined) => {
    if (!href || !activeUrl) return false;
    return href === activeUrl || (href !== "/" && activeUrl.startsWith(`${href}/`));
};

const BAR = "flex w-full items-center justify-center bg-primary";
const BAR_EDGE = "border-b border-secondary";

/** The right side of the main bar when the consumer does not pass `actions`. */
const BuiltInActions = ({ activeUrl }: { activeUrl?: string }) => (
    <>
        <div className="flex gap-0.5">
            <NavButton href="/search" icon={Search} label="Search" tooltipPlacement="bottom" current={activeUrl === "/search"} />
            <NavButton href="/settings-01" icon={Settings} label="Settings" tooltipPlacement="bottom" current={activeUrl === "/settings-01"} />
            <div className="relative">
                <NavButton href="/notifications-01" icon={Bell} label="Notifications" tooltipPlacement="bottom" current={activeUrl === "/notifications-01"} />
                <span className="absolute -top-0.25 -right-0.25 flex size-3.5 items-center justify-center rounded-full bg-fg-error-primary text-[0.625rem] font-bold text-white">
                    2
                </span>
            </div>
        </div>

        <DropdownAccountButton />
    </>
);

const ButtonRow = ({ entries, isCurrent, className }: { entries: NavItem[]; isCurrent: (entry: NavItem) => boolean; className?: string }) => (
    <nav>
        <ul className={cx("flex items-center gap-0.5", className)}>
            {entries.map((entry) => (
                <li key={entry.label}>
                    <NavButton href={entry.href} current={isCurrent(entry)}>
                        {entry.label}
                    </NavButton>
                </li>
            ))}
        </ul>
    </nav>
);

export const HeaderNavigationBase = ({
    activeUrl,
    items,
    subItems,
    isBorderHidden = false,
    actions,
    isCentered = false,
    secondaryType = "buttons",
}: HeaderNavigationBaseProps) => {
    const isCurrent = (entry: NavItem) => entry.current ?? matchesUrl(entry.href, activeUrl);

    const currentParent = items.find((entry) => isCurrent(entry) || entry.items?.some((child) => matchesUrl(child.href, activeUrl)));
    const secondBarEntries = subItems || currentParent?.items || [];
    const hasSecondBar = secondBarEntries.length > 0;

    return (
        <>
            <MobileNavigationHeader>
                <aside className="flex h-full max-w-full flex-col justify-between overflow-auto bg-primary pt-4">
                    <div className="flex flex-col gap-5 px-4">
                        <CompassLogo className="h-6" />
                        <Input size="md" icon={Search} placeholder="Search" aria-label="Search" />
                    </div>

                    <NavList items={items} />

                    <div className="mt-auto flex flex-col gap-3 p-4">
                        <div className="flex flex-col">
                            <NavItemBase type="link" href="#" icon={LifeBuoy}>
                                Support
                            </NavItemBase>
                            <NavItemBase
                                type="link"
                                href="#"
                                icon={Settings}
                                badge={
                                    <BadgeWithDot variant="modern" color="success" size="sm">
                                        Online
                                    </BadgeWithDot>
                                }
                            >
                                Settings
                            </NavItemBase>
                            <NavItemBase type="link" href="/settings" icon={Settings}>
                                Open in browser
                            </NavItemBase>
                        </div>

                        <NavAccountCard />
                    </div>
                </aside>
            </MobileNavigationHeader>

            <header className="max-lg:hidden">
                <section className={cx(BAR, "h-16", (!isBorderHidden || hasSecondBar) && BAR_EDGE)}>
                    <div className={cx("flex w-full max-w-container items-center pr-3 pl-4 md:px-8", isCentered && "gap-8")}>
                        <div className={cx("flex items-center", isCentered ? "flex-1" : "mr-4")}>
                            <a href="/" aria-label="Go to homepage" className={cx("rounded-xs", focusRing)}>
                                <CompassLogo className="h-6" />
                            </a>
                        </div>

                        <ButtonRow entries={items} isCurrent={isCurrent} />

                        <div className={cx("flex items-center gap-3", isCentered ? "flex-1 justify-end" : "ml-auto")}>
                            {actions !== undefined ? actions : <BuiltInActions activeUrl={activeUrl} />}
                        </div>
                    </div>
                </section>

                {hasSecondBar && (
                    <section className={cx(BAR, !isBorderHidden && BAR_EDGE)}>
                        {secondaryType === "tabs" ? (
                            <div className="w-full max-w-container px-8 pt-3">
                                <Tabs selectedKey={secondBarEntries.find(isCurrent)?.label}>
                                    <TabList
                                        size="sm"
                                        variant="underline"
                                        className="-mb-px before:hidden"
                                        items={secondBarEntries.map((entry) => ({ id: entry.label, children: entry.label }))}
                                    />
                                </Tabs>
                            </div>
                        ) : (
                            <div className={cx("flex h-16 w-full max-w-container items-center gap-8 px-8", isCentered ? "justify-center" : "justify-between")}>
                                <ButtonRow entries={secondBarEntries} isCurrent={isCurrent} className={isCentered ? "justify-center" : undefined} />

                                {!isCentered && <Input className="max-w-70" size="sm" icon={Search} placeholder="Search" aria-label="Search" shortcut />}
                            </div>
                        )}
                    </section>
                )}
            </header>
        </>
    );
};
