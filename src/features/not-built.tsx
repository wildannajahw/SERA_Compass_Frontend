import { Layers2 } from "@/components/ui/icons";
import { Button, EmptyState } from "@/components/ui";

/** Shown on a page that has a place in the app but no content yet. An address with no page at all gets `NotFound` instead. */
export const NotBuilt = () => (
    <div className="flex flex-1 items-center justify-center overflow-x-clip py-16">
        <EmptyState size="md">
            <EmptyState.Header>
                <EmptyState.FeaturedIcon icon={Layers2} color="gray" />
            </EmptyState.Header>
            <EmptyState.Content>
                <EmptyState.Title>Nothing here yet</EmptyState.Title>
                <EmptyState.Description>This page hasn't been built yet.</EmptyState.Description>
            </EmptyState.Content>
            <EmptyState.Footer>
                <Button variant="secondary" href="/projects/CMP/board">
                    Go to the board
                </Button>
            </EmptyState.Footer>
        </EmptyState>
    </div>
);
