import { createFileRoute } from "@tanstack/react-router";
import { FoundationPage } from "@/features/component-docs/foundations";
import { NotFound, findFoundation } from "@/features/component-docs/pages";
import { useDocsTheme } from "@/features/component-docs/shell";

const Foundation = () => {
    const { name } = Route.useParams();
    const theme = useDocsTheme();
    const foundation = findFoundation(name);
    return foundation ? <FoundationPage key={foundation.id} foundation={foundation} theme={theme} /> : <NotFound what="foundation" />;
};

export const Route = createFileRoute("/_docs/foundations/$name")({ component: Foundation });
