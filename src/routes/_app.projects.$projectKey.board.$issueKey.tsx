import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Alert, Dialog, Modal, ModalOverlay } from "@/components/ui";
import { issuesQuery, usersQuery } from "@/api/queries";
import { IssueDetail } from "@/features/issue-detail";

// The issue opens over the board, but it is a real URL: refreshing or sharing it shows the board with the issue open.
const IssueModal = () => {
    const { projectKey, issueKey } = Route.useParams();
    const navigate = Route.useNavigate();
    const { data: issue } = useSuspenseQuery({ ...issuesQuery(projectKey), select: (issues) => issues.find((i) => i.key === issueKey) });
    const { data: users } = useSuspenseQuery(usersQuery);
    const close = () => navigate({ to: "/projects/$projectKey/board", params: { projectKey }, search: true });

    return (
        <ModalOverlay isOpen isDismissable onOpenChange={(open) => !open && close()}>
            <Modal className="max-w-4xl">
                <Dialog aria-label={issue ? `${issue.key}: ${issue.title}` : "Issue not found"}>
                    {issue ? (
                        <IssueDetail issue={issue} users={users} onClose={close} />
                    ) : (
                        <div className="p-6">
                            <Alert color="error" title={`There is no issue "${issueKey}"`}>
                                It may have been deleted or moved to another project. Press Escape to go back to the board.
                            </Alert>
                        </div>
                    )}
                </Dialog>
            </Modal>
        </ModalOverlay>
    );
};

export const Route = createFileRoute("/_app/projects/$projectKey/board/$issueKey")({ component: IssueModal });
