import { Search } from "@/components/ui/icons";
import { Button, EmptyState } from "@/components/ui";

/** Shown for an address the app has no page for (a 404). */
export const NotFound = () => (
    <div className="flex flex-1 items-center justify-center overflow-x-clip py-16">
        <EmptyState size="md">
            <EmptyState.Header>
                <EmptyState.FeaturedIcon icon={Search} color="gray" />
            </EmptyState.Header>
            <EmptyState.Content>
                <EmptyState.Title>Page not found</EmptyState.Title>
                <EmptyState.Description>There's no page at this address. Check it for typos, or go back to the components.</EmptyState.Description>
            </EmptyState.Content>
            <EmptyState.Footer>
                <Button variant="secondary" href="/components">
                    Go to the components
                </Button>
            </EmptyState.Footer>
        </EmptyState>
    </div>
);
