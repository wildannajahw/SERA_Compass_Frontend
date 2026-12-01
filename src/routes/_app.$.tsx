import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "@/features/not-found";

// Any address under the shell that matches no page: a 404, inside the shell so the sidebar still works.
export const Route = createFileRoute("/_app/$")({ component: NotFound });
