import type { FC } from "react";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button as AriaButton, DialogTrigger as AriaDialogTrigger, Popover as AriaPopover } from "react-aria-components";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import { ButtonUtility } from "@/components/ui/base/buttons/button-utility";
import { CompassLogo, CompassLogoMinimal } from "@/components/ui/foundations/logo/compass-logo";
import { EllipsisVertical, LifeBuoy, Settings } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { MobileNavigationHeader } from "../base-components/mobile-header";
import { NavAccountCard, NavAccountMenu } from "../base-components/nav-account-card";
import { NavButton } from "../base-components/nav-button";
import { NavItemBase } from "../base-components/nav-item";
import { NavList } from "../base-components/nav-list";
import type { NavItemType } from "../config";

type SlimNavItem = NavItemType & { icon: FC<{ className?: string }> };

interface SidebarNavigationSlimProps {
    /** Address of the page the person is on. The matching row is marked as current. */
    activeUrl?: string;
    /** Icon buttons of the rail. Each needs an `icon`; a button with `items` reveals them in a side panel while the pointer is over the sidebar. */
    items: SlimNavItem[];
    /** Icon buttons pinned to the bottom of the rail, above the avatar. */
    footerItems?: SlimNavItem[];
    /** Removes the outline around the rail (it comes back while the side panel is open) and the edge of the side panel. */
    isBorderHidden?: boolean;
    /** Removes only the line on the right edge of the side panel. */
    isRightBorderHidden?: boolean;
}

/** Widths of the icon rail and of the panel that slides out next to it, in pixels. */
const RAIL_WIDTH = 68;
const PANEL_WIDTH = 256;

const VISIBLE_EDGE = "var(--color-border-secondary)";

/** The person shown in this sample shell. */
const SAMPLE_PERSON = { name: "Dana Whitfield", email: "dana@company.com" };

const MENU_ENTER =
    "duration-300 ease-out animate-in fade-in placement-right:slide-in-from-left-2 placement-top:slide-in-from-bottom-2 placement-bottom:slide-in-from-top-2";
const MENU_EXIT =
    "duration-150 ease-in animate-out fade-out placement-right:slide-out-to-left-2 placement-top:slide-out-to-bottom-2 placement-bottom:slide-out-to-top-2";

const containsUrl = (entry: SlimNavItem, url: string | undefined) => entry.href === url || Boolean(entry.items?.some((child) => child.href === url));

