import { createFileRoute, redirect } from "@tanstack/react-router";
import { INDEX_PATH } from "@/features/component-docs/paths";

// The foundations are listed on the index with the components.
export const Route = createFileRoute("/_docs/foundations/")({ beforeLoad: () => { throw redirect({ to: INDEX_PATH }); } });
