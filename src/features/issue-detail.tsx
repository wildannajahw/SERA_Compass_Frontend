import { useState } from "react";
import { Pencil, X } from "@/components/ui/icons";
import { Badge, Button, ButtonUtility, InlineEdit, RichTextEditor, Select, UserPicker, toast } from "@/components/ui";
import { STATUSES } from "@/api/db";
import type { Issue, IssuePatch, IssuePriority, IssueStatus, User } from "@/api/db";
import { useCurrentUser, useUpdateIssue } from "@/api/queries";

const TYPES: Record<Issue["type"], string> = { task: "Task", bug: "Bug", story: "Story", epic: "Epic", subtask: "Subtask" };
const PRIORITIES: { id: IssuePriority; label: string }[] = [
    { id: "highest", label: "Highest" },
    { id: "high", label: "High" },
    { id: "medium", label: "Medium" },
    { id: "low", label: "Low" },
    { id: "lowest", label: "Lowest" },
];

/** One issue, editable in place. Used in the modal over the board; it can sit on a page of its own just as well. */
export const IssueDetail = ({ issue, users, onClose }: { issue: Issue; users: User[]; onClose?: () => void }) => {
    const currentUser = useCurrentUser();
    const { update } = useUpdateIssue(issue.projectKey);
    // null while the description is only being read; the working copy while it is being edited.
    const [draft, setDraft] = useState<string | null>(null);
    const people = users.map((u) => ({ id: u.id, name: u.name, description: u.email }));
    const save = (patch: IssuePatch) => update(issue.key, patch, { onError: () => toast.error("Couldn't save the change", { description: "The issue is back as it was. Try again." }) });

    return (
        <div className="flex flex-col gap-6 p-6">
            <header className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 px-2 text-sm text-tertiary">
                        <Badge size="sm" color="gray">
                            {TYPES[issue.type]}
                        </Badge>
                        <span className="font-medium">{issue.key}</span>
                    </p>
                    <h2 className="mt-1">
                        <InlineEdit label="Title" isLabelHidden size="lg" isRequired value={issue.title} onChange={(title) => save({ title })} />
                    </h2>
                </div>
                {onClose && <ButtonUtility size="sm" variant="tertiary" icon={X} tooltip="Close" onClick={onClose} />}
            </header>

            <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_260px]">
                <section aria-label="Description" className="flex min-w-0 flex-col gap-3">
                    <div className="flex items-center justify-between gap-3">
                        <h3 className="text-sm font-semibold text-primary">Description</h3>
                        {draft === null && (
                            <Button variant="tertiary" size="sm" iconLeading={Pencil} onClick={() => setDraft(issue.description)}>
                                Edit
                            </Button>
                        )}
                    </div>
                    {draft === null ? (
                        issue.description ? (
                            <RichTextEditor label="Description" isLabelHidden isReadOnly mentions={people} value={issue.description} />
                        ) : (
                            <p className="text-md text-tertiary">No description yet.</p>
                        )
                    ) : (
                        <>
                            <RichTextEditor label="Description" isLabelHidden autoFocus mentions={people} placeholder="Say what happens and what should happen" defaultValue={draft} onChange={setDraft} />
                            <div className="flex justify-end gap-3">
                                <Button variant="secondary" size="sm" onClick={() => setDraft(null)}>
                                    Cancel
                                </Button>
                                <Button
                                    size="sm"
                                    onClick={() => {
                                        if (draft !== issue.description) save({ description: draft });
                                        setDraft(null);
                                    }}
                                >
                                    Save description
                                </Button>
                            </div>
                        </>
                    )}
                </section>

                <aside aria-label="Details" className="flex flex-col gap-4">
                    <Select label="Status" size="sm" items={STATUSES.map((s) => ({ id: s.id, label: s.title }))} selectedKey={issue.status} onSelectionChange={(key) => key && save({ status: key as IssueStatus })}>
                        {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                    </Select>
                    <Select label="Priority" size="sm" items={PRIORITIES} selectedKey={issue.priority} onSelectionChange={(key) => key && save({ priority: key as IssuePriority })}>
                        {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                    </Select>
                    <UserPicker label="Assignee" size="sm" users={people} currentUserId={currentUser.id} value={issue.assigneeId ? [issue.assigneeId] : []} onChange={([id]) => save({ assigneeId: id ?? null })} />
                    <div className="-mx-2">
                        <InlineEdit
                            label="Story points"
                            size="sm"
                            isActionsHidden
                            placeholder="Add an estimate"
                            value={issue.points === null ? "" : String(issue.points)}
                            validate={(v) => (/^\d*$/.test(v) ? null : "Enter a whole number.")}
                            onChange={(v) => save({ points: v === "" ? null : Number(v) })}
                        />
                    </div>
                </aside>
            </div>
        </div>
    );
};
