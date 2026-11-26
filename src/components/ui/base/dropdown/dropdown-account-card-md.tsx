import { type FC, useState } from "react";
import type { Selection } from "react-aria-components";
import { Button as AriaButton, SubmenuTrigger } from "react-aria-components";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";
import { ChevronsUpDown, CircleQuestionMark, LogOut, Moon, Plus, Settings, User } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { AvatarLabelGroup } from "../avatar/avatar-label-group";

const workspaces = [
    { id: "compass-app", name: "Compass app" },
    { id: "design-system", name: "Design system" },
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

/** Example: a wide account card (avatar, name and email) that opens a full account menu with a plan header and a version footer. */
export const DropdownAccountCardMD = () => {
    const [activeWorkspace, setActiveWorkspace] = useState<Selection>(new Set(["compass-app"]));
    // The appearance switch is a one-item single-selection section: selected means dark.
    const [appearance, setAppearance] = useState<Selection>(new Set(["light-mode"]));

    return (
        <Dropdown.Root>
            <AriaButton
                className={({ isPressed, isFocusVisible }) =>
                    cx(
                        "relative w-60 cursor-pointer rounded-lg bg-primary_alt p-2 text-left inset-ring-1 inset-ring-border-secondary outline-offset-2 outline-focus-ring",
                        (isPressed || isFocusVisible) && "outline-2",
                    )
                }
            >
                <AvatarLabelGroup size="md" src={undefined} status="online" title="Dana Whitfield" subtitle="dana@company.com" />

                <span className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-md">
                    <ChevronsUpDown className="size-4 shrink-0 stroke-[2.25px] text-fg-quaternary" />
                </span>
            </AriaButton>

            <Dropdown.Popover className="w-60">
                <div className="flex flex-col border-b border-secondary px-4 py-3">
                    <p className="text-sm font-semibold text-primary">Pro account</p>
                    <p className="text-sm text-tertiary">Renews 10 August 2028</p>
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

                    <Dropdown.Section selectionMode="single" selectedKeys={activeWorkspace} onSelectionChange={setActiveWorkspace}>
                        <Dropdown.SectionHeader className={sectionHeading}>Workspace</Dropdown.SectionHeader>
                        {workspaces.map((workspace) => (
                            <Dropdown.Item key={workspace.id} id={workspace.id}>
                                {workspace.name}
                            </Dropdown.Item>
                        ))}
                    </Dropdown.Section>

                    <Dropdown.Item icon={Plus}>New workspace</Dropdown.Item>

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
