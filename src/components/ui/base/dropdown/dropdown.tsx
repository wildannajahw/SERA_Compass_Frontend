import type { FC, ReactNode, RefAttributes } from "react";
import {
    Button,
    type ButtonProps,
    Header,
    Menu,
    MenuItem,
    type MenuItemProps,
    type MenuItemRenderProps,
    type MenuProps,
    MenuSection,
    MenuTrigger,
    Popover,
    type PopoverProps,
    Separator,
    type SeparatorProps,
} from "react-aria-components";
import { Check, ChevronRight, EllipsisVertical } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { Avatar } from "../avatar/avatar";
import { CheckboxBase } from "../checkbox/checkbox";
import { RadioButtonBase } from "../radio-buttons/radio-buttons";
import { ToggleBase } from "../toggle/toggle";

type SelectionMark = "checkmark" | "checkbox" | "radio" | "toggle" | "none";

/** Resolves a React Aria `className`, which is either a string or a function of the render state. */
function resolveClassName<S>(className: string | ((state: S & { defaultClassName: string | undefined }) => string) | undefined, state: S) {
    return typeof className === "function" ? className({ ...state, defaultClassName: undefined }) : className;
}

interface DropdownItemProps extends MenuItemProps {
    /** Text of the item. Takes the place of `children` when both are given. */
    label?: string;
    /** Short trailing note in a quieter colour, typically a keyboard shortcut. */
    addon?: string;
    /** Renders a bare menu item with no Compass styling, so you can supply the whole layout yourself. */
    isUnstyled?: boolean;
    /** Icon shown before the text. */
    icon?: FC<{ className?: string }>;
    /** Address of a small picture shown before the text, for people or workspaces. */
    avatarUrl?: string;
    /**
     * How a selected item is marked when the menu or section allows selection.
     * @default "checkmark"
     */
    selectionIndicator?: SelectionMark;
}

const ICON_CLASS = "size-4 shrink-0 stroke-[2.25px]";

/** The mark that shows whether a selectable item is on. */
const ItemMark = ({ kind, item, className }: { kind: SelectionMark; item: MenuItemRenderProps; className: string }) => {
    const { isSelected, hasSubmenu } = item;

    switch (kind) {
        case "checkmark":
            return <Check aria-hidden="true" className={cx(ICON_CLASS, "text-fg-brand-primary", !isSelected && "invisible", className)} />;
        case "checkbox":
            // A selected parent of a submenu reads as "some of these", so it shows the mixed state.
            return <CheckboxBase size="sm" isSelected={isSelected && !hasSubmenu} isIndeterminate={isSelected && hasSubmenu} className={cx("shrink-0", className)} />;
        case "radio":
            return <RadioButtonBase isSelected={isSelected} className={cx("shrink-0", className)} />;
        case "toggle":
            return <ToggleBase isSlim size="sm" isSelected={isSelected} className={cx("shrink-0", className)} />;
        default:
            return null;
    }
};

const DropdownItem = ({ label, addon, isUnstyled, icon: LeadingIcon, avatarUrl, selectionIndicator = "checkmark", children, className, ...itemProps }: DropdownItemProps) => {
    if (isUnstyled) {
        return (
            <MenuItem id={label} textValue={label} {...itemProps} className={className}>
                {children}
            </MenuItem>
        );
    }

    const hasLeadingVisual = Boolean(avatarUrl || LeadingIcon);
    const plainText = label ?? (typeof children === "string" ? children : undefined);

    return (
        <MenuItem
            textValue={plainText}
            {...itemProps}
            className={(item) =>
                cx("group block cursor-pointer px-1.5 py-px outline-hidden", item.isDisabled && "cursor-not-allowed opacity-50", resolveClassName(className, item))
            }
        >
            {(item) => {
                const isSelectable = item.selectionMode !== "none";
                const content: ReactNode = label || (typeof children === "function" ? children(item) : children);

                return (
                    <div
                        className={cx(
                            "relative flex items-center rounded-md px-2.5 py-2 transition duration-100 ease-linear",
                            "outline-focus-ring",
                            item.isFocusVisible && "outline-2 -outline-offset-2",
                            item.isFocused && "bg-primary_hover",
                            !item.isDisabled && "group-hover:bg-primary_hover",
                            item.hasSubmenu && "pr-1.5",
                        )}
                    >
                        {/* Without an icon or picture, the mark takes the leading slot. */}
                        {isSelectable && !hasLeadingVisual && <ItemMark kind={selectionIndicator} item={item} className="mr-2" />}

                        {avatarUrl && (
                            <div className="mr-2 flex size-4 items-center justify-center">
                                <Avatar aria-hidden="true" size="xs" src={avatarUrl} alt={label} className="size-5" />
                            </div>
                        )}

                        {LeadingIcon && <LeadingIcon aria-hidden="true" className={cx("mr-2 text-fg-quaternary", ICON_CLASS)} />}

                        <span className={cx("grow truncate text-sm font-semibold text-secondary", item.isFocused && "text-secondary_hover")}>{content}</span>

                        {addon && <span className="ml-1 shrink-0 pr-1 text-xs font-medium text-quaternary">{addon}</span>}

                        {/* With an icon or picture, the mark moves to the trailing edge. */}
                        {isSelectable && hasLeadingVisual && <ItemMark kind={selectionIndicator} item={item} className="ml-1" />}

                        {item.hasSubmenu && <ChevronRight aria-hidden="true" className={cx("ml-auto text-fg-quaternary", ICON_CLASS)} />}
                    </div>
                );
            }}
        </MenuItem>
    );
};

