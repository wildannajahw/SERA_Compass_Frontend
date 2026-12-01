import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import {
    Button as AriaButton,
    Dialog as AriaDialog,
    DialogTrigger as AriaDialogTrigger,
    Link as AriaLink,
    Modal as AriaModal,
    ModalOverlay as AriaModalOverlay,
    Popover as AriaPopover,
} from "react-aria-components";
import { NavAccountCard, NavAccountMenu } from "@/components/ui/application/app-navigation/base-components/nav-account-card";
import type { NavAccountType } from "@/components/ui/application/app-navigation/base-components/nav-account-card";
import { NavItemBase } from "@/components/ui/application/app-navigation/base-components/nav-item";
import { NavList } from "@/components/ui/application/app-navigation/base-components/nav-list";
import type { NavItemType } from "@/components/ui/application/app-navigation/config";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import { ButtonUtility } from "@/components/ui/base/buttons/button-utility";
import { Tooltip } from "@/components/ui/base/tooltip/tooltip";
import { CompassLogo, CompassLogoMinimal } from "@/components/ui/foundations/logo/compass-logo";
import { Menu, PanelLeft, Search, X } from "@/components/ui/icons";
import type { IconComponent } from "@/components/ui/icons";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { cx } from "@/utils/cx";
import { Breadcrumbs } from "./breadcrumbs";
import type { BreadcrumbItem } from "./breadcrumbs";
import { focusRing } from "./focus";
import { KbdShortcut } from "./kbd";

/** One group of sidebar rows. */
export interface AppLayoutSection {
    /** Small heading above the group, such as "Projects". Leave it out for a group without a heading (usually the first). */
    label?: string;
    /** The group's rows. A row with `items` expands in place in the sidebar, and opens a panel beside the rail when the sidebar is collapsed. Every row needs an `icon` so it can show in the rail. */
    items: NavItemType[];
}

/** A small icon button: the action next to the logo. */
export interface AppLayoutAction {
    /** Name of the action, such as "New issue". It is the tooltip and what screen readers announce. */
    label: string;
    /** Icon drawn in the button. */
    icon: IconComponent;
    /** Where the button leads. Give this or `onPress`. */
    href?: string;
    /** Called when the button is pressed. Give this or `href`. */
    onPress?: () => void;
}

export interface AppLayoutProps {
    /** Groups of sidebar rows, top to bottom. */
    sections: AppLayoutSection[];
    /** Rows pinned to the bottom of the sidebar, above the account (for example Settings and Help). */
    footerItems?: NavItemType[];
    /** Address of the page the person is on. The matching row is marked as current, and a collapsed group that holds it is highlighted. */
    activeUrl?: string;
    /** Shown at the top of the expanded sidebar. Default: the Compass logo. */
    logo?: ReactNode;
    /** Shown at the top of the collapsed rail. Default: the Compass mark. */
    logoMinimal?: ReactNode;
    /** A small icon button next to the logo, such as "New issue". */
    headerAction?: AppLayoutAction;
    /** Called when the search field is pressed. Usually opens a `CommandPalette`. Without it there is no search field. */
    onSearchPress?: () => void;
    /** The signed-in person, shown at the bottom of the sidebar with a menu to sign out. */
    account?: NavAccountType;
    /** Called when "Sign out" is pressed in the account menu. */
    onSignOut?: () => void;
    /** Where the page sits, shown in the top bar. The last item is the current page. */
    breadcrumbs?: BreadcrumbItem[];
    /** Buttons at the right end of the top bar, such as the page's main action. */
    actions?: ReactNode;
    /** Whether the sidebar is collapsed to a rail of icons (controlled). Large screens only: smaller screens always use a menu button. */
    isCollapsed?: boolean;
    /** Whether the sidebar starts collapsed (uncontrolled). Default `false`. */
    defaultCollapsed?: boolean;
    /** Called when the person collapses or expands the sidebar. Save it to keep their choice. */
    onCollapsedChange?: (isCollapsed: boolean) => void;
    /** The page. */
    children?: ReactNode;
}

/** True when the row, or one of its children, points at `url`. */
const leadsTo = (item: NavItemType, url: string | undefined) => Boolean(url) && (item.href === url || Boolean(item.items?.some((child) => child.href === url)));

/** The badge as words for a screen reader, when it is plain text or a number. */
const badgeText = (badge: NavItemType["badge"]) => (typeof badge === "string" || typeof badge === "number" ? `, ${badge}` : "");

