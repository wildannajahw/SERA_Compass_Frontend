import { SubmenuTrigger } from "react-aria-components";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";

const clipboardActions = [
    { label: "Cut", shortcut: "⌘X" },
    { label: "Copy", shortcut: "⌘C" },
    { label: "Paste", shortcut: "⌘V" },
];
const recordActions = ["Edit", "Duplicate", "Delete"];
const detailActions = ["Share", "Save as", "Archive"];

/** Example: a text-only actions menu opened from the "more actions" dots button. */
export const DropdownIconSimple = () => (
    <Dropdown.Root>
        <Dropdown.DotsButton />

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
