import { createFileRoute } from "@tanstack/react-router";
import { Index } from "@/features/component-docs/pages";

const ComponentsIndex = () => {
    const { q } = Route.useSearch();
    return <Index query={q ?? ""} />;
};

export const Route = createFileRoute("/_docs/components/")({ component: ComponentsIndex });
