import { createFileRoute, redirect } from "@tanstack/react-router";

// Home is the For you page.
export const Route = createFileRoute("/_app/")({
    beforeLoad: () => {
        throw redirect({ to: "/for-you" });
    },
});
