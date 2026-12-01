import type { FC, HTMLAttributes, KeyboardEvent } from "react";
import { useRef } from "react";
import { useFocusManager } from "react-aria";
import type { DialogProps as AriaDialogProps, Placement as AriaPlacement } from "react-aria-components";
import { Button as AriaButton, Dialog as AriaDialog, DialogTrigger as AriaDialogTrigger, Popover as AriaPopover } from "react-aria-components";
import { AvatarLabelGroup } from "@/components/ui/base/avatar/avatar-label-group";
import { Button } from "@/components/ui/base/buttons/button";
import { RadioButtonBase } from "@/components/ui/base/radio-buttons/radio-buttons";
import { focusRing } from "@/components/ui/compass/focus";
import { BookOpen, ChevronsUpDown, LogOut, Plus, Settings, User } from "@/components/ui/icons";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { cx } from "@/utils/cx";

export type NavAccountType = {
    /** Stable key for the account. `selectedAccountId` refers to it. */
    id: string;
    /** Full name of the person. */
    name: string;
    /** The person's email address, shown under the name. */
    email: string;
    /** Address of the profile picture. Leave empty to show initials. */
    avatar: string;
    /** Presence shown as a dot on the avatar. */
    status: "online" | "offline";
};

/** Sample accounts used until the app passes its own. */
const SAMPLE_ACCOUNTS: NavAccountType[] = [
    { id: "ravi", name: "Ravi Menon", email: "ravi@company.com", avatar: "", status: "online" },
    { id: "lea", name: "Lea Okafor", email: "lea@company.com", avatar: "", status: "online" },
];

interface MenuActionProps extends HTMLAttributes<HTMLButtonElement> {
    /** Icon drawn before the label. */
    icon?: FC<{ className?: string }>;
    /** Text of the action. */
    label: string;
    /** Key combination shown at the end of the row. It is a hint only; nothing is bound to it. */
    shortcut?: string;
}

const MenuAction = ({ icon: Glyph, label, shortcut, className, ...buttonProps }: MenuActionProps) => (
    <button {...buttonProps} className={cx("group/item w-full cursor-pointer px-1.5 focus:outline-hidden", className)}>
        <span className="flex w-full items-center justify-between gap-3 rounded-md p-2 outline-focus-ring group-hover/item:bg-primary_hover group-focus-visible/item:outline-2 group-focus-visible/item:outline-offset-2">
            <span className="flex gap-2 text-sm font-semibold text-secondary group-hover/item:text-secondary_hover">
                {Glyph && <Glyph className="size-5 text-fg-quaternary group-hover/item:text-fg-quaternary_hover" />} {label}
            </span>

            {shortcut && <kbd className="flex rounded px-1 py-px font-body text-xs font-medium text-tertiary ring-1 ring-secondary ring-inset">{shortcut}</kbd>}
        </span>
    </button>
);

const AccountOption = ({ account, isSelected }: { account: NavAccountType; isSelected: boolean }) => (
    <button
        className={cx(
            "relative w-full cursor-pointer rounded-md px-2 py-1.5 text-left transition duration-100 ease-linear hover:bg-primary_hover focus:z-10",
            focusRing,
            isSelected && "bg-primary_hover",
        )}
    >
        <AvatarLabelGroup size="md" status="online" src={account.avatar} title={account.name} subtitle={account.email} />
        <RadioButtonBase isSelected={isSelected} className="absolute top-2 right-2" />
    </button>
);

