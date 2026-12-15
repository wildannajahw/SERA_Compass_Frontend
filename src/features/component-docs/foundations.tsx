import type { FC, ReactNode } from "react";
import { useEffect, useState } from "react";
import { Check, Copy, Layers, LayoutGrid, MoveHorizontal, Palette, Play, Square, Type, Zap } from "@/components/ui/icons";
import tokens from "@/styles/tokens.json";
import { Button } from "@/components/ui";
import { cx } from "@/utils/cx";
import { pathFor } from "./paths";

/* The foundations pages are drawn straight from src/styles/tokens.json, so they can't drift from the theme. */

type Themed = string | { light: string; dark: string };
interface Token {
    name: string;
    value: Themed;
    usage?: string;
}
interface TypeStyle {
    name: string;
    fontSize: string;
    lineHeight: string;
    fontWeight: number;
    letterSpacing?: string;
    usage?: string;
}

const data = tokens as unknown as {
    color: { tokens: Token[] };
    type: { fonts: { family: string; file: string; weight: string }[]; families: Record<string, string>; groups: { name: string; family: string; styles: TypeStyle[] }[] };
    spacing: { note?: string; tokens: Token[] };
    radius: { tokens: Token[] };
    shadow: { tokens: Token[] };
    duration: { note?: string; tokens: Token[] };
    easing: { tokens: Token[] };
    breakpoint: { tokens: Token[] };
    layout: { tokens: Token[] };
    zIndex: { tokens: Token[] };
};

export interface Foundation {
    id: string;
    title: string;
    summary: string;
    icon: FC<{ className?: string }>;
    /** Words the search also matches, besides the title. */
    keywords: string;
    render: (theme: string) => ReactNode;
}

/* ---------- helpers ---------- */

const valueFor = (t: Token, theme: string) => (typeof t.value === "string" ? t.value : theme === "dark" ? t.value.dark : t.value.light);
/** "{palette-gray-900}" → "palette-gray-900"; anything else is shown as it is. */
const pretty = (v: string) => v.replace(/^\{(.+)\}$/, "$1");
/** Splits "Primary text. Tailwind: text-primary." into the description and the class names. */
const split = (usage = "") => {
    const [about, tw] = usage.split(/\s*Tailwind:\s*/);
    return { about: about.trim(), tailwind: (tw ?? "").replace(/\.$/, "").trim() };
};
const px = (v: string) => Number.parseFloat(v);

const CopyName = ({ name, wrap }: { name: string; wrap?: boolean }) => {
    const [copied, setCopied] = useState(false);
    useEffect(() => {
        if (!copied) return;
        const t = setTimeout(() => setCopied(false), 1500);
        return () => clearTimeout(t);
    }, [copied]);
    return (
        <button
            type="button"
            aria-label={copied ? `Copied ${name}` : `Copy ${name}`}
            onClick={() => navigator.clipboard?.writeText(name).then(() => setCopied(true), () => {})}
            className="group/copy inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded text-left font-mono text-xs font-medium text-secondary outline-focus-ring hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2"
        >
            <span className={wrap ? "break-all" : "whitespace-nowrap"}>{name}</span>
            {copied ? <Check aria-hidden="true" className="size-3.5 shrink-0 text-fg-success-primary" /> : <Copy aria-hidden="true" className="size-3.5 shrink-0 text-fg-quaternary opacity-0 group-hover/copy:opacity-100 group-focus-visible/copy:opacity-100" />}
        </button>
    );
};

