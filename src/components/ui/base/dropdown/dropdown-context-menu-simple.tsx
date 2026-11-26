import { Button as AriaButton, SubmenuTrigger } from "react-aria-components";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";
import { focusRing } from "@/components/ui/compass/focus";
import { cx } from "@/utils/cx";

const clipboardActions = [
    { label: "Cut", shortcut: "⌘X" },
    { label: "Copy", shortcut: "⌘C" },
    { label: "Paste", shortcut: "⌘V" },
];
const recordActions = ["Edit", "Duplicate", "Delete"];
const detailActions = ["Share", "Save as", "Archive"];

/** Example: a text-only menu that opens where the person right-clicks (or long-presses) inside an area. */
export const DropdownContextMenuSimple = () => (
    <Dropdown.Root trigger="contextMenu">
        <AriaButton
            aria-label="Open context menu"
            className={cx(
                "flex h-40 w-full max-w-xs cursor-default items-center justify-center px-6 text-center text-sm text-tertiary select-none",
                "rounded-xl border border-dashed border-secondary bg-primary",
                focusRing,
            )}
        >
            Right-click anywhere in this area
        </AriaButton>

        <Dropdown.Popover placement="bottom left" className="w-54">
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
