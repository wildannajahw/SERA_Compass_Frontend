import { type FC, useState } from "react";
import type { Selection } from "react-aria-components";
import { Button as AriaButton, SubmenuTrigger } from "react-aria-components";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";
import { ChevronDown, CircleQuestionMark, LogOut, Moon, Plus, Settings, User } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

const accounts = [
    { id: "dana", name: "Dana Whitfield" },
    { id: "lea", name: "Lea Okafor" },
];

const supportLinks = ["Help center", "Contact support", "Send feedback"];

const signOutScopes = ["Current device", "All devices"];

const sectionHeading = "px-4 pt-1.5 pb-0.5 text-xs font-semibold text-brand-secondary";

/** An item that opens a nested menu of plain text choices to its right. */
const TextSubmenu = ({ label, icon, items }: { label: string; icon: FC<{ className?: string }>; items: string[] }) => (
    <SubmenuTrigger>
        <Dropdown.Item icon={icon}>{label}</Dropdown.Item>
        <Dropdown.Popover placement="right top" offset={-6}>
            <Dropdown.Menu>
                {items.map((item) => (
                    <Dropdown.Item key={item}>{item}</Dropdown.Item>
                ))}
            </Dropdown.Menu>
        </Dropdown.Popover>
    </SubmenuTrigger>
);

/** Example: a compact account card (avatar and name) that opens a full account menu with a plan header and a version footer. */
export const DropdownAccountCardSM = () => {
    const [activeAccount, setActiveAccount] = useState<Selection>(new Set(["dana"]));
    // The appearance switch is a one-item single-selection section: selected means dark.
    const [appearance, setAppearance] = useState<Selection>(new Set(["light-mode"]));

    return (
        <Dropdown.Root>
            <AriaButton
                className={({ isPressed, isFocused }) =>
                    cx(
                        "relative flex w-42 items-center gap-2 cursor-pointer rounded-lg bg-primary_alt p-1.5 text-left inset-ring-1 inset-ring-border-secondary outline-offset-2 outline-focus-ring",
                        (isPressed || isFocused) && "outline-2",
                    )
                }
            >
                <Avatar isBordered size="sm" src={undefined} status="online" />

                <p className="text-sm font-semibold text-primary">Dana Whitfield</p>

                <span className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-md">
                    <ChevronDown className="size-4 shrink-0 stroke-[2.25px] text-fg-quaternary" />
                </span>
            </AriaButton>

            <Dropdown.Popover className="w-60">
                <div className="flex flex-col border-b border-secondary px-4 py-3">
                    <p className="text-sm font-semibold text-primary">Pro account</p>
                    <p className="text-sm text-tertiary">dana@company.com</p>
                </div>
                <Dropdown.Menu>
                    <Dropdown.Item icon={User} addon="⌘K->P">
                        View profile
                    </Dropdown.Item>
                    <Dropdown.Item icon={Settings} addon="⌘S">
                        Settings
                    </Dropdown.Item>
                    <Dropdown.Section selectionMode="single" selectedKeys={appearance} onSelectionChange={setAppearance}>
                        <Dropdown.Item id="dark-mode" icon={Moon} selectionIndicator="toggle">
                            Dark mode
                        </Dropdown.Item>
                    </Dropdown.Section>

                    <TextSubmenu label="Support" icon={CircleQuestionMark} items={supportLinks} />

                    <Dropdown.Separator />

                    <Dropdown.Section selectionMode="single" selectedKeys={activeAccount} onSelectionChange={setActiveAccount}>
                        <Dropdown.SectionHeader className={sectionHeading}>Switch account</Dropdown.SectionHeader>
                        {accounts.map((account) => (
                            <Dropdown.Item key={account.id} id={account.id} avatarUrl={undefined} selectionIndicator="radio">
                                {account.name}
                            </Dropdown.Item>
                        ))}
                    </Dropdown.Section>

                    <Dropdown.Item icon={Plus}>Add account</Dropdown.Item>

                    <Dropdown.Separator />

                    <TextSubmenu label="Sign out" icon={LogOut} items={signOutScopes} />
                </Dropdown.Menu>
                <div className="flex justify-between border-t border-secondary px-4 py-3">
                    <span className="truncate text-sm text-quaternary">&copy; Compass</span>
                    <span className="text-sm text-quaternary">v12.6.8</span>
                </div>
            </Dropdown.Popover>
        </Dropdown.Root>
    );
};
