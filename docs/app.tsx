import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import * as React from "react";
import * as ReactDOM from "react-dom";
import * as Icons from "@/components/ui/icons";
import * as Compass from "@/components/ui";
import data from "./.generated/data.json";
import type { PropDoc } from "./playground";
import { FOUNDATIONS_GROUP, FoundationPage, foundations, matchesFoundation } from "./foundations";
import { Playgrounds } from "./playground";
import type { Page } from "./registry";
import { GROUPS, pages } from "./registry";
import { Badge, Button, CompassLogo, Input, cx } from "./ui";

interface Example {
    script: string;
    rootClass: string;
    group: string;
    width: number;
    isPage: boolean;
}
const generated = data as unknown as { version: string; props: Record<string, { description: string; props: PropDoc[] }>; content: Record<string, string>; examples: Record<string, Example> };

const store = {
    get: (key: string) => {
        try {
            return localStorage.getItem(key);
        } catch {
            return null;
        }
    },
    set: (key: string, value: string) => {
        try {
            localStorage.setItem(key, value);
        } catch {
            /* storage not available */
        }
    },
};

const propsFor = (doc: string): PropDoc[] => {
    const entry = generated.props[doc];
    if (!entry) return [];
    // Own props first, in source order; inherited React Aria props after.
    return [...entry.props.filter((p) => p.own), ...entry.props.filter((p) => !p.own)];
};

/* ---------- small markdown: paragraphs, bullets, `code`, **bold** ---------- */

const inline = (text: string) =>
    text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("`") ? (
            <code key={i} className="rounded bg-secondary px-1 py-0.5 font-mono text-[0.85em] text-secondary">
                {part.slice(1, -1)}
            </code>
        ) : part.startsWith("**") ? (
            <strong key={i} className="font-semibold text-secondary">
                {part.slice(2, -2)}
            </strong>
        ) : (
            part
        ),
    );

