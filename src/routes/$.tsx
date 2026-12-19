import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "@/features/not-found";

// Any address with no page: a 404.
export const Route = createFileRoute("/$")({ component: NotFound });