const ActionButton = ({ action, size = "sm", tooltipPlacement }: { action: AppLayoutAction; size?: "xs" | "sm"; tooltipPlacement?: "top" | "right" }) =>
    action.href ? (
        <ButtonUtility variant="secondary" size={size} icon={action.icon} tooltip={action.label} tooltipPlacement={tooltipPlacement} href={action.href} />
    ) : (
        <ButtonUtility variant="secondary" size={size} icon={action.icon} tooltip={action.label} tooltipPlacement={tooltipPlacement} onPress={action.onPress} />
    );

interface SidebarPanelProps extends Pick<
    AppLayoutProps,
    "sections" | "footerItems" | "activeUrl" | "logo" | "headerAction" | "onSearchPress" | "account" | "onSignOut"
> {
    /** Shown in the drawer: a button that closes it. */
    onClose?: () => void;
    className?: string;
}

/** The expanded sidebar: logo and action, search, the groups of rows, then footer rows and the account. */
const SidebarPanel = ({
    sections,
    footerItems = [],
    activeUrl,
    logo,
    headerAction,
    onSearchPress,
    account,
    onSignOut,
    onClose,
    className,
}: SidebarPanelProps) => (
    <nav aria-label="Main" className={cx("flex h-full flex-col gap-4 bg-primary px-3 pt-2 pb-3 [@media(max-height:800px)]:gap-3", className)}>
        {/* As tall as the top bar (which sits 8px down in its panel), so their bottom edges line up. */}
        <div className="flex h-13 shrink-0 items-center gap-1 pl-2">
            <div className="flex min-w-0 flex-1 items-center">{logo ?? <CompassLogo className="h-6" />}</div>
            {headerAction && <ActionButton action={headerAction} />}
            {onClose && <ButtonUtility variant="tertiary" icon={X} tooltip="Close menu" onPress={onClose} />}
        </div>

        {onSearchPress && (
            <AriaButton
                onPress={onSearchPress}
                aria-label="Search"
                aria-keyshortcuts="Meta+K Control+K"
                className={cx(
                    "flex h-9 w-full shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-primary px-3 text-sm text-placeholder shadow-xs ring-1 ring-primary transition duration-100 ease-linear ring-inset hover:bg-primary_hover",
                    focusRing,
                )}
            >
                <Search className="size-4 shrink-0 text-fg-quaternary" aria-hidden="true" />
                <span className="flex-1 text-left">Search</span>
                <KbdShortcut keys={["mod", "K"]} size="sm" />
            </AriaButton>
        )}

        {/* Only the groups scroll: on a short screen the logo, search, footer rows and account stay in view. */}
        <div className="-mx-3 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 [@media(max-height:800px)]:gap-2">
            {sections.map((section, index) => (
                <div key={section.label ?? index} className="flex flex-col">
                    {section.label && <h2 className="px-2 pb-1 text-xs font-semibold text-quaternary">{section.label}</h2>}
                    <NavList items={section.items} activeUrl={activeUrl} className="px-0 pt-0" />
                </div>
            ))}
        </div>

        {(footerItems.length > 0 || account) && (
            <div className="flex shrink-0 flex-col gap-3 [@media(max-height:800px)]:gap-2">
                {footerItems.length > 0 && (
                    <ul className="flex flex-col">
                        {footerItems.map(({ label, href, icon, badge }) => (
                            <li key={label} className="py-px">
                                <NavItemBase type="link" href={href} icon={icon} badge={badge} current={Boolean(href) && href === activeUrl}>
                                    {label}
                                </NavItemBase>
                            </li>
                        ))}
                    </ul>
                )}
                {account && <NavAccountCard items={[account]} selectedAccountId={account.id} onSignOut={onSignOut} />}
            </div>
        )}
    </nav>
);

const RAIL_ITEM = cx(
    "relative flex size-10 cursor-pointer items-center justify-center rounded-md text-fg-quaternary transition duration-100 ease-linear hover:bg-primary_hover hover:text-fg-quaternary_hover",
    focusRing,
);
const RAIL_CURRENT = "bg-secondary text-fg-quaternary_hover hover:bg-secondary_hover";

const RailIcon = ({ item }: { item: NavItemType }) => {
    const Icon = item.icon;
    return (
        <>
            {Icon && <Icon className="size-5" />}
            {item.badge != null && <span aria-hidden="true" className="absolute top-2 right-2 size-2 rounded-full bg-brand-solid ring-2 ring-bg-primary" />}
        </>
    );
};

