// The frame around every component page: the list of foundations and components on the left, a
// search box, the breadcrumb and the light/dark switch. Dark mode is set on the document while
// these pages are open, so menus and dialogs that render outside the page follow it too, and is
// put back when you leave for the app.
import type { ReactNode } from "react";
import { createContext, use, useEffect, useMemo, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import * as Icons from "@/components/ui/icons";
import { Badge, Button, CompassLogo, Input } from "@/components/ui";
import { cx } from "@/utils/cx";
import { version } from "./data";
import { FOUNDATIONS_GROUP, foundations, matchesFoundation } from "./foundations";
import { GROUPS, pages } from "./registry";
import { INDEX_PATH, pathFor } from "./paths";

const THEME_KEY = "compass.docs-theme";

const ThemeContext = createContext("light");
/** "light" or "dark": what the switch in the header is set to. */
export const useDocsTheme = () => use(ThemeContext);

const read = () => {
    try {
        return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
    } catch {
        return "light";
    }
};

export const DocsShell = ({ query, onQueryChange, children }: { query: string; onQueryChange: (query: string) => void; children: ReactNode }) => {
    const pathname = useRouterState({ select: (state) => state.location.pathname });
    const [theme, setTheme] = useState(read);
    const [menuOpen, setMenuOpen] = useState(false);
    const main = useRef<HTMLElement>(null);

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        try {
            localStorage.setItem(THEME_KEY, theme);
        } catch {
            /* storage not available */
        }
        // The rest of the app is light: leaving these pages puts the document back.
        return () => document.documentElement.removeAttribute("data-theme");
    }, [theme]);

    useEffect(() => {
        main.current?.scrollTo({ top: 0 });
        setMenuOpen(false);
    }, [pathname]);

    const q = query.trim().toLowerCase();
    const nav = useMemo(
        () =>
            [
                { group: FOUNDATIONS_GROUP, items: foundations.filter((f) => matchesFoundation(f, q)) },
                ...GROUPS.map((group) => ({ group, items: pages.filter((p) => p.group === group && (!q || p.title.toLowerCase().includes(q) || p.id.toLowerCase().includes(q))) })),
            ].filter((group) => group.items.length),
        [q],
    );
    const current = [...foundations, ...pages].find((item) => pathFor(item.id) === pathname);
    const section = pathname.startsWith("/foundations") ? FOUNDATIONS_GROUP : pathname.startsWith("/components/") ? "Components" : "Compass";

    return (
        <div className="flex h-dvh bg-primary text-primary">
            <aside className={cx("z-header w-72 shrink-0 flex-col border-r border-secondary bg-primary lg:flex", menuOpen ? "fixed inset-y-0 left-0 flex shadow-xl" : "hidden")}>
                <div className="flex flex-col gap-4 border-b border-secondary p-4">
                    <Link to={INDEX_PATH} aria-label="Compass components, all pages" className="flex items-center gap-2 rounded-md outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2">
                        <CompassLogo className="h-7" />
                        <Badge size="sm" color="gray" variant="modern">
                            {version}
                        </Badge>
                    </Link>
                    <Input aria-label="Search foundations and components" placeholder="Search" icon={Icons.Search} size="sm" value={query} onChange={onQueryChange} />
                </div>
                <nav aria-label="Foundations and components" className="flex-1 overflow-y-auto px-3 py-3">
                    {nav.length === 0 && <p className="px-2 py-3 text-sm text-tertiary">Nothing matches.</p>}
                    {nav.map(({ group, items }) => (
                        <div key={group} className="mb-4">
                            <p className="px-2 pb-1 text-xs font-semibold text-quaternary">{group}</p>
                            <ul>
                                {items.map((item) => {
                                    const isCurrent = item.id === current?.id;
                                    return (
                                        <li key={item.id}>
                                            <Link
                                                to={pathFor(item.id)}
                                                aria-current={isCurrent ? "page" : undefined}
                                                className={cx(
                                                    "block rounded-md px-2 py-1.5 text-sm font-medium outline-focus-ring transition duration-fast focus-visible:outline-2",
                                                    isCurrent ? "bg-secondary font-semibold text-primary" : "text-tertiary hover:bg-primary_hover hover:text-secondary",
                                                )}
                                            >
                                                {item.title}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>
            </aside>
            {menuOpen && <button type="button" aria-label="Close menu" className="fixed inset-0 z-sticky bg-overlay/50 lg:hidden" onClick={() => setMenuOpen(false)} />}

            <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-center gap-3 border-b border-secondary px-4 py-3 md:px-8">
                    <div className="lg:hidden">
                        <Button aria-label="Open menu" variant="secondary" size="sm" iconLeading={Icons.Menu} onClick={() => setMenuOpen(true)} />
                    </div>
                    <p className="min-w-0 truncate text-sm text-tertiary">
                        <Link to={INDEX_PATH} className="rounded font-medium outline-focus-ring hover:text-secondary focus-visible:outline-2">
                            {section}
                        </Link>
                        {current && (
                            <>
                                <span aria-hidden="true" className="mx-2 text-quaternary">
                                    /
                                </span>
                                <span className="font-semibold text-primary">{current.title}</span>
                            </>
                        )}
                    </p>
                    <div className="ml-auto flex items-center gap-2">
                        <Button href="/" variant="tertiary" size="sm" iconLeading={Icons.ArrowLeft}>
                            Back to the app
                        </Button>
                        <Button variant="secondary" size="sm" iconLeading={theme === "dark" ? Icons.Sun : Icons.Moon} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                            {theme === "dark" ? "Light" : "Dark"}
                        </Button>
                    </div>
                </div>
                <main ref={main} className="flex-1 overflow-y-auto">
                    <div className="mx-auto w-full max-w-[88rem] px-4 py-10 md:px-8">
                        <ThemeContext value={theme}>{children}</ThemeContext>
                    </div>
                </main>
            </div>
        </div>
    );
};
