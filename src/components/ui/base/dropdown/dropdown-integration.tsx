import type { FC } from "react";
import { Button } from "@/components/ui/base/buttons/button";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";
import { ChevronDown, CodeXml, Copy, Database, Link, SquareTerminal, Webhook } from "@/components/ui/icons";

interface ConnectAction {
    label: string;
    icon: FC<{ className?: string }>;
    shortcut?: string;
}

const developerActions: ConnectAction[] = [
    { label: "Copy API key", icon: Copy, shortcut: "⌘C" },
    { label: "Open CLI setup", icon: SquareTerminal },
    { label: "View SDK docs", icon: CodeXml },
];

const connectionActions: ConnectAction[] = [
    { label: "Add a webhook", icon: Webhook },
    { label: "Connect a data source", icon: Database },
    { label: "Browse integrations", icon: Link },
];

const renderAction = ({ label, icon, shortcut }: ConnectAction) => (
    <Dropdown.Item key={label} icon={icon} addon={shortcut}>
        {label}
    </Dropdown.Item>
);

/**
 * Example: a "Connect" menu of developer and integration actions.
 * Replace the items with your real integrations, using each partner's official icon from its brand kit.
 */
export const DropdownIntegration = () => (
    <Dropdown.Root>
        <Button size="sm" variant="secondary" iconTrailing={ChevronDown}>
            Connect
        </Button>
        <Dropdown.Popover className="w-64">
            <Dropdown.Menu>
                <Dropdown.Section>{developerActions.map(renderAction)}</Dropdown.Section>
                <Dropdown.Separator />
                <Dropdown.Section>{connectionActions.map(renderAction)}</Dropdown.Section>
            </Dropdown.Menu>
        </Dropdown.Popover>
    </Dropdown.Root>
);