const guidance = (name: string) => {
    const md = generated.content[name];
    if (!md) return { summary: "", bullets: [] as string[] };
    const body = md.split(/^## /m)[0].split("\n").slice(1);
    const bullets = body.filter((l) => l.startsWith("- ")).map((l) => l.slice(2));
    const summary = body.filter((l) => l.trim() && !l.startsWith("- ")).join(" ");
    return { summary, bullets };
};

/* ---------- examples from the visual-test previews ---------- */

const Examples = ({ name }: { name: string }) => {
    const example = generated.examples[name];
    const [node] = useState<ReactNode>(() => {
        if (!example) return null;
        let rendered: ReactNode = null;
        const reactDom = { ...ReactDOM, createRoot: () => ({ render: (n: ReactNode) => (rendered = n) }) };
        try {
            new Function("React", "ReactDOM", "window", example.script)(React, reactDom, { Compass, CompassIcons: Icons });
        } catch (e) {
            return <p className="text-sm text-error-primary">This example couldn't be shown: {String(e)}</p>;
        }
        return rendered;
    });
    if (!example) return null;
    return <div className={cx(example.rootClass, "flex flex-col items-start gap-4")}>{node}</div>;
};

/* ---------- pages ---------- */

// A host page may provide the thumbnails inline (one file instead of two hundred); otherwise they load from shots/.
const thumbs = (window as unknown as { CompassDocsThumbs?: Record<string, string> }).CompassDocsThumbs;

const Thumb = ({ id, theme }: { id: string; theme: string }) => {
    const [failed, setFailed] = useState(false);
    // Small previews are shown at a readable size and cropped; full pages are fitted to the tile's width.
    const [width, setWidth] = useState<number | string>("100%");
    return (
        <div className="flex aspect-[16/9] overflow-hidden border-b border-secondary bg-primary">
            {failed ? <Icons.PanelLeft aria-hidden="true" className="m-auto size-6 text-fg-quaternary" /> : <img src={thumbs?.[`${id}-${theme}`] ?? `shots/${id}-${theme}.png`} alt="" loading="lazy" onError={() => setFailed(true)} onLoad={(e) => setWidth(thumbs || e.currentTarget.naturalWidth >= 1200 ? "100%" : Math.round(e.currentTarget.naturalWidth * 0.62))} style={{ width }} className="h-auto max-w-none self-start" />}
        </div>
    );
};

const Home = ({ theme, query }: { theme: string; query: string }) => {
    const q = query.trim().toLowerCase();
    const shown = pages.filter((p) => !q || p.title.toLowerCase().includes(q) || p.id.toLowerCase().includes(q));
    const shownFoundations = foundations.filter((f) => matchesFoundation(f, q));
    return (
        <div className="flex flex-col gap-12">
            <header className="flex max-w-readable flex-col gap-3">
                <p className="text-sm font-semibold text-brand-secondary">Compass {generated.version}</p>
                <h1 className="text-display-sm font-semibold text-primary">Foundations and components</h1>
                <p className="text-lg text-tertiary">
                    The Compass foundations (color, type, spacing and more) and every component, live. Open a component to change its props, copy the code and read how to use it. {foundations.length + pages.length} pages, in light and dark.
                </p>
            </header>
            {shown.length === 0 && shownFoundations.length === 0 && <p className="text-md text-tertiary">Nothing matches "{query}".</p>}
            {shownFoundations.length > 0 && (
                <section aria-labelledby="group-foundations" className="flex flex-col gap-4">
                    <h2 id="group-foundations" className="flex items-center gap-2 text-lg font-semibold text-primary">
                        {FOUNDATIONS_GROUP}
                        <Badge size="sm" color="gray" variant="modern">
                            {shownFoundations.length}
                        </Badge>
                    </h2>
                    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                        {shownFoundations.map((f) => (
                            <li key={f.id}>
                                <a
                                    href={`#${f.id}`}
                                    className="group flex h-full items-start gap-4 rounded-xl bg-primary p-4 shadow-xs ring-1 ring-secondary outline-focus-ring transition duration-fast hover:shadow-md hover:ring-primary focus-visible:outline-2 focus-visible:outline-offset-2"
                                >
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-primary">
                                        <f.icon aria-hidden="true" className="size-5 text-fg-brand-primary" />
                                    </span>
                                    <span className="flex flex-col gap-1">
                                        <span className="text-md font-semibold text-primary">{f.title}</span>
                                        <span className="text-sm text-tertiary">{f.summary}</span>
                                    </span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
            {GROUPS.map((group) => {
                const items = shown.filter((p) => p.group === group);
                if (!items.length) return null;
                return (
                    <section key={group} aria-labelledby={`group-${group}`} className="flex flex-col gap-4">
                        <h2 id={`group-${group}`} className="flex items-center gap-2 text-lg font-semibold text-primary">
                            {group}
                            <Badge size="sm" color="gray" variant="modern">
                                {items.length}
                            </Badge>
                        </h2>
                        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                            {items.map((p) => (
                                <li key={p.id}>
                                    <a
                                        href={`#${p.id}`}
                                        className="group flex h-full flex-col overflow-hidden rounded-xl bg-primary shadow-xs ring-1 ring-secondary outline-focus-ring transition duration-fast hover:shadow-md hover:ring-primary focus-visible:outline-2 focus-visible:outline-offset-2"
                                    >
                                        <Thumb id={p.id} theme={theme} />
                                        <span className="flex flex-col gap-1 p-4">
                                            <span className="text-md font-semibold text-primary">{p.title}</span>
                                            <span className="line-clamp-2 text-sm text-tertiary">{p.summary ?? guidance(p.id).summary}</span>
                                        </span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </section>
                );
            })}
        </div>
    );
};

const ComponentPage = ({ page }: { page: Page }) => {
    const { summary, bullets } = guidance(page.id);
    const index = pages.indexOf(page);
    const previous = pages[index - 1];
    const next = pages[index + 1];
    const example = generated.examples[page.id];
    return (
        <article className="flex flex-col gap-10">
            <header className="flex max-w-readable flex-col gap-3">
                <p className="text-sm font-semibold text-brand-secondary">{page.group}</p>
                <h1 className="text-display-sm font-semibold text-primary">{page.title}</h1>
                <p className="text-lg text-tertiary">{inline(page.summary ?? summary)}</p>
            </header>

            {page.plays.length > 0 && <Playgrounds key={page.id} plays={page.plays} propsFor={propsFor} />}

            {bullets.length > 0 && (
                <section aria-labelledby="usage" className="flex max-w-readable flex-col gap-4">
                    <h2 id="usage" className="text-lg font-semibold text-primary">
                        How to use it
                    </h2>
                    <ul className="flex flex-col gap-3">
                        {bullets.map((b, i) => (
                            <li key={i} className="flex gap-3 text-md text-tertiary">
                                <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand-solid" />
                                <span>{inline(b)}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {example && page.examples !== false && (
                <section aria-labelledby="examples" className="flex flex-col gap-4">
                    <h2 id="examples" className="text-lg font-semibold text-primary">
                        Examples
                    </h2>
                    <div className={cx("overflow-auto rounded-2xl bg-primary shadow-xs ring-1 ring-secondary", example.isPage ? "max-h-[48rem]" : "p-2")}>
                        <div style={example.isPage ? { minWidth: example.width } : undefined}>
                            <Examples key={page.id} name={page.id} />
                        </div>
                    </div>
                </section>
            )}

            <nav aria-label="More components" className="flex items-center justify-between gap-4 border-t border-secondary pt-6">
                {previous ? (
                    <Button href={`#${previous.id}`} variant="secondary" size="md" iconLeading={Icons.ArrowLeft}>
                        {previous.title}
                    </Button>
                ) : (
                    <span />
                )}
                {next && (
                    <Button href={`#${next.id}`} variant="secondary" size="md" iconTrailing={Icons.ArrowRight}>
                        {next.title}
                    </Button>
                )}
            </nav>
        </article>
    );
};

/* ---------- shell ---------- */

const useHash = () => {
    const [hash, setHash] = useState(() => location.hash.slice(1));
    useEffect(() => {
        const update = () => setHash(location.hash.slice(1));
        window.addEventListener("hashchange", update);
        return () => window.removeEventListener("hashchange", update);
    }, []);
    return hash;
};

const App = () => {
    const hash = useHash();
    const [theme, setTheme] = useState(() => (store.get("compass-docs-theme") === "dark" ? "dark" : "light"));
    const [query, setQuery] = useState("");
    const [menuOpen, setMenuOpen] = useState(false);
    const main = useRef<HTMLElement>(null);
    const page = pages.find((p) => p.id === hash);
    const foundation = foundations.find((f) => f.id === hash);
    const current = page ?? foundation;

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        store.set("compass-docs-theme", theme);
    }, [theme]);
    useEffect(() => {
        main.current?.scrollTo({ top: 0 });
        setMenuOpen(false);
        document.title = current ? `${current.title} · Compass` : "Compass design system";
    }, [current]);

    const q = query.trim().toLowerCase();
    const nav = useMemo(
        () =>
            [
                { group: FOUNDATIONS_GROUP, items: foundations.filter((f) => matchesFoundation(f, q)).map((f) => ({ id: f.id, title: f.title })) },
                ...GROUPS.map((g) => ({ group: g, items: pages.filter((p) => p.group === g && (!q || p.title.toLowerCase().includes(q) || p.id.toLowerCase().includes(q))).map((p) => ({ id: p.id, title: p.title })) })),
            ].filter((g) => g.items.length),
        [q],
    );

    return (
        <div className="flex h-dvh bg-primary text-primary">
            <aside className={cx("z-header w-72 shrink-0 flex-col border-r border-secondary bg-primary lg:flex", menuOpen ? "fixed inset-y-0 left-0 flex shadow-xl" : "hidden")}>
                <div className="flex flex-col gap-4 border-b border-secondary p-4">
                    <a href="#" aria-label="Compass design system, home" className="flex items-center gap-2 rounded-md outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2">
                        <CompassLogo className="h-7" />
                        <Badge size="sm" color="gray" variant="modern">
                            {generated.version}
                        </Badge>
                    </a>
                    <Input aria-label="Search foundations and components" placeholder="Search" icon={Icons.Search} size="sm" value={query} onChange={setQuery} />
                </div>
                <nav aria-label="Foundations and components" className="flex-1 overflow-y-auto px-3 py-3">
                    {nav.length === 0 && <p className="px-2 py-3 text-sm text-tertiary">Nothing matches.</p>}
                    {nav.map(({ group, items }) => (
                        <div key={group} className="mb-4">
                            <p className="px-2 pb-1 text-xs font-semibold text-quaternary">{group}</p>
                            <ul>
                                {items.map((p) => (
                                    <li key={p.id}>
                                        <a
                                            href={`#${p.id}`}
                                            aria-current={p.id === hash ? "page" : undefined}
                                            className={cx(
                                                "block rounded-md px-2 py-1.5 text-sm font-medium outline-focus-ring transition duration-fast focus-visible:outline-2",
                                                p.id === hash ? "bg-secondary font-semibold text-primary" : "text-tertiary hover:bg-primary_hover hover:text-secondary",
                                            )}
                                        >
                                            {p.title}
                                        </a>
                                    </li>
                                ))}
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
                        <a href="#" className="rounded font-medium outline-focus-ring hover:text-secondary focus-visible:outline-2">
                            {foundation ? FOUNDATIONS_GROUP : page ? "Components" : "Compass"}
                        </a>
                        {current && (
                            <>
                                <span aria-hidden="true" className="mx-2 text-quaternary">
                                    /
                                </span>
                                <span className="font-semibold text-primary">{current.title}</span>
                            </>
                        )}
                    </p>
                    <div className="ml-auto">
                        <Button variant="secondary" size="sm" iconLeading={theme === "dark" ? Icons.Sun : Icons.Moon} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                            {theme === "dark" ? "Light" : "Dark"}
                        </Button>
                    </div>
                </div>
                <main ref={main} className="flex-1 overflow-y-auto">
                    <div className="mx-auto w-full max-w-[88rem] px-4 py-10 md:px-8">{page ? <ComponentPage key={page.id} page={page} /> : foundation ? <FoundationPage key={foundation.id} foundation={foundation} theme={theme} /> : <Home theme={theme} query={query} />}</div>
                </main>
            </div>
        </div>
    );
};

const style = document.createElement("style");
style.textContent = ".docs-canvas{background-image:radial-gradient(var(--color-border-secondary) 1px,transparent 1px);background-size:16px 16px}";
document.head.appendChild(style);
createRoot(document.getElementById("root")!).render(<App />);
