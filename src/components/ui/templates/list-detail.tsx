import { useState } from "react";
import { Mail, Search, Trash } from "@/components/ui/icons";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import { Badge } from "@/components/ui/base/badges/badges";
import { Button } from "@/components/ui/base/buttons/button";
import { Input } from "@/components/ui/base/input/input";
import { Card } from "@/components/ui/compass/card";
import { Divider } from "@/components/ui/compass/divider";
import { PageHeader } from "@/components/ui/compass/page-header";
import { cx } from "@/utils/cx";
import { AppShell } from "./app-shell";
import { people } from "./sample-data";

/** List → detail: a searchable list on the left, the selected record on the right (stacked on mobile). */
export const ListDetailTemplate = () => {
    const [selected, setSelected] = useState(people[0].id);
    const [query, setQuery] = useState("");
    const list = people.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
    const person = people.find((p) => p.id === selected) ?? people[0];
    return (
        <AppShell activeUrl="/team">
            <PageHeader title="Team" description="People with access to this workspace." breadcrumbs={[{ label: "Workspace", href: "#" }, { label: "Team" }]} actions={<Button>Invite people</Button>} />
            <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
                <div className="flex flex-col gap-3">
                    <Input aria-label="Search people" placeholder="Search people" icon={Search} size="sm" value={query} onChange={setQuery} />
                    <ul className="flex flex-col gap-1" role="listbox" aria-label="People">
                        {list.map((p) => (
                            <li key={p.id} role="option" aria-selected={p.id === selected}>
                                <button
                                    type="button"
                                    onClick={() => setSelected(p.id)}
                                    className={cx(
                                        "flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2",
                                        p.id === selected ? "bg-active" : "hover:bg-primary_hover",
                                    )}
                                >
                                    <Avatar size="sm" initials={p.initials} />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-semibold text-primary">{p.name}</span>
                                        <span className="block truncate text-sm text-tertiary">{p.email}</span>
                                    </span>
                                </button>
                            </li>
                        ))}
                        {list.length === 0 && <li className="px-3 py-6 text-center text-sm text-tertiary">No one matches "{query}".</li>}
                    </ul>
                </div>
                <Card.Root>
                    <Card.Header actions={<Button variant="secondary" size="sm" iconLeading={Mail}>Message</Button>}>
                        <div className="flex items-center gap-4">
                            <Avatar size="xl" initials={person.initials} />
                            <div>
                                <h2 className="text-lg font-semibold text-primary">{person.name}</h2>
                                <p className="text-sm text-tertiary">{person.email}</p>
                            </div>
                        </div>
                    </Card.Header>
                    <Card.Content className="flex flex-col gap-5">
                        <dl className="grid gap-4 sm:grid-cols-2">
                            <div><dt className="text-sm text-tertiary">Role</dt><dd className="mt-1"><Badge variant="pill" color="brand" size="sm">{person.role}</Badge></dd></div>
                            <div><dt className="text-sm text-tertiary">Last active</dt><dd className="mt-1 text-sm font-medium text-primary">2 hours ago</dd></div>
                            <div><dt className="text-sm text-tertiary">Projects</dt><dd className="mt-1 text-sm font-medium text-primary">6</dd></div>
                            <div><dt className="text-sm text-tertiary">Joined</dt><dd className="mt-1 text-sm font-medium text-primary">3 Mar 2025</dd></div>
                        </dl>
                        <Divider />
                        <div className="flex items-center justify-between gap-4">
                            <div><p className="text-sm font-semibold text-primary">Remove from workspace</p><p className="text-sm text-tertiary">They lose access to every project immediately.</p></div>
                            <Button variant="secondary" color="error" size="sm" iconLeading={Trash}>Remove</Button>
                        </div>
                    </Card.Content>
                </Card.Root>
            </div>
        </AppShell>
    );
};
