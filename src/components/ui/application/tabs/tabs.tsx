import type { ComponentPropsWithRef, FC, ReactNode } from "react";
import { createContext, isValidElement, useContext } from "react";
import type { TabListProps as AriaTabListProps, TabProps as AriaTabProps, TabRenderProps as AriaTabRenderProps } from "react-aria-components";
import { Tab as AriaTab, TabList as AriaTabList, TabPanel as AriaTabPanel, Tabs as AriaTabs, TabsContext, useSlottedContext } from "react-aria-components";
import { Badge } from "@/components/ui/base/badges/badges";
import { focusRing } from "@/components/ui/compass/focus";
import { cx } from "@/utils/cx";
import { isReactComponent } from "@/utils/is-react-component";

type Orientation = "horizontal" | "vertical";
type TabSize = "sm" | "md";

type ButtonLook = "button-brand" | "button-gray" | "button-border" | "button-minimal";
type HorizontalLook = ButtonLook | "underline";
type VerticalLook = ButtonLook | "line";
type TabLook = HorizontalLook | VerticalLook;
type LookFor<O> = O extends "horizontal" ? HorizontalLook : VerticalLook;

/** One look, described in parts: the list around the tabs, a resting tab, a highlighted tab, and its padding per size. */
interface LookRecipe {
    /** Classes for the list. */
    list: (options: { size: TabSize; isFullWidth?: boolean }) => string;
    /** Classes every tab of this look carries. */
    tab?: string;
    /** Classes added while the tab is selected or hovered. */
    highlighted: string;
    /** Padding of a tab, per size. */
    padding: Record<TabSize, string>;
    /** Whether the badge turns brand-coloured with the tab (otherwise it stays a neutral outlined badge). */
    hasTintedBadge: boolean;
}

const BUTTON_PADDING: Record<TabSize, string> = { sm: "py-2 px-2.5", md: "py-2.5 px-2.5" };
const BRAND_HIGHLIGHT = "text-brand-secondary *:data-icon:text-fg-brand-secondary_hover";
const GRAY_HIGHLIGHT = "text-secondary *:data-icon:text-fg-secondary_hover";

const LOOKS: Record<TabLook, LookRecipe> = {
    "button-brand": {
        list: () => "gap-1",
        highlighted: cx("bg-brand-primary_alt", BRAND_HIGHLIGHT),
        padding: BUTTON_PADDING,
        hasTintedBadge: true,
    },
    "button-gray": {
        list: () => "gap-1",
        highlighted: cx("bg-primary_hover", GRAY_HIGHLIGHT),
        padding: BUTTON_PADDING,
        hasTintedBadge: false,
    },
    "button-border": {
        list: ({ size }) => cx("gap-1 rounded-[10px] bg-secondary_alt p-1 ring-1 ring-secondary ring-inset", size === "md" && "rounded-xl p-1.5"),
        highlighted: cx("bg-primary_alt shadow-sm", GRAY_HIGHLIGHT),
        padding: BUTTON_PADDING,
        hasTintedBadge: false,
    },
    "button-minimal": {
        list: () => "gap-0.5 rounded-lg bg-secondary_alt ring-1 ring-secondary ring-inset",
        tab: "rounded-lg",
        highlighted: cx("bg-primary_alt shadow-xs ring-1 ring-primary ring-inset", GRAY_HIGHLIGHT),
        padding: BUTTON_PADDING,
        hasTintedBadge: false,
    },
    underline: {
        list: ({ isFullWidth }) => cx("gap-3", isFullWidth && "w-full gap-4"),
        tab: "rounded-none border-b-2 border-transparent",
        highlighted: cx("border-fg-brand-primary_alt", BRAND_HIGHLIGHT),
        padding: { sm: "px-0.5 pt-0 pb-2.5", md: "px-0.5 pt-0 pb-2.5" },
        hasTintedBadge: true,
    },
    line: {
        list: () => "gap-2",
        tab: "rounded-none border-l-2 border-transparent",
        highlighted: cx("border-fg-brand-primary_alt", BRAND_HIGHLIGHT),
        padding: { sm: "py-0.5 pr-3 pl-2.5", md: "py-1 pr-3.5 pl-3" },
        hasTintedBadge: true,
    },
};

const TEXT_SIZE: Record<TabSize, string> = {
    sm: "gap-1 text-sm font-semibold *:data-icon:size-4",
    md: "gap-1.5 text-md font-semibold *:data-icon:size-5",
};

/** The line that runs under a horizontal row of underlined tabs. */
const BASELINE = "relative before:absolute before:inset-x-0 before:bottom-0 before:h-px before:bg-border-secondary";

interface TabListSettings {
    size?: TabSize;
    type?: TabLook;
    orientation?: Orientation;
    fullWidth?: boolean;
}

/** Lets each tab read the settings of the list it sits in. */
const TabListSettingsContext = createContext<TabListSettings>({ size: "sm", type: "button-brand" });

