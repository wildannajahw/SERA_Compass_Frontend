import { type FC, useState } from "react";
import type { Selection } from "react-aria-components";
import { Button as AriaButton, SubmenuTrigger } from "react-aria-components";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import { Button } from "@/components/ui/base/buttons/button";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";
import { Box, CircleQuestionMark, Layers2, LogOut, Moon, Settings, User } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { AvatarLabelGroup } from "../avatar/avatar-label-group";

const supportLinks = ["Help center", "Contact support", "Send feedback"];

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

/** Example: an account menu opened from the person's avatar, with their details on top and a sign-out button below. */
export const DropdownAvatar = () => {
    // The appearance switch is a one-item single-selection section: selected means dark.
    const [appearance, setAppearance] = useState<Selection>(new Set(["light-mode"]));

    return (
        <Dropdown.Root>
            <AriaButton
                className={({ isPressed, isFocusVisible }) =>
                    cx("group relative inline-flex cursor-pointer rounded-full outline-offset-2 outline-focus-ring", (isPressed || isFocusVisible) && "outline-2")
                }
            >
                <Avatar alt="Dana Whitfield" src={undefined} size="sm" />
            </AriaButton>

            <Dropdown.Popover className="w-60">
                <div className="flex gap-3 border-b border-secondary p-3">
                    <AvatarLabelGroup size="md" src={undefined} status="online" title="Dana Whitfield" subtitle="dana@company.com" />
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

                    <Dropdown.Separator />

                    <Dropdown.Item icon={Layers2} addon="⌘S">
                        Changelog
                    </Dropdown.Item>

                    <TextSubmenu label="Support" icon={CircleQuestionMark} items={supportLinks} />

                    <Dropdown.Item icon={Box}>API</Dropdown.Item>
                </Dropdown.Menu>
                <div className="flex flex-col gap-3 border-t border-secondary p-3">
                    <Button size="xs" variant="secondary" iconLeading={LogOut} className="text-center">
                        Sign out
                    </Button>
                </div>
            </Dropdown.Popover>
        </Dropdown.Root>
    );
};
