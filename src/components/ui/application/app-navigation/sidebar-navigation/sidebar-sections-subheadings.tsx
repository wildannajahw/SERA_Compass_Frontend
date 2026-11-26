import type { CSSProperties } from "react";
import { ButtonUtility } from "@/components/ui/base/buttons/button-utility";
import { CompassLogo } from "@/components/ui/foundations/logo/compass-logo";
import { Search } from "@/components/ui/icons";
import { MobileNavigationHeader } from "../base-components/mobile-header";
import { NavAccountCard } from "../base-components/nav-account-card";
import { NavItemBase } from "../base-components/nav-item";
import type { NavItemType } from "../config";

interface SidebarNavigationSectionsSubheadingsProps {
    /** Address of the page the person is on. The matching row is marked as current. Default: `/`. */
    activeUrl?: string;
    /** Groups of rows. Each group has a `label`, shown as a small uppercase heading, and its own `items`. */
    items: Array<{ label: string; items: NavItemType[] }>;
}

/** Width of the floating card on large screens, in pixels. */
const CARD_WIDTH = 276;
/** Gap between the card and the edge of the window, in pixels (`lg:pl-1`). */
const CARD_INSET = 4;

export const SidebarNavigationSectionsSubheadings = ({ activeUrl = "/", items }: SidebarNavigationSectionsSubheadingsProps) => {
    const panel = (
        <aside
            style={{ "--width": `${CARD_WIDTH}px` } as CSSProperties}
            className="flex h-full w-full max-w-full flex-col justify-between overflow-auto bg-primary pt-4 shadow-xs ring-secondary ring-inset lg:w-(--width) lg:rounded-xl lg:ring-1"
        >
            <div className="flex items-center justify-between gap-5 px-4 lg:pl-5">
                <CompassLogo className="h-6" />
                <ButtonUtility variant="tertiary" size="xs" icon={Search} tooltip="Search" />
            </div>

            <ul className="mt-6 md:mt-5">
                {items.map((section) => (
                    <li key={section.label}>
                        <p className="px-5 pb-1 text-xs font-bold text-quaternary uppercase">{section.label}</p>

                        <ul className="px-4 pb-5">
                            {section.items.map(({ label, href, icon, badge }) => (
                                <li key={label} className="py-0.25">
                                    <NavItemBase type="link" href={href} icon={icon} badge={badge} current={href === activeUrl}>
                                        {label}
                                    </NavItemBase>
                                </li>
                            ))}
                        </ul>
                    </li>
                ))}
            </ul>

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