/** A rail row that leads somewhere. Its name shows in a tooltip. */
const RailLink = ({ item, activeUrl }: { item: NavItemType; activeUrl?: string }) => {
    const current = Boolean(item.href) && item.href === activeUrl;
    return (
        <Tooltip title={item.label} placement="right">
            <AriaLink
                href={item.href}
                aria-label={item.label + badgeText(item.badge)}
                aria-current={current ? "page" : undefined}
                className={cx(RAIL_ITEM, current && RAIL_CURRENT)}
            >
                <RailIcon item={item} />
            </AriaLink>
        </Tooltip>
    );
};

/** A rail row with children: it opens a panel beside the rail that lists them. */
const RailGroup = ({ item, activeUrl }: { item: NavItemType; activeUrl?: string }) => (
    <AriaDialogTrigger>
        <Tooltip title={item.label} placement="right">
            <AriaButton aria-label={item.label} className={cx(RAIL_ITEM, leadsTo(item, activeUrl) && RAIL_CURRENT)}>
                <RailIcon item={item} />
            </AriaButton>
        </Tooltip>
        <AriaPopover
            placement="right top"
            offset={10}
            className={({ isEntering, isExiting }) =>
                cx(
                    "w-64 rounded-xl bg-primary p-2 shadow-lg ring-1 ring-secondary outline-hidden",
                    isEntering && "duration-150 ease-out animate-in fade-in slide-in-from-left-1",
                    isExiting && "duration-100 ease-in animate-out fade-out",
                )
            }
        >
            <AriaDialog aria-label={item.label} className="outline-hidden">
                {({ close }) => (
                    <>
                        <p className="px-2 pt-1 pb-2 text-sm font-semibold text-primary">{item.label}</p>
                        <ul>
                            {item.items?.map((child) => (
                                <li key={child.label} className="py-px">
                                    <NavItemBase
                                        type="link"
                                        href={child.href}
                                        icon={child.icon}
                                        badge={child.badge}
                                        current={child.href === activeUrl}
                                        onPress={close}
                                    >
                                        {child.label}
                                    </NavItemBase>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </AriaDialog>
        </AriaPopover>
    </AriaDialogTrigger>
);

const RailDivider = () => <hr className="h-px w-8 shrink-0 border-none bg-border-secondary" />;

/** The collapsed sidebar: one icon per row, with names in tooltips. */
const SidebarRail = ({
    sections,
    footerItems = [],
    activeUrl,
    logoMinimal,
    headerAction,
    onSearchPress,
    account,
    onSignOut,
}: Omit<AppLayoutProps, "children">) => (
    <nav aria-label="Main" className="flex h-full w-17 flex-col items-center gap-3 bg-primary pt-2 pb-3">
        <div className="flex h-13 shrink-0 items-center">{logoMinimal ?? <CompassLogoMinimal className="size-7" />}</div>
        {(headerAction || onSearchPress) && (
            <div className="flex flex-col items-center gap-1.5">
                {onSearchPress && <ButtonUtility variant="secondary" icon={Search} tooltip="Search" tooltipPlacement="right" onPress={onSearchPress} />}
                {headerAction && <ActionButton action={headerAction} tooltipPlacement="right" />}
            </div>
        )}
        {/* As in the expanded sidebar, only the groups scroll. */}
        <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-3 overflow-y-auto">
            {sections.map((section, index) => (
                <div key={section.label ?? index} className="flex flex-col items-center gap-3">
                    <RailDivider />
                    <ul aria-label={section.label} className="flex flex-col items-center gap-0.5">
                        {section.items.map((item) => (
                            <li key={item.label}>
                                {item.items?.length ? <RailGroup item={item} activeUrl={activeUrl} /> : <RailLink item={item} activeUrl={activeUrl} />}
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
        <div className="flex shrink-0 flex-col items-center gap-3">
            {footerItems.length > 0 && (
                <ul className="flex flex-col items-center gap-0.5">
                    {footerItems.map((item) => (
                        <li key={item.label}>
                            <RailLink item={item} activeUrl={activeUrl} />
                        </li>
                    ))}
                </ul>
            )}
            {account && (
                <AriaDialogTrigger>
                    <AriaButton aria-label={`Account: ${account.name}`} className={cx("cursor-pointer rounded-full", focusRing)}>
                        <Avatar size="md" alt={account.name} src={account.avatar || undefined} status={account.status} />
                    </AriaButton>
                    <AriaPopover
                        placement="right bottom"
                        offset={10}
                        className={({ isEntering, isExiting }) =>
                            cx(
                                isEntering && "duration-150 ease-out animate-in fade-in slide-in-from-left-1",
                                isExiting && "duration-100 ease-in animate-out fade-out",
                            )
                        }
                    >
                        <NavAccountMenu accounts={[account]} selectedAccountId={account.id} onSignOut={onSignOut} />
                    </AriaPopover>
                </AriaDialogTrigger>
            )}
        </div>
    </nav>
);

/**
 * The frame of a signed-in app: a sidebar of navigation on the left, and a content panel with a top bar on the right.
 * On large screens the sidebar collapses to a rail of icons from the top bar's button. Below `lg` the sidebar opens
 * as a drawer from a menu button in the top bar. Put the page in `children`.
 */
export const AppLayout = ({
    sections,
    footerItems,
    activeUrl,
    logo,
    logoMinimal,
    headerAction,
    onSearchPress,
    account,
    onSignOut,
    breadcrumbs,
    actions,
    isCollapsed,
    defaultCollapsed = false,
    onCollapsedChange,
    children,
}: AppLayoutProps) => {
    const [collapsedState, setCollapsedState] = useState(defaultCollapsed);
    const collapsed = isCollapsed ?? collapsedState;
    const toggleCollapsed = () => {
        if (isCollapsed === undefined) setCollapsedState(!collapsed);
        onCollapsedChange?.(!collapsed);
    };

    // The drawer closes when the person goes to another page, or when the window grows wide enough for the sidebar.
    const isWide = useBreakpoint("lg");
    const [isDrawerOpen, setDrawerOpen] = useState(false);
    useEffect(() => setDrawerOpen(false), [activeUrl, isWide]);

    const nav = {
        sections,
        footerItems,
        activeUrl,
        headerAction,
        onSearchPress,
        account,
        onSignOut,
    };

    return (
        <div className="flex min-h-dvh bg-primary">
            <div className="sticky top-0 hidden h-dvh shrink-0 lg:flex">
                {collapsed ? <SidebarRail {...nav} logoMinimal={logoMinimal} /> : <SidebarPanel {...nav} logo={logo} className="w-70" />}
            </div>

            <div className="flex min-w-0 flex-1 flex-col lg:py-2 lg:pr-2">
                {/* A border, not a ring: a ring is drawn outside the box, and the sticky sidebar would cover its left side. */}
                <div className="flex min-w-0 flex-1 flex-col bg-primary lg:rounded-xl lg:border lg:border-secondary lg:shadow-xs">
                    <header className="flex min-h-14 flex-wrap items-center gap-2 border-b border-secondary px-3 py-2 lg:min-h-13 lg:pr-3 lg:pl-2">
                        {/* One button or the other, never both in the page: a hidden button could keep focus and its tooltip when the window narrows. */}
                        {isWide ? (
                            <ButtonUtility
                                variant="tertiary"
                                icon={PanelLeft}
                                tooltip={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                                tooltipPlacement="bottom"
                                onPress={toggleCollapsed}
                            />
                        ) : (
                            <AriaDialogTrigger isOpen={isDrawerOpen} onOpenChange={setDrawerOpen}>
                                <ButtonUtility variant="tertiary" icon={Menu} tooltip="Open menu" />
                                <AriaModalOverlay
                                    isDismissable
                                    className={({ isEntering, isExiting }) =>
                                        cx(
                                            "fixed inset-0 z-50 bg-overlay/70 backdrop-blur-[2px] lg:hidden",
                                            isEntering && "duration-300 ease-out animate-in fade-in",
                                            isExiting && "duration-200 ease-in animate-out fade-out",
                                        )
                                    }
                                >
                                    <AriaModal
                                        className={({ isEntering, isExiting }) =>
                                            cx(
                                                "h-dvh w-full max-w-78 shadow-xl",
                                                isEntering && "duration-300 ease-out animate-in slide-in-from-left",
                                                isExiting && "duration-200 ease-in animate-out slide-out-to-left",
                                            )
                                        }
                                    >
                                        <AriaDialog aria-label="Menu" className="h-full outline-hidden">
                                            <SidebarPanel {...nav} logo={logo} onClose={() => setDrawerOpen(false)} />
                                        </AriaDialog>
                                    </AriaModal>
                                </AriaModalOverlay>
                            </AriaDialogTrigger>
                        )}

                        {/* A phone has room for the current page's name only. */}
                        <div className="flex min-w-0 flex-1 items-center">
                            {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={isWide ? breadcrumbs : breadcrumbs.slice(-1)} />}
                        </div>

                        {actions && <div className="flex items-center gap-2">{actions}</div>}
                    </header>

                    <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 py-6 md:px-8 md:py-8">{children}</main>
                </div>
            </div>
        </div>
    );
};
