import { CloudOff, Plus, RefreshCw, Search } from "@/components/ui/icons";
import { EmptyState } from "@/components/ui/application/empty-state/empty-state";
import { Button } from "@/components/ui/base/buttons/button";
import { Card } from "@/components/ui/compass/card";
import { Skeleton, SkeletonRegion, SkeletonText } from "@/components/ui/compass/skeleton";

/** First-use empty state: say what will appear and give one way to start. */
export const PageEmptyState = () => (
    <EmptyState size="md">
        <EmptyState.Header><EmptyState.FeaturedIcon icon={Search} color="gray" /></EmptyState.Header>
        <EmptyState.Content>
            <EmptyState.Title>No projects yet</EmptyState.Title>
            <EmptyState.Description>Projects group your reports and files. Create one to get started.</EmptyState.Description>
        </EmptyState.Content>
        <EmptyState.Footer><Button iconLeading={Plus}>New project</Button></EmptyState.Footer>
    </EmptyState>
);

/** Loading: skeletons in the shape of the content, announced once as "Loading". */
export const PageLoadingState = () => (
    <SkeletonRegion label="Loading projects" className="flex w-full flex-col gap-4">
        <Skeleton className="h-8 w-56" />
        <div className="grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
                <Card.Root key={i} className="p-5"><Skeleton className="mb-4 h-4 w-24" /><SkeletonText lines={2} /></Card.Root>
            ))}
        </div>
    </SkeletonRegion>
);

/** Error: what went wrong in plain words, and a way to recover. */
export interface PageErrorStateProps {
    /** Called by "Try again"; reload the data here. */
    onRetry?: () => void;
}

export const PageErrorState = ({ onRetry }: PageErrorStateProps) => (
    <EmptyState size="md">
        <EmptyState.Header><EmptyState.FeaturedIcon icon={CloudOff} color="error" /></EmptyState.Header>
        <EmptyState.Content>
            <EmptyState.Title>We couldn't load your projects</EmptyState.Title>
            <EmptyState.Description>Check your connection and try again. If it keeps happening, contact support.</EmptyState.Description>
        </EmptyState.Content>
        <EmptyState.Footer>
            <Button variant="secondary">Contact support</Button>
            <Button iconLeading={RefreshCw} onClick={onRetry}>Try again</Button>
        </EmptyState.Footer>
    </EmptyState>
);

/** All three states side by side, for reference. */
export const PageStatesTemplate = () => (
    <div className="grid gap-6 bg-primary p-6 lg:grid-cols-3">
        {[{ t: "Empty", c: <PageEmptyState /> }, { t: "Loading", c: <PageLoadingState /> }, { t: "Error", c: <PageErrorState /> }].map(({ t, c }) => (
            <Card.Root key={t}>
                <Card.Header title={t} />
                <Card.Content className="flex min-h-80 items-center justify-center">{c}</Card.Content>
            </Card.Root>
        ))}
    </div>
);
