import { Outlet, createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { DocsShell } from "@/features/component-docs/shell";

// The component pages. They sit outside `_app.tsx`: no session, no app sidebar, because they
// document the design system rather than the issue tracker.
const search = z.object({
    /** Narrows the list on the left and the index. In the URL, so a filtered list can be shared. */
    q: z.string().optional(),
});

const DocsLayout = () => {
    const { q } = Route.useSearch();
    const navigate = Route.useNavigate();
    return (
        <DocsShell query={q ?? ""} onQueryChange={(value) => navigate({ search: value ? { q: value } : {}, replace: true })}>
            <Outlet />
        </DocsShell>
    );
};

export const Route = createFileRoute("/_docs")({ validateSearch: search, component: DocsLayout });
