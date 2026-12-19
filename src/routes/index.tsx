import { createFileRoute, redirect } from "@tanstack/react-router";
import { INDEX_PATH } from "@/features/component-docs/paths";

// The component pages are the whole app: send the root address to their index.
export const Route = createFileRoute("/")({
    beforeLoad: () => {
        throw redirect({ to: INDEX_PATH });
    },
});
