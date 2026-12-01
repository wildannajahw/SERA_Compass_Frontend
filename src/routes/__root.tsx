import type { QueryClient } from "@tanstack/react-query";
import { Outlet, createRootRouteWithContext, useRouter } from "@tanstack/react-router";
import { RouterProvider as AriaRouterProvider } from "react-aria-components";
import { Toaster } from "@/components/ui";

// The root draws nothing of its own: the signed-in pages get their shell from `_app.tsx`, and `/login` stands alone.
const Root = () => {
    const router = useRouter();
    return (
        // Compass links and menus (React Aria) navigate through the app's router, with no full page load.
        <AriaRouterProvider navigate={(href) => router.history.push(href)}>
            <Outlet />
            <Toaster />
        </AriaRouterProvider>
    );
};

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({ component: Root });
