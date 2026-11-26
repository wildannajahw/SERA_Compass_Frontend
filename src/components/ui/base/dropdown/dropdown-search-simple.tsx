import { useState } from "react";
import type { Selection } from "react-aria-components";
import { Autocomplete, SearchField, useFilter } from "react-aria-components";
import { Button } from "@/components/ui/base/buttons/button";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";
import { ChevronDown, Search } from "@/components/ui/icons";
import { InputBase } from "../input/input";

const people = [
    { id: "dana", name: "Dana Whitfield" },
    { id: "tomas", name: "Tomás Reyes" },
    { id: "mei", name: "Mei Tanaka" },
    { id: "sam", name: "Sam Carter" },
    { id: "ravi", name: "Ravi Menon" },
    { id: "lea", name: "Lea Okafor" },
    { id: "noor", name: "Noor Haddad" },
    { id: "jonas", name: "Jonas Lindqvist" },
    { id: "amara", name: "Amara Osei" },
];

const TriggerChevron = (props: { className?: string }) => <ChevronDown data-icon="trailing" {...props} className="size-4! stroke-[2.25px]!" />;

/** Example: a menu with a search box on top that filters a list of people who can each be ticked. */
export const DropdownSearchSimple = () => {
    const [withAccess, setWithAccess] = useState<Selection>(new Set(["dana", "tomas"]));
    const { contains } = useFilter({ sensitivity: "base" });

    return (
        <Dropdown.Root>
            <Button size="sm" variant="secondary" className="group" iconTrailing={TriggerChevron}>
                Manage access
            </Button>

            <Dropdown.Popover className="w-60">
                <Autocomplete filter={contains}>
                    <SearchField aria-label="Search people" className="flex gap-3 border-b border-secondary p-3">
                        <InputBase size="md" placeholder="Search" icon={Search} />
                    </SearchField>
                    <Dropdown.Menu selectionMode="multiple" selectedKeys={withAccess} onSelectionChange={setWithAccess}>
                        {people.map((person) => (
                            <Dropdown.Item key={person.id} id={person.id} textValue={person.name} selectionIndicator="checkbox">
                                {person.name}
                            </Dropdown.Item>
                        ))}
                    </Dropdown.Menu>
                </Autocomplete>
            </Dropdown.Popover>
        </Dropdown.Root>
    );
};
