import { useState } from "react";
import { Link, Pencil } from "@/components/ui/icons";
import { Badge } from "@/components/ui/base/badges/badges";
import { Button } from "@/components/ui/base/buttons/button";
import { Select } from "@/components/ui/base/select/select";
import { ActivityFeed } from "@/components/ui/compass/activity-feed";
import type { ActivityItem } from "@/components/ui/compass/activity-feed";
import { Breadcrumbs } from "@/components/ui/compass/breadcrumbs";
import { Card } from "@/components/ui/compass/card";
import { InlineEdit } from "@/components/ui/compass/inline-edit";
import { IssueCard } from "@/components/ui/compass/issue-card";
import type { IssueCardPriority } from "@/components/ui/compass/issue-card";
import { RichTextEditor, getMentionedIds } from "@/components/ui/compass/rich-text-editor";
import { SectionHeader } from "@/components/ui/compass/section";
import { UserPicker } from "@/components/ui/compass/user-picker";
import { AppShell } from "./app-shell";
import { issue, issueComments, issuePriorities, issueStatuses, issueSubtasks, people } from "./sample-data";

const me = "dw";
const nameOf = (id: string) => people.find((p) => p.id === id)?.name ?? "Someone";

/** Issue detail: an editable title and description, subtasks and comments on the left; status, people and other details on the right (stacked on mobile). */
export const IssueDetailTemplate = () => {
    const [title, setTitle] = useState(issue.title);
    const [description, setDescription] = useState(issue.description);
    const [draft, setDraft] = useState<string | null>(null);
    const [status, setStatus] = useState(issue.status);
    const [priority, setPriority] = useState(issue.priority);
    const [assignee, setAssignee] = useState([issue.assigneeId]);
    const [watchers, setWatchers] = useState(["dw", "lo"]);
    const [points, setPoints] = useState(issue.points);
    const [comments, setComments] = useState(issueComments);
    const [comment, setComment] = useState("");
    // Remounting the comment box is the simplest way to empty it after posting.
    const [commentKey, setCommentKey] = useState(0);
    const [copied, setCopied] = useState(false);

    const postComment = () => {
        // getMentionedIds(comment) is who to notify.
        const mentioned = getMentionedIds(comment).filter((id) => !watchers.includes(id));
        if (mentioned.length > 0) setWatchers([...watchers, ...mentioned]);
        setComments([{ id: `c${comments.length + 1}`, authorId: me, timestamp: "Just now", html: comment }, ...comments]);
        setComment("");
        setCommentKey((k) => k + 1);
    };

    const activity: ActivityItem[] = comments.map((c) => ({
        id: c.id,
        actor: { name: nameOf(c.authorId) },
        action: "commented",
        timestamp: c.timestamp,
        content: <RichTextEditor label={`Comment by ${nameOf(c.authorId)}`} isLabelHidden isReadOnly size="sm" mentions={people} value={c.html} />,
    }));

    return (
        <AppShell activeUrl="/projects">
            <header className="flex flex-col gap-4 border-b border-secondary pb-5">
                <Breadcrumbs items={[{ label: "Projects", href: "#" }, { label: "Compass app", href: "#" }, { label: issue.reference }]} />
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <h1 className="-ml-2 min-w-0 flex-1">
                        <InlineEdit label="Title" isLabelHidden size="lg" isRequired value={title} onChange={setTitle} />
                    </h1>
                    <div className="flex shrink-0 items-center gap-3">
                        <Button
                            variant="secondary"
                            iconLeading={Link}
                            onClick={() => {
                                setCopied(true);
                                setTimeout(() => setCopied(false), 2000);
                            }}
                        >
                            {copied ? "Link copied" : "Copy link"}
                        </Button>
                        <div className="w-40">
                            <Select aria-label="Status" size="sm" items={issueStatuses} selectedKey={status} onSelectionChange={(key) => key && setStatus(String(key))}>
                                {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                            </Select>
                        </div>
                    </div>
                </div>
            </header>

            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
                <div className="flex min-w-0 flex-col gap-10">
                    <section aria-label="Description" className="flex flex-col gap-3">
                        <SectionHeader
                            title="Description"
                            size="sm"
                            isDivided={false}
                            actions={
                                draft === null && (
                                    <Button variant="tertiary" size="sm" iconLeading={Pencil} onClick={() => setDraft(description)}>
                                        Edit
                                    </Button>
                                )
                            }
                        />
                        {draft === null ? (
                            description ? (
                                <RichTextEditor label="Description" isLabelHidden isReadOnly mentions={people} value={description} />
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
                                            setDescription(draft);
                                            setDraft(null);
                                        }}
                                    >
                                        Save description
                                    </Button>
                                </div>
                            </>
                        )}
                    </section>

                    <section aria-label="Subtasks" className="flex flex-col gap-3">
                        <SectionHeader title="Subtasks" size="sm" isDivided={false} badge={<Badge size="sm" color="gray">{issueSubtasks.length}</Badge>} />
                        <div className="grid gap-3 sm:grid-cols-2">
                            {issueSubtasks.map((s) => (
                                <IssueCard key={s.reference} size="sm" type="subtask" href="#" reference={s.reference} title={s.title} priority={s.priority} status={s.status} assignee={{ name: nameOf(s.assigneeId) }} />
                            ))}
                        </div>
                    </section>

                    <section aria-label="Comments" className="flex flex-col gap-4">
                        <SectionHeader title="Comments" size="sm" isDivided={false} badge={<Badge size="sm" color="gray">{comments.length}</Badge>} />
                        <div className="flex flex-col gap-3">
                            <RichTextEditor
                                key={commentKey}
                                label="Add a comment"
                                isLabelHidden
                                size="sm"
                                minHeight={80}
                                placeholder="Add a comment. Type @ to mention someone."
                                tools={["bold", "italic", "code", "bulletList", "link"]}
                                mentions={people}
                                onChange={setComment}
                            />
                            <div className="flex justify-end">
                                <Button size="sm" isDisabled={!comment} onClick={postComment}>
                                    Comment
                                </Button>
                            </div>
                        </div>
                        <ActivityFeed aria-label="Comments" items={activity} emptyState="No comments yet." />
                    </section>
                </div>

                <Card.Root padding="sm">
                    <Card.Header title="Details" />
                    <Card.Content className="flex flex-col gap-4">
                        <div className="-mx-2 flex flex-col gap-4">
                            <UserPicker label="Assignee" variant="plain" size="sm" users={people} currentUserId={me} value={assignee} onChange={setAssignee} />
                            <UserPicker label="Reporter" variant="plain" size="sm" users={people} isReadOnly value={[issue.reporterId]} />
                            <UserPicker label="Watchers" variant="plain" size="sm" selectionMode="multiple" placeholder="No one" users={people} currentUserId={me} value={watchers} onChange={setWatchers} />
                            <InlineEdit label="Story points" size="sm" isActionsHidden placeholder="Add an estimate" value={points} onChange={setPoints} validate={(v) => (/^\d*$/.test(v) ? null : "Enter a whole number.")} />
                        </div>
                        <Select label="Priority" size="sm" items={issuePriorities} selectedKey={priority} onSelectionChange={(key) => key && setPriority(String(key) as IssueCardPriority)}>
                            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                        </Select>
                        <div>
                            <p className="mb-1.5 text-sm font-medium text-secondary">Labels</p>
                            <div className="flex flex-wrap gap-1">
                                {issue.labels.map((l) => (
                                    <Badge key={l} size="sm" color="gray">
                                        {l}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    </Card.Content>
                    <Card.Footer className="justify-start">
                        <p className="text-xs text-tertiary">
                            Created {issue.created} · Updated {issue.updated}
                        </p>
                    </Card.Footer>
                </Card.Root>
            </div>
        </AppShell>
    );
};
