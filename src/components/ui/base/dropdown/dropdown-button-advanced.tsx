import { type FC, useState } from "react";
import type { Selection } from "react-aria-components";
import { SubmenuTrigger } from "react-aria-components";
import { Button } from "@/components/ui/base/buttons/button";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";
import { ArrowLeft, ArrowRight, Box, ChevronDown, CodeXml, Copy, Download, PencilLine, RefreshCcw, Scissors, Star } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

interface PageAction {
    label: string;
    icon: FC<{ className?: string }>;
    shortcut?: string;
}

const navigationActions: PageAction[] = [
    { label: "Back", icon: ArrowLeft },
    { label: "Forward", icon: ArrowRight },
    { label: "Reload", icon: RefreshCcw, shortcut: "⌘R" },
];

const pageActions: PageAction[] = [
    { label: "Edit page", icon: PencilLine },
    { label: "Add to favorites", icon: Star },
];

const viewToggles = [
    { id: "show-bookmarks", label: "Show bookmarks" },
    { id: "show-urls", label: "Show full URLs" },
];

const people = [
    { id: "dana", name: "Dana Whitfield", isOnline: true },
    { id: "lea", name: "Lea Okafor", isOnline: false },
];

const exportFormats = ["PDF", "HTML", "Markdown"];
const developerActions = ["View source", "Developer tools", "Inspect elements"];

/** A presence dot for the leading slot of an item, with the state also spelled out for screen readers. */
const PresenceDot = ({ isOnline }: { isOnline: boolean }) => (
    <span className="mr-2 inline-flex shrink-0 items-center justify-center p-[5px]">
        <span className={cx("inline-block size-1.5 rounded-full", isOnline ? "bg-fg-success-secondary" : "bg-neutral-300")} />
        <span className="sr-only">{isOnline ? "Online" : "Offline"}</span>
    </span>
);

const OnlineDot = () => <PresenceDot isOnline />;
const OfflineDot = () => <PresenceDot isOnline={false} />;

const renderAction = ({ label, icon, shortcut }: PageAction) => (
    <Dropdown.Item key={label} icon={icon} addon={shortcut}>
        {label}
    </Dropdown.Item>
);

/** A nested menu of plain text items that opens to the right of its parent item. */
const TextSubmenu = ({ label, icon, items }: { label: string; icon: PageAction["icon"]; items: string[] }) => (
    <SubmenuTrigger>
        <Dropdown.Item icon={icon}>{label}</Dropdown.Item>
        <Dropdown.Popover placement="right top" offset={-6} className="w-50">
            <Dropdown.Menu selectionMode="none">
                {items.map((item) => (
                    <Dropdown.Item key={item}>{item}</Dropdown.Item>
                ))}
            </Dropdown.Menu>
        </Dropdown.Popover>
    </SubmenuTrigger>
);

const TriggerChevron = (props: { className?: string }) => <ChevronDown data-icon="trailing" {...props} className="size-4! stroke-[2.25px]!" />;

/** Example: a browser-style actions menu with icons, shortcuts, checkable options and nested submenus, opened from a button. */
export const DropdownButtonAdvanced = () => {
    const [enabledToggles, setEnabledToggles] = useState<Selection>(new Set(["show-bookmarks"]));

    return (
        <Dropdown.Root>
            <Button size="sm" variant="secondary" className="group" iconTrailing={TriggerChevron}>
                Actions
            </Button>

            <Dropdown.Popover className="w-60">
                <Dropdown.Menu selectionMode="none">
                    <Dropdown.Section>{[...navigationActions, ...pageActions].map(renderAction)}</Dropdown.Section>

                    <Dropdown.Separator />

                    <Dropdown.Section selectionMode="multiple" selectedKeys={enabledToggles} onSelectionChange={setEnabledToggles}>
                        {viewToggles.map((toggle) => (
                            <Dropdown.Item key={toggle.id} id={toggle.id}>
                                {toggle.label}
                            </Dropdown.Item>
                        ))}
                    </Dropdown.Section>

                    <Dropdown.Separator />

                    <Dropdown.Section>
                        {people.map((person) => (
                            <Dropdown.Item key={person.id} id={person.id} icon={person.isOnline ? OnlineDot : OfflineDot}>
                                {person.name}
                            </Dropdown.Item>
                        ))}
                    </Dropdown.Section>

                    <Dropdown.Separator />

                    <Dropdown.Section>
                        <SubmenuTrigger>
                            <Dropdown.Item icon={Box}>More tools</Dropdown.Item>
                            <Dropdown.Popover placement="right top" offset={-6} className="w-50">
                                <Dropdown.Menu selectionMode="none">
                                    <TextSubmenu label="Save as" icon={Download} items={exportFormats} />
                                    <Dropdown.Item addon="⌘X" icon={Scissors}>
                                        Cut
                                    </Dropdown.Item>
                                    <Dropdown.Item addon="⌘C" icon={Copy}>
                                        Copy
                                    </Dropdown.Item>

                                    <Dropdown.Separator />

                                    <TextSubmenu label="Developer" icon={CodeXml} items={developerActions} />
                                </Dropdown.Menu>
                            </Dropdown.Popover>
                        </SubmenuTrigger>
                    </Dropdown.Section>
                </Dropdown.Menu>
            </Dropdown.Popover>
        </Dropdown.Root>
    );
};
