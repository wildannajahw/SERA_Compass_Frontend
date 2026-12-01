import { createFileRoute } from "@tanstack/react-router";
import { NotBuilt } from "@/features/not-built";

// A page with a place in the sidebar but no content yet.
export const Route = createFileRoute("/_app/issues/new")({ component: NotBuilt });
