// The three component pages: the index, one component and the "not found" page. The shell around
// them is in `shell.tsx`.
import { Link } from "@tanstack/react-router";
import * as Icons from "@/components/ui/icons";
import { Badge, Button } from "@/components/ui";
import { cx } from "@/utils/cx";
import { Examples, exampleFor, guidance, inline, propsFor, version } from "./data";
import { FOUNDATIONS_GROUP, foundations, matchesFoundation } from "./foundations";
import type { Foundation } from "./foundations";
import { Playgrounds } from "./playground";
import type { Page } from "./registry";
import { GROUPS, pages } from "./registry";
import { INDEX_PATH, pathFor } from "./paths";

const card = "group flex h-full rounded-xl bg-primary p-4 shadow-xs ring-1 ring-secondary outline-focus-ring transition duration-fast hover:shadow-md hover:ring-primary focus-visible:outline-2 focus-visible:outline-offset-2";

/** The index: every foundation and component, filtered by the shell's search box. */
export const Index = ({ query }: { query: string }) => {
    const q = query.trim().toLowerCase();
    const shown = pages.filter((p) => !q || p.title.toLowerCase().includes(q) || p.id.toLowerCase().includes(q));
    const shownFoundations = foundations.filter((f) => matchesFoundation(f, q));
    return (
        <div className="flex flex-col gap-12">
            <header className="flex max-w-readable flex-col gap-3">
                <p className="text-sm font-semibold text-brand-secondary">Compass {version}</p>
                <h1 className="text-display-sm font-semibold text-primary">Foundations and components</h1>
                <p className="text-lg text-tertiary">
                    The Compass foundations (color, type, spacing and more) and every component the app is built from, live. Open a component to change its props, copy the code and read how to use it.{" "}
                    {foundations.length + pages.length} pages, in light and dark.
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
                                <Link to={pathFor(f.id)} className={cx(card, "items-start gap-4")}>
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-primary">
                                        <f.icon aria-hidden="true" className="size-5 text-fg-brand-primary" />
                                    </span>
                                    <span className="flex flex-col gap-1">
                                        <span className="text-md font-semibold text-primary">{f.title}</span>
                                        <span className="text-sm text-tertiary">{f.summary}</span>
                                    </span>
                                </Link>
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
                                    <Link to={pathFor(p.id)} className={cx(card, "flex-col gap-1")}>
                                        <span className="text-md font-semibold text-primary">{p.title}</span>
                                        <span className="line-clamp-3 text-sm text-tertiary">{p.summary ?? guidance(p.id).summary}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                );
            })}
        </div>
    );
};

/** One component: its playground, how to use it, and the examples. */
export const ComponentPage = ({ page }: { page: Page }) => {
    const { summary, bullets } = guidance(page.id);
    const index = pages.indexOf(page);
    const previous = pages[index - 1];
    const next = pages[index + 1];
    const example = exampleFor(page.id);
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
                    <Button href={pathFor(previous.id)} variant="secondary" size="md" iconLeading={Icons.ArrowLeft}>
                        {previous.title}
                    </Button>
                ) : (
                    <span />
                )}
                {next && (
                    <Button href={pathFor(next.id)} variant="secondary" size="md" iconTrailing={Icons.ArrowRight}>
                        {next.title}
                    </Button>
                )}
            </nav>
        </article>
    );
};

/** An address under /components or /foundations that names no page. */
export const NotFound = ({ what }: { what: string }) => (
    <div className="flex max-w-readable flex-col items-start gap-4">
        <h1 className="text-display-sm font-semibold text-primary">Page not found</h1>
        <p className="text-lg text-tertiary">There is no {what} at this address. It may have been renamed, or the link may be wrong.</p>
        <Button href={INDEX_PATH} variant="secondary" size="md" iconLeading={Icons.ArrowLeft}>
            Go to all components
        </Button>
    </div>
);

export const findPage = (name: string): Page | undefined => pages.find((p) => pathFor(p.id) === `/components/${name.toLowerCase()}`);
export const findFoundation = (name: string): Foundation | undefined => foundations.find((f) => pathFor(f.id) === `/foundations/${name.toLowerCase()}`);