const Section = ({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) => (
    <section className="flex flex-col gap-4">
        <div className="flex max-w-readable flex-col gap-1">
            <h2 className="text-lg font-semibold text-primary">{title}</h2>
            {description && <p className="text-md text-tertiary">{description}</p>}
        </div>
        {children}
    </section>
);

const Table = ({ head, children }: { head: string[]; children: ReactNode }) => (
    <div className="overflow-x-auto rounded-xl bg-primary shadow-xs ring-1 ring-secondary">
        <table className="w-full min-w-[40rem] border-collapse text-left">
            <thead>
                <tr>
                    {head.map((h) => (
                        <th key={h} scope="col" className="border-b border-secondary bg-secondary px-4 py-2.5 text-xs font-semibold text-tertiary">
                            {h}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>{children}</tbody>
        </table>
    </div>
);
const Td = ({ children, className }: { children?: ReactNode; className?: string }) => <td className={cx("border-b border-secondary px-4 py-3 align-middle text-sm text-tertiary", className)}>{children}</td>;
const Mono = ({ children }: { children: ReactNode }) => <span className="font-mono text-xs text-tertiary">{children}</span>;

/* ---------- color ---------- */

const colorTokens = data.color.tokens;
const startsWith = (prefix: string) => colorTokens.filter((t) => t.name.startsWith(prefix));
const KNOWN = ["palette-", "brand-", "neutral-", "error-", "warning-", "success-", "accent-", "text-", "border-", "fg-", "bg-", "chart-"];
const otherColors = colorTokens.filter((t) => !KNOWN.some((p) => t.name.startsWith(p)));

type SwatchKind = "fill" | "text" | "border";
const Swatch = ({ name, kind }: { name: string; kind: SwatchKind }) => {
    const color = `var(--${name})`;
    if (kind === "text")
        return (
            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-md font-semibold ring-1 ring-secondary ring-inset" style={{ color }}>
                Aa
            </span>
        );
    if (kind === "border") return <span aria-hidden="true" className="block size-10 shrink-0 rounded-lg border-2 bg-primary" style={{ borderColor: color }} />;
    return <span aria-hidden="true" className="block size-10 shrink-0 rounded-lg ring-1 ring-secondary ring-inset" style={{ backgroundColor: color }} />;
};

const ColorTable = ({ list, kind, theme }: { list: Token[]; kind: SwatchKind; theme: string }) => (
    <Table head={["Token", "Use it for", "Tailwind", `Value (${theme})`]}>
        {list.map((t) => {
            const { about, tailwind } = split(t.usage);
            return (
                <tr key={t.name}>
                    <Td>
                        <span className="flex items-center gap-3">
                            <Swatch name={t.name} kind={kind} />
                            <CopyName name={t.name} />
                        </span>
                    </Td>
                    <Td>{about}</Td>
                    <Td>{tailwind && <Mono>{tailwind}</Mono>}</Td>
                    <Td>
                        <Mono>{pretty(valueFor(t, theme))}</Mono>
                    </Td>
                </tr>
            );
        })}
    </Table>
);

/** A scale shown as one strip, e.g. brand-50 … brand-900. */
const Ramp = ({ title, list, theme, note }: { title: string; list: Token[]; theme: string; note?: string }) => (
    <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold text-secondary">
            {title}
            {note && <span className="ml-2 font-normal text-tertiary">{note}</span>}
        </p>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-12">
            {list.map((t) => (
                <li key={t.name} className="flex min-w-0 flex-col gap-1.5">
                    <span aria-hidden="true" className="block h-14 rounded-lg ring-1 ring-secondary ring-inset" style={{ backgroundColor: `var(--${t.name})` }} />
                    <CopyName name={t.name} wrap />
                    <span className="font-mono text-xs break-all text-quaternary">{pretty(valueFor(t, theme))}</span>
                </li>
            ))}
        </ul>
    </div>
);

const TINTS = [
    ["brand", "Brand"],
    ["neutral", "Neutral"],
    ["accent", "Accent"],
    ["success", "Success"],
    ["warning", "Warning"],
    ["error", "Error"],
] as const;
// The brand tints also carry `_alt` steps for dark mode; keep the ramp to the numbered steps.
const tint = (prefix: string) => startsWith(`${prefix}-`).filter((t) => /^[a-z]+-\d+$/.test(t.name));

const Colors = ({ theme }: { theme: string }) => (
    <>
        <Section
            title="How color is organized"
            description={
                <>
                    Three layers. Use <strong className="font-semibold text-secondary">semantic tokens</strong> (text, background, foreground, border) in product code. Use{" "}
                    <strong className="font-semibold text-secondary">role tints</strong> for badges, alerts and other tinted surfaces. The{" "}
                    <strong className="font-semibold text-secondary">palette</strong> sits behind both and is not used directly: the <code className="rounded bg-secondary px-1 py-0.5 font-mono text-[0.85em] text-secondary">compass/no-raw-colors</code> lint rule
                    blocks it. Semantic tokens and tints change with the theme, so switch to dark with the button at the top to see the other values.
                </>
            }
        >
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
                {TINTS.map(([key, label]) => (
                    <li key={key} className="flex items-center gap-3 rounded-xl bg-primary p-3 shadow-xs ring-1 ring-secondary">
                        <span aria-hidden="true" className="block size-8 shrink-0 rounded-full" style={{ backgroundColor: `var(--${key === "neutral" ? "neutral-600" : `bg-${key}-solid`})` }} />
                        <span className="flex min-w-0 flex-col">
                            <span className="text-sm font-semibold text-primary">{label}</span>
                            <span className="truncate font-mono text-xs text-tertiary">{key === "neutral" ? "gray" : key}</span>
                        </span>
                    </li>
                ))}
            </ul>
            <p className="max-w-readable text-sm text-tertiary">
                These six meanings are the values components take in their <code className="rounded bg-secondary px-1 py-0.5 font-mono text-[0.85em] text-secondary">color</code> prop (Alert, Badge, Button). Status always comes with an icon and a word, never color alone.
            </p>
        </Section>

        <Section title="Text" description="Colors for words. Each one meets 4.5:1 on the backgrounds it is meant for.">
            <ColorTable list={startsWith("text-")} kind="text" theme={theme} />
        </Section>
        <Section title="Background" description="Surfaces, from the page itself to solid fills that carry white text.">
            <ColorTable list={startsWith("bg-")} kind="fill" theme={theme} />
        </Section>
        <Section title="Foreground" description="Icons and other small shapes that are not text.">
            <ColorTable list={startsWith("fg-")} kind="fill" theme={theme} />
        </Section>
        <Section title="Border" description="Outlines, dividers and rings.">
            <ColorTable list={startsWith("border-")} kind="border" theme={theme} />
        </Section>

        <Section title="Role tints" description="A scale for each meaning, for tinted surfaces such as badges and alerts. They flip in dark mode, so step 50 is always the quietest and 700 the strongest.">
            <div className="flex flex-col gap-6">
                {TINTS.map(([key, label]) => (
                    <Ramp key={key} title={label} list={tint(key)} theme={theme} note={`bg-${key}-50, text-${key}-700, ring-${key}-200`} />
                ))}
            </div>
        </Section>

        <Section title="Charts" description="Series colors, in the order to use them.">
            <Ramp title="Chart series" list={startsWith("chart-")} theme={theme} />
        </Section>

        <Section title="Palette" description="The raw scales behind everything above. For reference only: reach for a semantic token or a role tint instead.">
            <div className="flex flex-col gap-6">
                <Ramp title="Brand" list={startsWith("palette-brand-")} theme={theme} />
                <Ramp title="Gray" list={startsWith("palette-gray-")} theme={theme} />
                <Ramp title="Accent" list={startsWith("palette-accent-")} theme={theme} />
            </div>
        </Section>

        {otherColors.length > 0 && (
            <Section title="Component tokens" description="Colors that belong to a single component. Listed for completeness; you rarely need them.">
                <ColorTable list={otherColors} kind="fill" theme={theme} />
            </Section>
        )}
    </>
);

/* ---------- typography ---------- */

const SAMPLE = "Review and approve 12 pending invoices";

const Typography = () => (
    <>
        <Section title="Typefaces" description="Geist for everything people read, Geist Mono for code, IDs and numbers that need to line up. Both are variable fonts and ship with the package.">
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {Object.entries(data.type.families).map(([key, stack]) => (
                    <li key={key} className="flex flex-col gap-3 rounded-xl bg-primary p-5 shadow-xs ring-1 ring-secondary">
                        <span className="text-display-md font-semibold text-primary" style={{ fontFamily: stack }} aria-hidden="true">
                            Aa 123
                        </span>
                        <span className="flex flex-col gap-1">
                            <CopyName name={`font-${key}`} />
                            <span className="text-sm text-tertiary">{stack.split(",")[0].replace(/"/g, "")}</span>
                        </span>
                    </li>
                ))}
            </ul>
        </Section>

        {data.type.groups.map((group) => (
            <Section
                key={group.name}
                title={`${group.name} sizes`}
                description={group.name === "Display" ? "Page titles and large numbers. Semibold by default." : "Body copy, labels and everything inside components. Use text-md for body and text-sm inside dense UI such as tables."}
            >
                <Table head={["Style", "Sample", "Size / line height", "Weight"]}>
                    {group.styles.map((s) => (
                        <tr key={s.name}>
                            <Td className="whitespace-nowrap">
                                <CopyName name={s.name} />
                            </Td>
                            <Td className="max-w-[36rem]">
                                <span className="block truncate text-primary" style={{ fontFamily: data.type.families[group.family], fontSize: s.fontSize, lineHeight: s.lineHeight, fontWeight: s.fontWeight, letterSpacing: s.letterSpacing }}>
                                    {SAMPLE}
                                </span>
                            </Td>
                            <Td className="whitespace-nowrap">
                                <Mono>
                                    {s.fontSize} / {s.lineHeight}
                                </Mono>
                            </Td>
                            <Td>
                                <Mono>{s.fontWeight}</Mono>
                            </Td>
                        </tr>
                    ))}
                </Table>
            </Section>
        ))}

        <Section title="Weights" description="Four weights cover the system. Pair any size with any of them.">
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {(
                    [
                        ["font-normal", 400, "Body copy"],
                        ["font-medium", 500, "Labels, navigation"],
                        ["font-semibold", 600, "Headings, buttons"],
                        ["font-bold", 700, "Rare emphasis"],
                    ] as const
                ).map(([name, weight, use]) => (
                    <li key={name} className="flex flex-col gap-2 rounded-xl bg-primary p-5 shadow-xs ring-1 ring-secondary">
                        <span className="text-display-xs text-primary" style={{ fontWeight: weight }} aria-hidden="true">
                            Compass
                        </span>
                        <CopyName name={name} />
                        <span className="text-sm text-tertiary">
                            {weight} · {use}
                        </span>
                    </li>
                ))}
            </ul>
        </Section>
    </>
);

/* ---------- spacing, radius, elevation ---------- */

const Spacing = () => (
    <Section title="Scale" description={`${data.spacing.note ?? ""} One step is 4px, so p-4 is 16px. Stick to these steps for padding, gaps and margins.`.trim()}>
        <Table head={["Token", "Size", "Tailwind", "Value"]}>
            {data.spacing.tokens.map((t) => (
                <tr key={t.name}>
                    <Td className="whitespace-nowrap">
                        <CopyName name={t.name} />
                    </Td>
                    <Td className="w-1/2">
                        <span aria-hidden="true" className="block h-4 rounded-xs bg-brand-solid" style={{ width: valueFor(t, "light") }} />
                    </Td>
                    <Td>
                        <Mono>{split(t.usage).tailwind}</Mono>
                    </Td>
                    <Td>
                        <Mono>{valueFor(t, "light")}</Mono>
                    </Td>
                </tr>
            ))}
        </Table>
    </Section>
);

const Radius = () => (
    <Section title="Corner radius" description="Smaller pieces get smaller corners. Nested corners step down one size so the curves stay parallel.">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-7">
            {data.radius.tokens.map((t) => {
                const { about, tailwind } = split(t.usage);
                return (
                    <li key={t.name} className="flex flex-col gap-3 rounded-xl bg-primary p-5 shadow-xs ring-1 ring-secondary">
                        <span aria-hidden="true" className="block size-20 border-2 border-brand bg-brand-primary" style={{ borderRadius: valueFor(t, "light") }} />
                        <span className="flex flex-col gap-1">
                            <CopyName name={tailwind || t.name} />
                            <span className="font-mono text-xs text-quaternary">{valueFor(t, "light")}</span>
                            {about && <span className="text-sm text-tertiary">{about}</span>}
                        </span>
                    </li>
                );
            })}
        </ul>
    </Section>
);

const Elevation = ({ theme }: { theme: string }) => (
    <Section title="Shadows" description="Three levels. The higher something floats above the page, the larger its shadow. Dark mode uses stronger shadows because they are harder to see there.">
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {data.shadow.tokens.map((t) => {
                const { about, tailwind } = split(t.usage);
                return (
                    <li key={t.name} className="flex flex-col gap-5 rounded-xl bg-secondary p-6 ring-1 ring-secondary">
                        <span aria-hidden="true" className="block h-28 rounded-xl bg-primary" style={{ boxShadow: `var(--${t.name})` }} />
                        <span className="flex flex-col gap-1">
                            <CopyName name={t.name} />
                            <span className="text-sm text-tertiary">{about}</span>
                            <Mono>{tailwind}</Mono>
                            <span className="font-mono text-xs break-words text-quaternary">{valueFor(t, theme)}</span>
                        </span>
                    </li>
                );
            })}
        </ul>
    </Section>
);

/* ---------- motion ---------- */

const Motion = () => {
    // Flipping `moved` slides every dot across its track with its own duration or easing.
    const [moved, setMoved] = useState(false);
    const track = (duration: string, easing: string) => (
        <span aria-hidden="true" className="relative block h-6 w-full min-w-40 rounded-full bg-secondary">
            <span className="absolute top-1 block size-4 rounded-full bg-brand-solid motion-reduce:transition-none" style={{ left: moved ? "calc(100% - 1.25rem)" : "0.25rem", transitionProperty: "left", transitionDuration: duration, transitionTimingFunction: easing }} />
        </span>
    );
    return (
        <>
            <div>
                <Button variant="secondary" size="md" iconLeading={Play} onClick={() => setMoved((m) => !m)}>
                    Play motion
                </Button>
            </div>
            <Section title="Duration" description={`${data.duration.note ?? ""} Short for small changes, longer for larger surfaces.`.trim()}>
                <Table head={["Token", "Preview", "Use it for", "Value"]}>
                    {data.duration.tokens.map((t) => (
                        <tr key={t.name}>
                            <Td className="whitespace-nowrap">
                                <CopyName name={t.name} />
                            </Td>
                            <Td className="w-1/3">
                                {track(valueFor(t, "light"), "cubic-bezier(0.2, 0, 0, 1)")}
                            </Td>
                            <Td>{split(t.usage).about}</Td>
                            <Td>
                                <Mono>{valueFor(t, "light")}</Mono>
                            </Td>
                        </tr>
                    ))}
                </Table>
            </Section>
            <Section title="Easing" description="How the speed changes over the movement. The previews run slowly (600ms) so the curves are easy to tell apart.">
                <Table head={["Token", "Preview", "Use it for", "Value"]}>
                    {data.easing.tokens.map((t) => (
                        <tr key={t.name}>
                            <Td className="whitespace-nowrap">
                                <CopyName name={t.name} />
                            </Td>
                            <Td className="w-1/3">
                                {track("600ms", valueFor(t, "light"))}
                            </Td>
                            <Td>{split(t.usage).about}</Td>
                            <Td>
                                <Mono>{valueFor(t, "light")}</Mono>
                            </Td>
                        </tr>
                    ))}
                </Table>
            </Section>
        </>
    );
};

/* ---------- layout ---------- */

const Plain = ({ list, head }: { list: Token[]; head: string }) => (
    <Table head={["Token", head, "Tailwind", "Value"]}>
        {list.map((t) => {
            const { about, tailwind } = split(t.usage);
            return (
                <tr key={t.name}>
                    <Td className="whitespace-nowrap">
                        <CopyName name={t.name} />
                    </Td>
                    <Td>{about}</Td>
                    <Td>{tailwind && <Mono>{tailwind}</Mono>}</Td>
                    <Td>
                        <Mono>{valueFor(t, "light")}</Mono>
                    </Td>
                </tr>
            );
        })}
    </Table>
);

const Layout = () => {
    const widest = Math.max(...data.breakpoint.tokens.map((t) => px(valueFor(t, "light"))));
    return (
        <>
            <Section title="Breakpoints" description="Design for the smallest screen first, then add changes at these widths.">
                <Table head={["Token", "Width", "Screens", "Tailwind", "Value"]}>
                    {data.breakpoint.tokens.map((t) => {
                        const { about, tailwind } = split(t.usage);
                        return (
                            <tr key={t.name}>
                                <Td className="whitespace-nowrap">
                                    <CopyName name={t.name} />
                                </Td>
                                <Td className="w-1/3">
                                    <span aria-hidden="true" className="block h-3 rounded-full bg-brand-solid" style={{ width: `${(px(valueFor(t, "light")) / widest) * 100}%` }} />
                                </Td>
                                <Td>{about}</Td>
                                <Td>
                                    <Mono>{tailwind}</Mono>
                                </Td>
                                <Td>
                                    <Mono>{valueFor(t, "light")}</Mono>
                                </Td>
                            </tr>
                        );
                    })}
                </Table>
            </Section>
            <Section title="Page layout" description="Fixed measurements for the app shell and page content.">
                <Plain list={data.layout.tokens} head="Use it for" />
            </Section>
            <Section title="Layers" description="Stacking order, lowest first. Use these instead of raw z-index numbers so overlays never fight.">
                <Plain list={data.zIndex.tokens} head="Use it for" />
            </Section>
        </>
    );
};

/* ---------- registry ---------- */

export const FOUNDATIONS_GROUP = "Foundations";

export const foundations: Foundation[] = [
    { id: "foundations-colors", title: "Colors", icon: Palette, summary: "Semantic colors, role tints and the palette behind them, in light and dark.", keywords: "color colour palette semantic tint brand gray accent success warning error text background border dark", render: (theme) => <Colors theme={theme} /> },
    { id: "foundations-typography", title: "Typography", icon: Type, summary: "Typefaces, the size scale and weights.", keywords: "type font text size weight geist display heading", render: () => <Typography /> },
    { id: "foundations-spacing", title: "Spacing", icon: MoveHorizontal, summary: "The 4px scale for padding, gaps and margins.", keywords: "space padding gap margin scale", render: () => <Spacing /> },
    { id: "foundations-radius", title: "Radius", icon: Square, summary: "Corner radius, from checkboxes to modals.", keywords: "radius rounded corner border", render: () => <Radius /> },
    { id: "foundations-elevation", title: "Elevation", icon: Layers, summary: "Three shadow levels for things that sit above the page.", keywords: "shadow elevation depth", render: (theme) => <Elevation theme={theme} /> },
    { id: "foundations-motion", title: "Motion", icon: Zap, summary: "Durations and easing curves for transitions.", keywords: "motion animation duration easing transition", render: () => <Motion /> },
    { id: "foundations-layout", title: "Layout", icon: LayoutGrid, summary: "Breakpoints, page measurements and stacking order.", keywords: "layout breakpoint responsive container sidebar z-index layer", render: () => <Layout /> },
];

export const matchesFoundation = (f: Foundation, q: string) => !q || f.title.toLowerCase().includes(q) || f.keywords.includes(q);

export const FoundationPage = ({ foundation, theme }: { foundation: Foundation; theme: string }) => {
    const index = foundations.indexOf(foundation);
    const previous = foundations[index - 1];
    const next = foundations[index + 1];
    return (
        <article className="flex flex-col gap-12">
            <header className="flex max-w-readable flex-col gap-3">
                <p className="text-sm font-semibold text-brand-secondary">{FOUNDATIONS_GROUP}</p>
                <h1 className="text-display-sm font-semibold text-primary">{foundation.title}</h1>
                <p className="text-lg text-tertiary">{foundation.summary} Select a token name to copy it.</p>
            </header>
            {foundation.render(theme)}
            <nav aria-label="More foundations" className="flex items-center justify-between gap-4 border-t border-secondary pt-6">
                {previous ? (
                    <Button href={pathFor(previous.id)} variant="secondary" size="md">
                        {previous.title}
                    </Button>
                ) : (
                    <span />
                )}
                {next && (
                    <Button href={pathFor(next.id)} variant="secondary" size="md">
                        {next.title}
                    </Button>
                )}
            </nav>
        </article>
    );
};
