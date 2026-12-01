import { useSuspenseQuery } from "@tanstack/react-query";
import { Outlet, createFileRoute, useRouter } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { Search } from "@/components/ui/icons";
import { z } from "zod";
import { Alert, Board, Button, Input, IssueCard, PageHeader, UserPicker, toast } from "@/components/ui";
import type { BoardItem, BoardMove } from "@/components/ui";
import { STATUSES, rankBetween } from "@/api/db";
import type { Issue, IssueStatus } from "@/api/db";
import { issuesQuery, projectQuery, useCurrentUser, useUpdateIssue, usersQuery } from "@/api/queries";

// The board's filters live in the URL, so a filtered board can be bookmarked and shared.
const search = z.object({
    /** Text to find in issue titles and keys. */
    q: z.string().optional(),
    /** Show only this person's issues. */
    assignee: z.string().optional(),
});

interface Card extends BoardItem {
    issue: Issue;
}

const BoardPage = () => {
    const { projectKey } = Route.useParams();
    const { q = "", assignee } = Route.useSearch();
    const navigate = Route.useNavigate();
    const { data: project } = useSuspenseQuery(projectQuery(projectKey));
    const { data: issues } = useSuspenseQuery(issuesQuery(projectKey));
    const { data: users } = useSuspenseQuery(usersQuery);
    const { update } = useUpdateIssue(projectKey);
    const currentUser = useCurrentUser();
    const assigneeOf = (id: string | null) => {
        const user = users.find((u) => u.id === id);
        return user && { name: user.name, isColorful: true };
    };

    const text = q.trim().toLowerCase();
    const cards: Card[] = issues
        .filter((i) => (!text || i.title.toLowerCase().includes(text) || i.key.toLowerCase().includes(text)) && (!assignee || i.assigneeId === assignee))
        .map((issue) => ({ id: issue.key, columnId: issue.status, title: issue.title, issue }));

    const setSearch = (next: z.infer<typeof search>) => navigate({ search: (current) => ({ ...current, ...next }), replace: true });

    const onItemMove = (move: BoardMove) => {
        const at = (key?: string) => issues.find((i) => i.key === key);
        // A move saves two fields on one issue: its column, and a rank between its new neighbours.
        update(
            move.itemIds[0],
            { status: move.toColumnId as IssueStatus, rank: rankBetween(at(move.previousItemId), at(move.nextItemId)) },
            { onError: () => toast.error("Couldn't move the issue", { description: "It is back where it was. Try again." }) },
        );
    };

    return (
        <>
            {/* Where the board sits (project, then Board) is in the shell's top bar. */}
            <PageHeader title={project.name} description="Drag an issue to change its status or priority order." />
            <div className="flex flex-wrap items-end gap-3">
                <div className="w-64">
                    <Input aria-label="Search issues" placeholder="Search issues" icon={Search} size="sm" value={q} onChange={(value) => setSearch({ q: value || undefined })} />
                </div>
                <div className="w-56">
                    <UserPicker
                        label="Assignee"
                        isLabelHidden
                        size="sm"
                        placeholder="Anyone"
                        users={users.map((u) => ({ id: u.id, name: u.name, description: u.email }))}
                        currentUserId={currentUser.id}
                        value={assignee ? [assignee] : []}
                        onChange={([id]) => setSearch({ assignee: id })}
                    />
                </div>
                {(q || assignee) && (
                    <Button variant="tertiary" size="sm" onClick={() => setSearch({ q: undefined, assignee: undefined })}>
                        Clear filters
                    </Button>
                )}
            </div>
            <Board<Card>
                aria-label={`${project.name} board`}
                columns={STATUSES}
                items={cards}
                onItemMove={onItemMove}
                onItemPress={(card) => navigate({ to: "/projects/$projectKey/board/$issueKey", params: { projectKey, issueKey: card.id }, search: true })}
                emptyState={q || assignee ? "No matching issues" : "No issues"}
                renderItem={({ issue }) => (
                    <IssueCard
                        variant="plain"
                        title={issue.title}
                        reference={issue.key}
                        type={issue.type}
                        priority={issue.priority}
                        labels={issue.labels.map((label) => ({ label }))}
                        estimate={issue.points ?? undefined}
                        assignee={assigneeOf(issue.assigneeId)}
                    />
                )}
            />
            {/* An open issue renders here, over the board. */}
            <Outlet />
        </>
    );
};

const BoardError = ({ error }: ErrorComponentProps) => {
    const router = useRouter();
    return (
        <Alert color="error" title="Couldn't load the board" actions={<Button size="sm" variant="secondary" onClick={() => router.invalidate()}>Try again</Button>}>
            {error instanceof Error ? error.message : "Something went wrong."}
        </Alert>
    );
};

export const Route = createFileRoute("/_app/projects/$projectKey/board")({
    validateSearch: search,
    // Start every request the page needs before it renders; hovering a link to the board preloads them too.
    loader: ({ context: { queryClient }, params: { projectKey } }) =>
        Promise.all([queryClient.ensureQueryData(projectQuery(projectKey)), queryClient.ensureQueryData(issuesQuery(projectKey)), queryClient.ensureQueryData(usersQuery)]),
    component: BoardPage,
    errorComponent: BoardError,
});