export const SidebarNavigationSlim = ({ activeUrl, items, footerItems = [], isBorderHidden, isRightBorderHidden }: SidebarNavigationSlimProps) => {
    const [focusedEntry, setFocusedEntry] = useState(() => [...items, ...footerItems].find((entry) => containsUrl(entry, activeUrl)) ?? items[1] ?? items[0]);
    const [isPointerInside, setIsPointerInside] = useState(false);

    const isPanelOpen = isPointerInside && Boolean(focusedEntry?.items?.length);
    const hasPanelEdge = !(isBorderHidden || isRightBorderHidden);

    const renderRailButton = (entry: SlimNavItem) => (
        <li key={entry.label}>
            <NavButton
                href={entry.href}
                icon={entry.icon}
                label={entry.label || ""}
                current={focusedEntry?.href === entry.href}
                onClick={() => setFocusedEntry(entry)}
            />
        </li>
    );

    const rail = (
        <aside
            style={{ width: RAIL_WIDTH }}
            className={cx("group flex h-full max-h-full max-w-full overflow-y-auto py-1 pl-1 transition duration-100 ease-linear", isPanelOpen && "bg-primary")}
        >
            <div
                className={cx(
                    "flex w-auto flex-col justify-between rounded-xl bg-primary pt-5 ring-1 ring-secondary transition duration-300 ring-inset",
                    isBorderHidden && !isPanelOpen && "ring-transparent",
                )}
            >
                <div className="flex justify-center px-3">
                    <CompassLogoMinimal className="size-6" />
                </div>

                <ul className="mt-5 flex flex-col gap-0.5 px-3.5">{items.map(renderRailButton)}</ul>

                <div className="mt-auto flex flex-col items-center gap-3 px-3 py-4">
                    {footerItems.length > 0 && <ul className="flex flex-col gap-0.5">{footerItems.map(renderRailButton)}</ul>}

                    <AriaDialogTrigger>
                        <AriaButton
                            className={({ isPressed, isFocused }) =>
                                cx("group relative inline-flex rounded-full", (isPressed || isFocused) && "outline-2 outline-offset-2 outline-focus-ring")
                            }
                        >
                            <Avatar size="md" src={undefined} alt={SAMPLE_PERSON.name} status="online" isBordered />
                        </AriaButton>

                        <AriaPopover
                            placement="right bottom"
                            offset={8}
                            crossOffset={6}
                            className={({ isEntering, isExiting }) => cx("will-change-transform", isEntering && MENU_ENTER, isExiting && MENU_EXIT)}
                        >
                            <NavAccountMenu />
                        </AriaPopover>
                    </AriaDialogTrigger>
                </div>
            </div>
        </aside>
    );

    const panel = focusedEntry && (
        <AnimatePresence initial={false}>
            {isPanelOpen && (
                <motion.div
                    initial={{ width: 0, borderColor: VISIBLE_EDGE }}
                    animate={{ width: PANEL_WIDTH, borderColor: VISIBLE_EDGE }}
                    exit={{ width: 0, borderColor: "rgba(0,0,0,0)", transition: { borderColor: { type: "tween", delay: 0.05 } } }}
                    transition={{ type: "spring", damping: 26, stiffness: 220, bounce: 0 }}
                    className={cx("relative h-full overflow-x-hidden overflow-y-auto bg-primary", hasPanelEdge && "box-content border-r-[1.5px]")}
                >
                    <div style={{ width: PANEL_WIDTH }} className="flex h-full flex-col px-4 pt-6">
                        <h3 className="text-sm font-semibold text-brand-secondary">{focusedEntry.label}</h3>

                        <ul className="py-2">
                            {focusedEntry.items?.map((child) => (
                                <li key={child.label} className="py-px">
                                    <NavItemBase type="link" href={child.href} icon={child.icon} badge={child.badge} current={child.href === activeUrl}>
                                        {child.label}
                                    </NavItemBase>
                                </li>
                            ))}
                        </ul>

                        <div className="sticky bottom-0 mt-auto flex justify-between bg-primary pb-5">
                            <div>
                                <p className="text-sm font-semibold text-primary">{SAMPLE_PERSON.name}</p>
                                <p className="text-sm text-tertiary">{SAMPLE_PERSON.email}</p>
                            </div>
                            <div className="absolute -top-1 right-0">
                                <ButtonUtility variant="tertiary" size="xs" icon={EllipsisVertical} tooltip="Log out" />
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );

    return (
        <>
            <div
                className="z-50 hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex"
                onPointerEnter={() => setIsPointerInside(true)}
                onPointerLeave={() => setIsPointerInside(false)}
            >
                {rail}
                {panel}
            </div>

            {/* Only the rail takes room in the layout; the panel slides over the page. */}
            <div style={{ paddingLeft: RAIL_WIDTH }} className="invisible hidden lg:sticky lg:top-0 lg:bottom-0 lg:left-0 lg:block" />

            {/* Small screens get a full-width list in a drawer instead of the rail. */}
            <MobileNavigationHeader>
                <aside className="group flex h-full max-h-full w-full max-w-full flex-col justify-between overflow-y-auto bg-primary pt-4">
                    <div className="px-4">
                        <CompassLogo className="h-6" />
                    </div>

                    <NavList items={items} />

                    <div className="mt-auto flex flex-col gap-3 p-4">
                        <div className="flex flex-col">
                            <NavItemBase type="link" href="/support" icon={LifeBuoy} current={activeUrl === "/support"}>
                                Support
                            </NavItemBase>
                            <NavItemBase type="link" href="/settings" icon={Settings} current={activeUrl === "/settings"}>
                                Settings
                            </NavItemBase>
                        </div>

                        <NavAccountCard />
                    </div>
                </aside>
            </MobileNavigationHeader>
        </>
    );
};
