import { type FC, useState } from "react";
import type { Selection } from "react-aria-components";
import { SubmenuTrigger } from "react-aria-components";
import { Button } from "@/components/ui/base/buttons/button";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";
import { ChevronDown, CircleQuestionMark, LogOut, Moon, Plus, Settings, User } from "@/components/ui/icons";

const accounts = [
    { id: "dana", name: "Dana Whitfield" },
    { id: "lea", name: "Lea Okafor" },
];

const supportLinks = ["Help center", "Contact support", "Send feedback"];

const sectionHeading = "px-4 pt-1.5 pb-0.5 text-xs font-semibold text-brand-secondary";

const TriggerChevron = (props: { className?: string }) => <ChevronDown data-icon="trailing" {...props} className="size-4! stroke-[2.25px]!" />;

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

/** Example: an account menu opened from a button, with an appearance switch, account switcher and a sign-out footer. */
export const DropdownAccountButton = () => {
    const [activeAccount, setActiveAccount] = useState<Selection>(new Set(["dana"]));
    // The appearance switch is a one-item single-selection section: selected means dark.
    const [appearance, setAppearance] = useState<Selection>(new Set(["light-mode"]));

    return (
        <Dropdown.Root>
            <Button size="sm" variant="secondary" className="group" iconTrailing={TriggerChevron}>
                Account
            </Button>

            <Dropdown.Popover className="w-60 rounded-b-xl bg-secondary_alt">
                <Dropdown.Menu className="rounded-b-xl bg-primary ring-1 ring-secondary">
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
                </Dropdown.Menu>
                <div className="flex flex-col gap-3 p-3">
                    <Button size="xs" variant="secondary" iconLeading={LogOut} className="text-center">
                        Sign out
                    </Button>
                </div>
            </Dropdown.Popover>
        </Dropdown.Root>
    );
};
