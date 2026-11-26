import type { QueryClient } from "@tanstack/react-query";
import { Outlet, createRootRouteWithContext, useRouter, useRouterState } from "@tanstack/react-router";
import { Columns3 } from "@/components/ui/icons";
import { RouterProvider as AriaRouterProvider } from "react-aria-components";
import { SidebarNavigationSimple, Toaster } from "@/components/ui";

const nav = [{ label: "Board", href: "/projects/CMP/board", icon: Columns3 }];

const Shell = () => {
    const router = useRouter();
    const pathname = useRouterState({ select: (state) => state.location.pathname });
    return (
        // Compass links and menus (React Aria) navigate through the app's router, with no full page load.
        <AriaRouterProvider navigate={(href) => router.history.push(href)}>
            <div className="flex min-h-dvh flex-col bg-primary lg:flex-row">
                <SidebarNavigationSimple isAccountCardVisible={false} activeUrl={nav.find((item) => pathname.startsWith(item.href))?.href} items={nav} />
                <main className="min-w-0 flex-1 bg-primary">
                    <div className="flex flex-col gap-6 px-4 py-8 md:px-8">
                        <Outlet />
                    </div>
                </main>
            </div>
            <Toaster />
        </AriaRouterProvider>
    );
};

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({ component: Shell });
