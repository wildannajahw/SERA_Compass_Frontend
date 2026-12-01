import { createFileRoute } from "@tanstack/react-router";
import { NotBuilt } from "@/features/not-built";

// The home page: what the signed-in person is working on. Its content isn't designed yet, so it shows the empty state.
export const Route = createFileRoute("/_app/for-you")({ component: NotBuilt });
