import { createFileRoute } from "@tanstack/react-router";
import { ComponentPage, NotFound, findPage } from "@/features/component-docs/pages";

const Component = () => {
    const { name } = Route.useParams();
    const page = findPage(name);
    return page ? <ComponentPage key={page.id} page={page} /> : <NotFound what="component" />;
};

export const Route = createFileRoute("/_docs/components/$name")({ component: Component });
