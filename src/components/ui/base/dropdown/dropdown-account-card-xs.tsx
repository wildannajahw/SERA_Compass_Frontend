import { type FC, useState } from "react";
import type { Selection } from "react-aria-components";
import { Button as AriaButton, SubmenuTrigger } from "react-aria-components";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";
import { ChevronDown, LogOut, Moon, Plus, Settings } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

const accounts = [
    { id: "dana", name: "Dana Whitfield" },
    { id: "lea", name: "Lea Okafor" },
];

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

/** Example: the smallest account card (tiny avatar and name) that opens a short account menu. */
export const DropdownAccountCardXS = () => {
    const [activeAccount, setActiveAccount] = useState<Selection>(new Set(["dana"]));
    // The appearance switch is a one-item single-selection section: selected means dark.
    const [appearance, setAppearance] = useState<Selection>(new Set(["light-mode"]));

    return (
        <Dropdown.Root>
            <AriaButton
                className={({ isPressed, isFocused }) =>
                    cx(
                        "relative flex w-38 items-center gap-1.5 cursor-pointer rounded-lg bg-primary_alt p-2 text-left inset-ring-1 inset-ring-border-secondary outline-offset-2 outline-focus-ring",
                        (isPressed || isFocused) && "outline-2",
                    )
                }
            >
                <Avatar size="xs" src={undefined} className="size-5" />

                <p className="text-sm font-semibold text-primary">Dana Whitfield</p>

                <span className="absolute top-1 right-1 flex size-7 items-center justify-center rounded-md">
                    <ChevronDown className="size-4 shrink-0 stroke-[2.25px] text-fg-quaternary" />
                </span>
            </AriaButton>

            <Dropdown.Popover className="w-50">
                <Dropdown.Menu>
                    <Dropdown.Item icon={Settings} addon="⌘S">
                        Settings
                    </Dropdown.Item>
                    <Dropdown.Section selectionMode="single" selectedKeys={appearance} onSelectionChange={setAppearance}>
                        <Dropdown.Item id="dark-mode" icon={Moon} selectionIndicator="toggle">
                            Dark mode
                        </Dropdown.Item>
                    </Dropdown.Section>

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
            </Dropdown.Popover>
        </Dropdown.Root>
    );
};
