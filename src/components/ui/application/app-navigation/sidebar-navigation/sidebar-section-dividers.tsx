import type { CSSProperties } from "react";
import { Input } from "@/components/ui/base/input/input";
import { CompassLogo } from "@/components/ui/foundations/logo/compass-logo";
import { Search } from "@/components/ui/icons";
import { MobileNavigationHeader } from "../base-components/mobile-header";
import { NavAccountCard } from "../base-components/nav-account-card";
import { NavList } from "../base-components/nav-list";
import type { NavItemDividerType, NavItemType } from "../config";

interface SidebarNavigationSectionDividersProps {
    /** Address of the page the person is on. The matching row is marked as current. */
    activeUrl?: string;
    /** The rows to show. Put `{ divider: true }` entries between groups to draw a line. */
    items: (NavItemType | NavItemDividerType)[];
}

/** Width of the floating card on large screens, in pixels. */
const CARD_WIDTH = 276;
/** Gap between the card and the edge of the window, in pixels (`lg:pl-1`). */
const CARD_INSET = 4;

export const SidebarNavigationSectionDividers = ({ activeUrl, items }: SidebarNavigationSectionDividersProps) => {
    const panel = (
        <aside
            style={{ "--width": `${CARD_WIDTH}px` } as CSSProperties}
            className="flex h-full w-full max-w-full flex-col justify-between overflow-auto bg-primary pt-4 shadow-xs ring-secondary ring-inset lg:w-(--width) lg:rounded-xl lg:pt-5 lg:ring-1"
        >
            <div className="flex flex-col gap-5 px-4 lg:px-5">
                <CompassLogo className="h-6" />
                <Input className="md:hidden" size="md" icon={Search} placeholder="Search" aria-label="Search" />
                <Input className="max-md:hidden" size="sm" icon={Search} placeholder="Search" aria-label="Search" shortcut />
            </div>

            <NavList activeUrl={activeUrl} items={items} />

            <div className="mt-auto flex flex-col gap-5 px-2 py-4 lg:gap-6 lg:px-4 lg:py-4">
                <NavAccountCard />
            </div>
        </aside>
    );

    return (
        <>
            <MobileNavigationHeader>{panel}</MobileNavigationHeader>

            <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:py-1 lg:pl-1">{panel}</div>

            {/* Reserves the room the pinned card covers. */}
            <div style={{ paddingLeft: CARD_WIDTH + CARD_INSET }} className="invisible hidden lg:sticky lg:top-0 lg:bottom-0 lg:left-0 lg:block" />
        </>
    );
};
