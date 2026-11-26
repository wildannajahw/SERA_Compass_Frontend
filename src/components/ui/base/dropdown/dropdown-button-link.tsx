import { useState } from "react";
import { Button as AriaButton, type Selection } from "react-aria-components";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";
import { ChevronDown, Trash } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

const roles = [
    { id: "owner", label: "Owner" },
    { id: "can-edit", label: "Can edit" },
    { id: "can-view", label: "Can view" },
];

/** Example: an inline text trigger that shows the current role and opens a menu to change it. */
export const DropdownButtonLink = () => {
    const [roleId, setRoleId] = useState("can-edit");
    const currentRole = roles.find((role) => role.id === roleId);

    const handleRoleChange = (keys: Selection) => {
        if (keys === "all") return;
        const [next] = keys;
        if (next !== undefined) setRoleId(String(next));
    };

    return (
        <Dropdown.Root>
            <AriaButton
                className={({ isPressed, isFocusVisible }) =>
                    cx(
                        "flex cursor-pointer items-center gap-1 rounded text-sm font-semibold text-tertiary",
                        "outline-0 outline-offset-2 outline-focus-ring",
                        (isPressed || isFocusVisible) && "outline-2",
                    )
                }
            >
                {currentRole?.label}
                <ChevronDown className="size-3 shrink-0 stroke-3 text-fg-quaternary" />
            </AriaButton>

            <Dropdown.Popover className="w-40">
                <Dropdown.Menu>
                    <Dropdown.Section selectionMode="single" selectedKeys={[roleId]} onSelectionChange={handleRoleChange}>
                        {roles.map((role) => (
                            <Dropdown.Item key={role.id} id={role.id}>
                                {role.label}
                            </Dropdown.Item>
                        ))}
                    </Dropdown.Section>
                    <Dropdown.Separator />
                    <Dropdown.Section>
                        <Dropdown.Item icon={Trash}>Delete</Dropdown.Item>
                    </Dropdown.Section>
                </Dropdown.Menu>
            </Dropdown.Popover>
        </Dropdown.Root>
    );
};
