import { createFileRoute, redirect } from "@tanstack/react-router";

// There is one project for now, so the home page goes straight to its board.
export const Route = createFileRoute("/")({
    beforeLoad: () => {
        throw redirect({ to: "/projects/$projectKey/board", params: { projectKey: "CMP" } });
    },
});