type DropdownMenuProps<T extends object> = MenuProps<T>;

const DropdownMenu = <T extends object>({ className, ...menuProps }: DropdownMenuProps<T>) => (
    <Menu {...menuProps} className={(menu) => cx("h-min overflow-y-auto py-1 outline-hidden select-none", resolveClassName(className, menu))} />
);

type DropdownPopoverProps = PopoverProps;

const POPOVER_ENTER =
    "duration-150 ease-out animate-in fade-in placement-right:slide-in-from-left-0.5 placement-top:slide-in-from-bottom-0.5 placement-bottom:slide-in-from-top-0.5";
const POPOVER_EXIT =
    "duration-100 ease-in animate-out fade-out placement-right:slide-out-to-left-0.5 placement-top:slide-out-to-bottom-0.5 placement-bottom:slide-out-to-top-0.5";

const DropdownPopover = ({ className, children, placement = "bottom right", ...popoverProps }: DropdownPopoverProps) => (
    <Popover
        placement={placement}
        {...popoverProps}
        className={(popover) =>
            cx(
                "w-62 origin-(--trigger-anchor-point) overflow-auto rounded-lg bg-primary shadow-lg ring-1 ring-secondary_alt will-change-transform",
                popover.isEntering && POPOVER_ENTER,
                popover.isExiting && POPOVER_EXIT,
                resolveClassName(className, popover),
            )
        }
    >
        {children}
    </Popover>
);

const DropdownSeparator = ({ className, ...separatorProps }: SeparatorProps) => (
    <Separator {...separatorProps} className={cx("my-1 h-px w-full bg-border-secondary", className)} />
);

const DropdownDotsButton = ({ className, ...buttonProps }: ButtonProps & RefAttributes<HTMLButtonElement>) => (
    <Button
        {...buttonProps}
        aria-label="Open menu"
        className={(button) => {
            const isActive = button.isPressed || button.isHovered;
            const showsRing = button.isPressed || button.isFocusVisible;

            return cx(
                "cursor-pointer rounded-md text-fg-quaternary outline-focus-ring transition duration-100 ease-linear",
                isActive && "text-fg-quaternary_hover",
                showsRing && "outline-2 outline-offset-2",
                resolveClassName(className, button),
            );
        }}
    >
        <EllipsisVertical className="size-5 transition-inherit-all" />
    </Button>
);

/**
 * The parts of a menu that opens from a trigger.
 *
 * `Root` pairs a trigger with a `Popover`; the popover holds a `Menu` of `Item`s, optionally grouped
 * into `Section`s with a `SectionHeader` and divided by `Separator`s. `DotsButton` is a ready-made
 * "more actions" trigger.
 */
export const Dropdown = {
    Root: MenuTrigger,
    Popover: DropdownPopover,
    Menu: DropdownMenu,
    Section: MenuSection,
    SectionHeader: Header,
    Item: DropdownItem,
    Separator: DropdownSeparator,
    DotsButton: DropdownDotsButton,
};
