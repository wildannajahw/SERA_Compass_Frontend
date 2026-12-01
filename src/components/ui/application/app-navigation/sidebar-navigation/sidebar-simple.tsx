import type { CSSProperties, ReactNode } from "react";
import { Input } from "@/components/ui/base/input/input";
import { CompassLogo } from "@/components/ui/foundations/logo/compass-logo";
import { Search } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { MobileNavigationHeader } from "../base-components/mobile-header";
import { NavAccountCard } from "../base-components/nav-account-card";
import type { NavAccountType } from "../base-components/nav-account-card";
import { NavItemBase } from "../base-components/nav-item";
import { NavList } from "../base-components/nav-list";
import type { NavItemType } from "../config";

interface SidebarNavigationProps {
    /** Address of the page the person is on. The matching row is marked as current. */
    activeUrl?: string;
    /** The main rows, listed under the search field. */
    items: NavItemType[];
    /** Rows pinned to the bottom, above the account card (for example Support and Settings). */
    footerItems?: NavItemType[];
    /** Optional promotional or status card shown above the account card. */
    featureCard?: ReactNode;
    /** Shows the account card at the bottom. On by default. */
    isAccountCardVisible?: boolean;
    /** The signed-in person, shown in the account card. Without it the card shows sample data. */
    account?: NavAccountType;
    /** Called when "Sign out" is pressed in the account card's menu. */
    onSignOut?: () => void;
    /** Removes the line on the right edge of the sidebar. */
    isBorderHidden?: boolean;
    /** Extra classes for the sidebar panel. */
    className?: string;
}

/** Width of the panel on large screens, in pixels. */
const PANEL_WIDTH = 280;

export const SidebarNavigationSimple = ({
    activeUrl,
    items,
    footerItems = [],
    featureCard,
    isAccountCardVisible = true,
    account,
    onSignOut,
    isBorderHidden = false,
    className,
}: SidebarNavigationProps) => {
    const panel = (
        <aside
            style={{ "--width": `${PANEL_WIDTH}px` } as CSSProperties}
            className={cx(
                "flex h-full w-full max-w-full flex-col justify-between overflow-auto bg-primary pt-4 lg:w-(--width) lg:pt-5",
                !isBorderHidden && "border-secondary md:border-r",
                className,
            )}
        >
            <div className="flex flex-col gap-5 px-4 lg:px-5">
                <CompassLogo className="h-6" />
                {/* Two fields because the size differs by breakpoint: a taller one for touch, a compact one with the shortcut hint. */}
                <Input className="md:hidden" size="md" icon={Search} placeholder="Search" aria-label="Search" />
                <Input className="max-md:hidden" size="sm" icon={Search} placeholder="Search" aria-label="Search" shortcut />
            </div>

            <NavList activeUrl={activeUrl} items={items} />

            <div className="mt-auto flex flex-col gap-3 px-4 py-4 lg:py-5">
                {footerItems.length > 0 && (
                    <ul className="flex flex-col">
                        {footerItems.map(({ label, href, icon, badge }) => (
                            <li key={label} className="py-px">
                                <NavItemBase type="link" href={href} icon={icon} badge={badge} current={href === activeUrl}>
                                    {label}
                                </NavItemBase>
                            </li>
                        ))}
                    </ul>
                )}

                {featureCard}

                {isAccountCardVisible && (account ? <NavAccountCard items={[account]} selectedAccountId={account.id} onSignOut={onSignOut} /> : <NavAccountCard onSignOut={onSignOut} />)}
            </div>
        </aside>
    );

    return (
        <>
            {/* Small screens: a top bar whose menu button opens the panel as a drawer. */}
            <MobileNavigationHeader>{panel}</MobileNavigationHeader>

            {/* Large screens: the panel is pinned to the left edge. */}
            <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex">{panel}</div>

            {/* The pinned panel is out of the flow, so this empty block reserves its width. */}
            <div style={{ paddingLeft: PANEL_WIDTH }} className="invisible hidden lg:sticky lg:top-0 lg:bottom-0 lg:left-0 lg:block" />
        </>
    );
};
