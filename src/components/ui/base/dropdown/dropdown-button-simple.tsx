import { SubmenuTrigger } from "react-aria-components";
import { Button } from "@/components/ui/base/buttons/button";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";
import { ChevronDown } from "@/components/ui/icons";

const clipboardActions = [
    { label: "Cut", shortcut: "⌘X" },
    { label: "Copy", shortcut: "⌘C" },
    { label: "Paste", shortcut: "⌘V" },
];
const recordActions = ["Edit", "Duplicate", "Delete"];
const detailActions = ["Share", "Save as", "Archive"];

/** Example: a text-only actions menu opened from a secondary button, with one submenu. */
export const DropdownButtonSimple = () => (
    <Dropdown.Root>
        <Button size="sm" variant="secondary" iconTrailing={ChevronDown} className="group *:data-icon:size-4 *:data-icon:stroke-[2.25px]!">
            Account
        </Button>

        <Dropdown.Popover className="w-54">
            <Dropdown.Menu>
                <Dropdown.Section>
                    {clipboardActions.map(({ label, shortcut }) => (
                        <Dropdown.Item key={label} addon={shortcut}>
                            {label}
                        </Dropdown.Item>
                    ))}
                </Dropdown.Section>
                <Dropdown.Separator />
                <Dropdown.Section>
                    {recordActions.map((label) => (
                        <Dropdown.Item key={label}>{label}</Dropdown.Item>
                    ))}
                </Dropdown.Section>
                <Dropdown.Separator />
                <Dropdown.Section>
                    <SubmenuTrigger>
                        <Dropdown.Item>View details</Dropdown.Item>
                        <Dropdown.Popover placement="right top" offset={-6} className="w-50">
                            <Dropdown.Menu>
                                {detailActions.map((label) => (
                                    <Dropdown.Item key={label}>{label}</Dropdown.Item>
                                ))}
                            </Dropdown.Menu>
                        </Dropdown.Popover>
                    </SubmenuTrigger>
                </Dropdown.Section>
            </Dropdown.Menu>
        </Dropdown.Popover>
    </Dropdown.Root>
);