export const NavAccountMenu = ({
    className,
    selectedAccountId = "dana",
    onSignOut,
    ...dialogProps
}: AriaDialogProps & {
    /** Extra classes for the dialog that holds the menu. */
    className?: string;
    /** Accounts to switch between. `NavAccountCard` hands its list down here; for now the menu always lists the built-in sample accounts. */
    accounts?: NavAccountType[];
    /** `id` of the account in use. Its row is highlighted and its radio button is filled. */
    selectedAccountId?: string;
    /** Called when "Sign out" is pressed. */
    onSignOut?: () => void;
}) => {
    const focus = useFocusManager();

    /** Up and down arrows walk through the actions, wrapping at either end. */
    const moveWithArrows = (event: KeyboardEvent) => {
        if (event.key === "ArrowDown") focus?.focusNext({ tabbable: true, wrap: true });
        else if (event.key === "ArrowUp") focus?.focusPrevious({ tabbable: true, wrap: true });
    };

    return (
        <AriaDialog {...dialogProps} className={cx("w-66 rounded-xl bg-secondary_alt shadow-lg ring ring-secondary_alt outline-hidden", className)}>
            <div onKeyDown={moveWithArrows}>
                <div className="rounded-xl bg-primary ring-1 ring-secondary">
                    <div className="flex flex-col gap-0.5 py-1.5">
                        <MenuAction icon={User} label="View profile" shortcut="⌘K->P" />
                        <MenuAction icon={Settings} label="Account settings" shortcut="⌘S" />
                        <MenuAction icon={BookOpen} label="Documentation" />
                    </div>

                    <div className="flex flex-col gap-0.5 border-t border-secondary py-1.5">
                        <div className="px-3 pt-1.5 pb-1 text-xs font-semibold text-tertiary">Switch account</div>

                        <div className="flex flex-col gap-0.5 px-1.5">
                            {SAMPLE_ACCOUNTS.map((account) => (
                                <AccountOption key={account.id} account={account} isSelected={account.id === selectedAccountId} />
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 px-2 pt-0.5 pb-2">
                        <Button variant="secondary" size="sm" iconLeading={Plus}>
                            Add account
                        </Button>
                    </div>
                </div>

                <div className="pt-1 pb-1.5">
                    <MenuAction icon={LogOut} label="Sign out" shortcut="⌥⇧Q" onClick={onSignOut} />
                </div>
            </div>
        </AriaDialog>
    );
};

const POPOVER_ENTER =
    "duration-150 ease-out animate-in fade-in placement-right:slide-in-from-left-0.5 placement-top:slide-in-from-bottom-0.5 placement-bottom:slide-in-from-top-0.5";
const POPOVER_EXIT =
    "duration-100 ease-in animate-out fade-out placement-right:slide-out-to-left-0.5 placement-top:slide-out-to-bottom-0.5 placement-bottom:slide-out-to-top-0.5";

export const NavAccountCard = ({
    popoverPlacement,
    selectedAccountId = "ravi",
    items = SAMPLE_ACCOUNTS,
    avatarRounded,
    onSignOut,
}: {
    /** Side of the card the account menu opens on. Default: `right bottom` from the `lg` breakpoint up, `top right` below it. */
    popoverPlacement?: AriaPlacement;
    /** `id` of the account from `items` that fills the card. When none matches, nothing renders and a warning is logged. */
    selectedAccountId?: string;
    /** Accounts the card can show. The list is also handed to the account menu. */
    items?: NavAccountType[];
    /** Shape of the avatar: a circle, or a rounded square when `false`. */
    avatarRounded?: boolean;
    /** Called when "Sign out" is pressed in the account menu. */
    onSignOut?: () => void;
}) => {
    const cardRef = useRef<HTMLDivElement>(null);
    const isWide = useBreakpoint("lg");
    const account = items.find((candidate) => candidate.id === selectedAccountId);

    if (!account) {
        console.warn(`Account with ID ${selectedAccountId} not found in <NavAccountCard />`);
        return null;
    }

    return (
        <div ref={cardRef} className="relative flex items-center gap-3 rounded-xl p-3 ring-1 ring-secondary ring-inset">
            <AvatarLabelGroup size="md" src={account.avatar} title={account.name} subtitle={account.email} status={account.status} isRounded={avatarRounded} />

            <AriaDialogTrigger>
                <AriaButton
                    className={cx(
                        "absolute top-2 right-2 flex cursor-pointer items-center justify-center rounded-md p-1.5 text-fg-quaternary transition duration-100 ease-linear hover:bg-primary_hover hover:text-fg-quaternary_hover pressed:bg-primary_hover pressed:text-fg-quaternary_hover",
                        focusRing,
                    )}
                >
                    <ChevronsUpDown className="size-4 shrink-0 stroke-[2.25px]" />
                </AriaButton>

                <AriaPopover
                    triggerRef={cardRef}
                    placement={popoverPlacement ?? (isWide ? "right bottom" : "top right")}
                    offset={8}
                    className={({ isEntering, isExiting }) =>
                        cx("origin-(--trigger-anchor-point) will-change-transform", isEntering && POPOVER_ENTER, isExiting && POPOVER_EXIT)
                    }
                >
                    <NavAccountMenu accounts={items} selectedAccountId={selectedAccountId} onSignOut={onSignOut} />
                </AriaPopover>
            </AriaDialogTrigger>
        </div>
    );
};