interface TabListComponentProps<T extends object, K extends Orientation> extends Omit<AriaTabListProps<T>, "items"> {
    /** Size of the tabs: `sm` (default) inside cards and panels, `md` at the top of a page. */
    size?: TabSize;
    /**
     * The look of the tabs. `underline` draws a line under the selected tab (horizontal lists) and `line` draws one beside it (vertical lists); `button-brand`, `button-gray`, `button-border` and `button-minimal` fill the selected tab like a button.
     * @default "button-brand"
     */
    variant?: LookFor<K>;
    /** `horizontal` puts the tabs in a row, `vertical` in a column. Default: whatever the surrounding `Tabs` uses. */
    orientation?: K;
    /** Data for the tabs. With `items` and no children, one tab is rendered per entry, using the entry as the tab's props. */
    items?: T[];
    /** Makes the list fill its container, with the tabs sharing the width equally. */
    isFullWidth?: boolean;
}

export const TabList = <T extends Orientation>({
    size = "sm",
    variant = "button-brand",
    orientation: ownOrientation,
    isFullWidth,
    className,
    children,
    ...listProps
}: TabListComponentProps<TabComponentProps, T>) => {
    const tabs = useSlottedContext(TabsContext);
    const orientation: Orientation = ownOrientation ?? tabs?.orientation ?? "horizontal";
    const look: TabLook = variant;

    return (
        <TabListSettingsContext.Provider value={{ size, type: look, orientation, fullWidth: isFullWidth }}>
            <AriaTabList
                {...listProps}
                className={(state) =>
                    cx(
                        "group flex",
                        LOOKS[look].list({ size, isFullWidth }),
                        orientation === "vertical" && "w-max flex-col",
                        orientation === "horizontal" && look === "underline" && BASELINE,
                        typeof className === "function" ? className(state) : className,
                    )
                }
            >
                {children ?? (listProps.items ? (item) => <Tab {...item}>{item.children}</Tab> : undefined)}
            </AriaTabList>
        </TabListSettingsContext.Provider>
    );
};

export const TabPanel = ({ className, ...panelProps }: ComponentPropsWithRef<typeof AriaTabPanel>) => (
    <AriaTabPanel {...panelProps} className={(state) => cx(focusRing, typeof className === "function" ? className(state) : className)} />
);

interface TabComponentProps extends AriaTabProps {
    /** Text of the tab. Used when no children are given. */
    label?: ReactNode;
    /** Content of the tab. Pass a function to read the tab's state (selected, hovered, …). */
    children?: ReactNode | ((props: AriaTabRenderProps) => ReactNode);
    /** Icon shown before the text: an icon component, or an element that is rendered as it is. */
    icon?: FC<{ className?: string }> | ReactNode;
    /** A count or short word shown in a badge after the text (from the `md` breakpoint up). */
    badge?: number | string;
}

export const Tab = ({ label, children, badge, icon: Icon, className, ...tabProps }: TabComponentProps) => {
    const { size = "sm", type: look = "button-brand", fullWidth } = useContext(TabListSettingsContext);
    const recipe = LOOKS[look];

    return (
        <AriaTab
            {...tabProps}
            className={(state) =>
                cx(
                    "z-10 flex h-max cursor-pointer items-center justify-center gap-2 rounded-md whitespace-nowrap text-quaternary transition duration-100 ease-linear",
                    "group-orientation-vertical:justify-start",
                    fullWidth && "w-full flex-1",
                    TEXT_SIZE[size],
                    recipe.padding[size],
                    "outline-focus-ring *:data-icon:text-fg-quaternary",
                    recipe.tab,
                    state.isFocusVisible && "outline-2 -outline-offset-2",
                    (state.isSelected || state.isHovered) && recipe.highlighted,
                    typeof className === "function" ? className(state) : className,
                )
            }
        >
            {(state) => {
                const isHighlighted = state.isSelected || state.isHovered;

                return (
                    <>
                        {isValidElement(Icon) && Icon}
                        {isReactComponent(Icon) && <Icon data-icon className="transition-inherit-all" />}

                        <span className={cx("flex items-center gap-1.5", look !== "line" && "px-0.5")}>
                            {typeof children === "function" ? children(state) : children || label}

                            {badge && (
                                <Badge
                                    size="sm"
                                    variant={recipe.hasTintedBadge ? "pill" : "modern"}
                                    color={recipe.hasTintedBadge && isHighlighted ? "brand" : "gray"}
                                    className={cx("hidden transition-inherit-all md:flex", size === "sm" && "-my-px")}
                                >
                                    {badge}
                                </Badge>
                            )}
                        </span>
                    </>
                );
            }}
        </AriaTab>
    );
};

export const Tabs = ({ className, ...tabsProps }: ComponentPropsWithRef<typeof AriaTabs>) => (
    <AriaTabs
        keyboardActivation="manual"
        {...tabsProps}
        className={(state) => cx("flex w-full flex-col", typeof className === "function" ? className(state) : className)}
    />
);

Tabs.Panel = TabPanel;
Tabs.List = TabList;
Tabs.Item = Tab;
