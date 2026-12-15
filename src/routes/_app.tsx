import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Outlet, createFileRoute, redirect, useNavigate, useRouter, useRouterState } from "@tanstack/react-router";
import type { IconComponent } from "@/components/ui/icons";
import {
    Box,
    CircleQuestionMark,
    CircleUser,
    Columns3,
    House,
    Inbox,
    Layers,
    LayoutDashboard,
    List,
    ListFilter,
    Plus,
    Settings,
    Shapes,
    SquarePen,
} from "@/components/ui/icons";
import { AppLayout, Button, CommandPalette, toast, useCommandPaletteShortcut } from "@/components/ui";
import type { AppLayoutSection } from "@/components/ui";
import { projectsQuery, sessionQuery, useSignOut } from "@/api/queries";

const NEW_ISSUE_HREF = "/issues/new";
const COLLAPSED_KEY = "compass.sidebar-collapsed";

/** Every row of the sidebar. Rows whose page isn't built yet land on the placeholder page in `_app.$.tsx`. */
const navigation = (projects: { key: string; name: string }[]) => {
    const sections: AppLayoutSection[] = [
        {
            items: [
                { label: "Home", href: "/for-you", icon: House },
                { label: "Inbox", href: "/inbox", icon: Inbox },
                { label: "My issues", href: "/my-issues", icon: CircleUser },
            ],
        },
        {
            label: "Projects",
            items: projects.map((project) => ({
                label: project.name,
                icon: Box,
                items: [
                    {
                        label: "Board",
                        href: `/projects/${project.key}/board`,
                        icon: Columns3,
                    },
                    {
                        label: "Issues",
                        href: `/projects/${project.key}/issues`,
                        icon: List,
                    },
                    {
                        label: "Backlog",
                        href: `/projects/${project.key}/backlog`,
                        icon: Layers,
                    },
                ],
            })),
        },
        {
            label: "Workspace",
            items: [
                { label: "Filters", href: "/filters", icon: ListFilter },
                { label: "Dashboards", href: "/dashboards", icon: LayoutDashboard },
            ],
        },
    ];
    const footerItems = [
        // The components the app is built from, at /components. Public pages, outside this shell.
        { label: "Components", href: "/components", icon: Shapes },
        { label: "Settings", href: "/settings", icon: Settings },
        { label: "Help", href: "/help", icon: CircleQuestionMark },
    ];
    return { sections, footerItems };
};

type Page = {
    label: string;
    href: string;
    icon?: IconComponent;
    parent?: string;
};

/** Every page the sidebar leads to, with the name of the group a page sits in (its project). */
const pagesOf = (sections: AppLayoutSection[], footerItems: Page[]): Page[] => [
    ...sections.flatMap((section) =>
        section.items.flatMap((item): Page[] =>
            item.items
                ? item.items.map((child) => ({ ...child, parent: item.label }))
                : item.href
                  ? [{ label: item.label, href: item.href, icon: item.icon }]
                  : [],
        ),
    ),
    ...footerItems,
];

/** The page at `pathname`: the one whose address is the longest match, so an open issue still marks its board. */
const findCurrent = (pages: Page[], pathname: string) => {
    const matches = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
    return pages.filter((page) => matches(page.href)).sort((a, b) => b.href.length - a.href.length)[0];
};

const readCollapsed = () => {
    try {
        return localStorage.getItem(COLLAPSED_KEY) === "true";
    } catch {
        return false;
    }
};

// The signed-in part of the app: every page under it has the sidebar and top bar, and nobody reaches it without a session.
const Shell = () => {
    const pathname = useRouterState({
        select: (state) => state.location.pathname,
    });
    const router = useRouter();
    const navigate = useNavigate();
    const { data: user } = useSuspenseQuery(sessionQuery);
    const { data: projects } = useSuspenseQuery(projectsQuery);
    const signOut = useSignOut();
    const [isPaletteOpen, setPaletteOpen] = useState(false);
    useCommandPaletteShortcut(() => setPaletteOpen(true));

    const { sections, footerItems } = navigation(projects);
    const pages = pagesOf(sections, footerItems);
    const current = findCurrent(pages, pathname);
    const project = current?.parent ? projects.find((p) => p.name === current.parent) : undefined;
    const breadcrumbs = current
        ? project
            ? [{ label: project.name, href: `/projects/${project.key}/board` }, { label: current.label }]
            : [{ label: current.label }]
        : [];

    const onSignOut = () =>
        signOut.mutate(undefined, {
            onSuccess: () => navigate({ to: "/login" }),
            onError: () => toast.error("Couldn't sign out", { description: "Try again." }),
        });

    const go = (href: string) => router.history.push(href);

    // Just signed out: draw nothing for the moment before the move to /login.
    if (!user) return null;

    return (
        <AppLayout
            sections={sections}
            footerItems={footerItems}
            activeUrl={current?.href}
            headerAction={{
                label: "New issue",
                icon: SquarePen,
                href: NEW_ISSUE_HREF,
            }}
            onSearchPress={() => setPaletteOpen(true)}
            account={{
                id: user.id,
                name: user.name,
                email: user.email,
                avatar: "",
                status: "online",
            }}
            onSignOut={onSignOut}
            breadcrumbs={breadcrumbs}
            actions={
                <Button size="sm" iconLeading={Plus} href={NEW_ISSUE_HREF}>
                    New issue
                </Button>
            }
            defaultCollapsed={readCollapsed()}
            onCollapsedChange={(isCollapsed) => {
                try {
                    localStorage.setItem(COLLAPSED_KEY, String(isCollapsed));
                } catch {
                    // Private browsing can refuse storage; the sidebar still works, it just won't remember.
                }
            }}
        >
            <Outlet />
            <CommandPalette
                isOpen={isPaletteOpen}
                onOpenChange={setPaletteOpen}
                groups={[
                    {
                        title: "Go to",
                        items: pages.map((page) => ({
                            id: page.href,
                            label: page.parent ? `${page.parent}: ${page.label}` : page.label,
                            icon: page.icon,
                            onAction: () => go(page.href),
                        })),
                    },
                    {
                        title: "Create",
                        items: [
                            {
                                id: "new-issue",
                                label: "New issue",
                                icon: Plus,
                                onAction: () => go(NEW_ISSUE_HREF),
                            },
                        ],
                    },
                ]}
            />
        </AppLayout>
    );
};

export const Route = createFileRoute("/_app")({
    beforeLoad: async ({ context, location }) => {
        const user = await context.queryClient.ensureQueryData(sessionQuery);
        // Send people to sign in, and back to the page they asked for afterwards.
        if (!user) throw redirect({ to: "/login", search: { redirect: location.href } });
    },
    loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(projectsQuery),
    component: Shell,
});
