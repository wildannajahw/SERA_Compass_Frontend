import { useState } from "react";
import type { Selection } from "react-aria-components";
import { Autocomplete, SearchField, SubmenuTrigger, useFilter } from "react-aria-components";
import { Button } from "@/components/ui/base/buttons/button";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";
import { ChevronDown, Plus, Search } from "@/components/ui/icons";
import { InputBase } from "../input/input";

const members = [
    { id: "dana", name: "Dana Whitfield" },
    { id: "tomas", name: "Tomás Reyes" },
    { id: "mei", name: "Mei Tanaka" },
    { id: "sam", name: "Sam Carter" },
];

/** The first team opens a submenu of its members; the rest are plain tickable rows. */
const [leadTeam, ...otherTeams] = [
    { id: "compass-app", name: "Compass app" },
    { id: "design-system", name: "Design system" },
    { id: "platform", name: "Platform" },
    { id: "mobile", name: "Mobile" },
    { id: "growth", name: "Growth" },
    { id: "support", name: "Support" },
];

const TriggerChevron = (props: { className?: string }) => <ChevronDown data-icon="trailing" {...props} className="size-4! stroke-[2.25px]!" />;

/** Example: a searchable menu of teams that can be ticked, one of which expands to its members, with a footer action. */
export const DropdownSearchAdvanced = () => {
    const [teamsWithAccess, setTeamsWithAccess] = useState<Selection>(new Set(["compass-app", "design-system"]));
    const { contains } = useFilter({ sensitivity: "base" });

    return (
        <Dropdown.Root>
            <Button size="sm" variant="secondary" className="group" iconTrailing={TriggerChevron}>
                Manage access
            </Button>

            <Dropdown.Popover className="w-60">
                <Autocomplete filter={contains}>
                    <SearchField aria-label="Search teams" className="flex gap-3 border-b border-secondary p-3">
                        <InputBase size="md" placeholder="Search" icon={Search} />
                    </SearchField>
                    <Dropdown.Menu selectionMode="multiple" selectedKeys={teamsWithAccess} onSelectionChange={setTeamsWithAccess}>
                        <SubmenuTrigger>
                            <Dropdown.Item id={leadTeam.id} textValue={leadTeam.name} selectionIndicator="checkbox">
                                {leadTeam.name}
                            </Dropdown.Item>
                            <Dropdown.Popover placement="right top" offset={-6} className="w-50">
                                <Dropdown.Menu selectionMode="multiple">
                                    {members.map((member) => (
                                        <Dropdown.Item key={member.id} id={member.id} selectionIndicator="checkbox" avatarUrl={undefined}>
                                            {member.name}
                                        </Dropdown.Item>
                                    ))}
                                </Dropdown.Menu>
                            </Dropdown.Popover>
                        </SubmenuTrigger>

                        {otherTeams.map((team) => (
                            <Dropdown.Item key={team.id} id={team.id} textValue={team.name} selectionIndicator="checkbox">
                                {team.name}
                            </Dropdown.Item>
                        ))}
                    </Dropdown.Menu>
                    <div className="flex flex-col gap-3 border-t border-secondary p-3">
                        <Button size="xs" variant="secondary" iconLeading={Plus}>
                            Create team
                        </Button>
                    </div>
                </Autocomplete>
            </Dropdown.Popover>
        </Dropdown.Root>
    );
};
