import type { ComponentType, ReactNode } from "react";
import { Component, isValidElement, useMemo, useState } from "react";
import * as Icons from "@/components/ui/icons";
import { Button, Input, NativeSelect, Tabs, TextArea, Toggle } from "@/components/ui";
import { cx } from "@/utils/cx";

/* ---------- types ---------- */

export interface PropDoc {
    name: string;
    type: string;
    options?: string[];
    required: boolean;
    default?: string;
    description: string;
    own: boolean;
}

export interface Play {
    /** JSX name shown in the code, e.g. "Button" or "Card.Root". */
    name: string;
    component: ComponentType<any>;
    /** Where its props are read from: "<file under src>#<component name in that file>". */
    doc: string;
    /** Starting prop values. */
    args?: Record<string, unknown>;
    /** For components that need children or sub-components. Default: the component with the props spread on it. */
    render?: (args: Record<string, any>) => ReactNode;
    /** The JSX between the opening and closing tag in the code panel, when `render` adds children. */
    inner?: string;
    /** Classes for the box around the demo, e.g. a width. */
    wrap?: string;
    /** The choices a prop offers, in this order, in its control and in the props table. Use it to leave out deprecated values. */
    options?: Record<string, string[]>;
    /** Props the table shows as optional, for a component with overloads where only one of them requires the prop (Button's `href`). */
    optional?: string[];
    /** Props that get no control (set in code only). */
    hide?: string[];
    /** Tab label when a page has several playgrounds. Default: `name`. */
    label?: string;
}

/* ---------- controls ---------- */

const ICONS = ["Plus", "Check", "ArrowRight", "Download", "Search", "Mail", "Settings", "Trash", "Info", "Star", "User", "Folder"] as const;
const iconName = (value: unknown) => ICONS.find((n) => (Icons as Record<string, unknown>)[n] === value);
// Any icon the icon module exports, for the generated code (Lucide icons are forwardRef objects, not functions).
const exportedIconName = (value: unknown) => (value == null ? undefined : Object.keys(Icons).find((n) => (Icons as Record<string, unknown>)[n] === value));

// State props: setting them without their change handler would freeze the component, so the playground offers the `default…` twin instead.
const CONTROLLED = new Set(["value", "isSelected", "isOpen", "selectedKeys", "selectedKey", "expandedKeys", "inputValue", "searchValue", "selectedView", "dateRange", "hiddenColumns", "pinnedColumns", "columnWidths", "sortDescriptor", "selectedItems"]);
// Types a text box can really produce. It has to match the whole type: `string[]` and
// `{ name: string }` merely contain "string", and handing those a string crashes the component.
const TEXT_TYPE = /^(string|number|boolean|ReactNode|ReactElement|null|undefined)(\s*\|\s*(string|number|boolean|ReactNode|ReactElement|null|undefined))*$/;
// Collections, which get a JSON editor that starts empty when the playground has no value for them.
const LIST_TYPE = /\[\]$|^(Record|Array|Iterable|Set|Map)</;
const emptyList = (type: string) => (/\[\]$|^(Array|Iterable|Set)</.test(type) ? [] : {});

type Kind = "select" | "boolean" | "number" | "text" | "icon" | "json" | "event" | "none";

const isJson = (v: unknown): boolean => {
    if (v === null || ["string", "number", "boolean"].includes(typeof v)) return true;
    if (Array.isArray(v)) return v.every(isJson);
    if (typeof v === "object" && !isValidElement(v) && Object.getPrototypeOf(v) === Object.prototype) return Object.values(v as object).every(isJson);
    return false;
};

const literals = (p: PropDoc) => (p.options ?? []).filter((o) => /^".*"$/.test(o)).map((o) => o.slice(1, -1));

export const kindOf = (p: PropDoc, value: unknown, hidden: Set<string>): Kind => {
    // Deprecated props stay in the props table but get no control: the new name has one.
    if (hidden.has(p.name) || p.description.startsWith("Deprecated.")) return "none";
    if (/=>/.test(p.type)) return "event";
    if (/icon/i.test(p.name) && /FC<|ComponentType|ReactNode/.test(p.type)) return "icon";
    if (CONTROLLED.has(p.name)) return "none";
    if (p.type === "boolean" || (p.options && p.options.every((o) => o === "true" || o === "false"))) return "boolean";
    if (literals(p).length > 1) return "select";
    if (value !== undefined && typeof value === "object" && value !== null) return isJson(value) && JSON.stringify(value).length < 4000 ? "json" : "none";
    if (p.type === "number" || typeof value === "number") return "number";
    if (TEXT_TYPE.test(p.type) && (value === undefined || typeof value === "string")) return "text";
    if (value === undefined && LIST_TYPE.test(p.type)) return "json";
    return "none";
};

const JsonControl = ({ label, value, onChange }: { label: string; value: unknown; onChange: (v: unknown) => void }) => {
    const [text, setText] = useState(() => JSON.stringify(value, null, 2));
    const [error, setError] = useState(false);
    return (
        <TextArea
            aria-label={label}
            rows={Math.min(10, text.split("\n").length)}
            value={text}
            isInvalid={error}
            hint={error ? "This isn't valid JSON yet." : undefined}
            textAreaClassName="font-mono text-xs"
            onChange={(next: string) => {
                setText(next);
                try {
                    onChange(JSON.parse(next));
                    setError(false);
                } catch {
                    setError(true);
                }
            }}
        />
    );
};

const Control = ({ prop, kind, value, onChange, choices }: { prop: PropDoc; kind: Kind; value: unknown; onChange: (v: unknown) => void; choices?: string[] }) => {
    // With no value of its own the prop is at its documented default, which is what the component
    // renders: a switch showing `false` for a prop that defaults to true could only be turned on.
    if (kind === "boolean") return <Toggle aria-label={prop.name} size="sm" isSelected={value === undefined ? prop.default === "true" : value === true} onChange={(v: boolean) => onChange(v)} />;
    if (kind === "select")
        return (
            <NativeSelect
                aria-label={prop.name}
                size="sm"
                value={typeof value === "string" ? value : ""}
                onChange={(e) => onChange(e.target.value === "" ? undefined : e.target.value)}
                options={[...(prop.required ? [] : [{ label: prop.default ? `Default (${prop.default.replace(/"/g, "")})` : "Not set", value: "" }]), ...(choices ?? literals(prop)).map((o) => ({ label: o, value: o }))]}
            />
        );
    if (kind === "icon")
        return (
            <NativeSelect
                aria-label={prop.name}
                size="sm"
                value={iconName(value) ?? ""}
                onChange={(e) => onChange(e.target.value ? (Icons as Record<string, unknown>)[e.target.value] : undefined)}
                options={[{ label: "None", value: "" }, ...ICONS.map((n) => ({ label: n, value: n }))]}
            />
        );
    if (kind === "number")
        return <Input aria-label={prop.name} size="sm" type="number" value={value === undefined ? "" : String(value)} onChange={(v: string) => onChange(v === "" ? undefined : Number(v))} />;
    if (kind === "json") return <JsonControl label={prop.name} value={value === undefined ? emptyList(prop.type) : value} onChange={onChange} />;
    return <Input aria-label={prop.name} size="sm" value={typeof value === "string" ? value : ""} placeholder="Not set" onChange={(v: string) => onChange(v === "" ? undefined : v)} />;
};

/* ---------- code ---------- */

const attr = (name: string, value: unknown): string | null => {
    if (value === undefined) return null;
    if (value === true) return name;
    if (typeof value === "string") return `${name}=${JSON.stringify(value)}`;
    if (typeof value === "number" || typeof value === "boolean") return `${name}={${value}}`;
    const icon = exportedIconName(value);
    if (icon) return `${name}={${icon}}`;
    if (typeof value === "function") return `${name}={${name.replace(/[^a-zA-Z]/g, "")}}`;
    if (isJson(value)) {
        const json = JSON.stringify(value);
        return json.length <= 60 ? `${name}={${json.replace(/"([a-zA-Z_]\w*)":/g, "$1: ").replace(/,/g, ", ")}}` : `${name}={${name.replace(/[^a-zA-Z]/g, "")}}`;
    }
    return `${name}={…}`;
};

export const codeFor = (play: Play, args: Record<string, unknown>, docs: PropDoc[]) => {
    const defaults = Object.fromEntries(docs.map((d) => [d.name, d.default?.replace(/^"(.*)"$/, "$1")]));
    const children = typeof args.children === "string" ? args.children : undefined;
    const attrs = Object.entries(args)
        .filter(([k, v]) => !(k === "children" && children !== undefined) && String(v) !== defaults[k] && !(v === false && defaults[k] === undefined))
        .map(([k, v]) => attr(k, v))
        .filter((a): a is string => a !== null);
    const oneLine = `<${play.name}${attrs.length ? " " + attrs.join(" ") : ""}`;
    const open = oneLine.length > 88 ? `<${play.name}\n${attrs.map((a) => "  " + a).join("\n")}\n` : oneLine;
    const inner = play.inner ?? children;
    const closeBracket = oneLine.length > 88 ? "" : " ";
    const tag = inner === undefined ? `${open}${closeBracket}/>` : inner.includes("\n") ? `${open}>\n${inner.split("\n").map((l) => "  " + l).join("\n")}\n</${play.name}>` : `${open}>${inner}</${play.name}>`;
    const icons = [...new Set(Object.values(args).map(exportedIconName).filter(Boolean))];
    const imports = [`import { ${play.name.split(".")[0]} } from "@/components/ui";`, ...(icons.length ? [`import { ${icons.join(", ")} } from "@/components/ui/icons";`] : [])];
    return `${imports.join("\n")}\n\n${tag}`;
};

const TOKEN = /("(?:[^"\\]|\\.)*")|(<\/?[A-Za-z][\w.]*|\/?>)|(\b(?:import|from)\b)|([a-zA-Z-]+)(?==)/g;
export const Code = ({ code }: { code: string }) => {
    const [copied, setCopied] = useState(false);
    const parts: ReactNode[] = [];
    let last = 0;
    for (const m of code.matchAll(TOKEN)) {
        if (m.index > last) parts.push(code.slice(last, m.index));
        parts.push(
            <span key={m.index} className={m[1] ? "text-success-primary" : m[2] ? "text-brand-secondary" : m[3] ? "text-quaternary" : "text-secondary"}>
                {m[0]}
            </span>,
        );
        last = m.index + m[0].length;
    }
    parts.push(code.slice(last));
    return (
        <div className="relative rounded-xl bg-secondary ring-1 ring-secondary ring-inset">
            <div className="absolute top-2 right-2">
                <Button
                    size="sm"
                    variant="tertiary"
                    iconLeading={copied ? Icons.Check : Icons.Copy}
                    onClick={() => {
                        try {
                            navigator.clipboard.writeText(code).then(
                                () => {
                                    setCopied(true);
                                    setTimeout(() => setCopied(false), 1500);
                                },
                                () => {},
                            );
                        } catch {
                            /* clipboard not available */
                        }
                    }}
                >
                    {copied ? "Copied" : "Copy"}
                </Button>
            </div>
            <pre className="overflow-x-auto p-4 pr-24 font-mono text-[13px] leading-6 text-tertiary">
                <code>{parts}</code>
            </pre>
        </div>
    );
};

/* ---------- demo ---------- */

class Boundary extends Component<{ children: ReactNode }, { error: string | null }> {
    state = { error: null as string | null };
    static getDerivedStateFromError(error: unknown) {
        return { error: error instanceof Error ? error.message : String(error) };
    }
    render() {
        if (this.state.error)
            return (
                <p role="alert" data-docs-error className="max-w-md rounded-lg bg-error-primary px-3 py-2 text-sm text-error-primary ring-1 ring-error_subtle ring-inset">
                    This combination of props can't be shown: {this.state.error}
                </p>
            );
        return this.props.children;
    }
}

const Playground = ({ play, docs }: { play: Play; docs: PropDoc[] }) => {
    const [args, setArgs] = useState<Record<string, unknown>>(() => ({ ...play.args }));
    const [lastEvent, setLastEvent] = useState<string | null>(null);
    const [resets, setResets] = useState(0);
    const hidden = useMemo(() => new Set(play.hide ?? []), [play]);

    const all = docs.map((prop) => ({ prop, kind: kindOf(prop, args[prop.name], hidden) })).filter((c) => c.kind !== "none" && c.kind !== "event");
    // Quick controls first; the larger JSON editors (items, rows, columns) after them.
    const controls = [...all.filter((c) => c.kind !== "json"), ...all.filter((c) => c.kind === "json")];
    const events = docs.filter((p) => /^on[A-Z]/.test(p.name) && typeof play.args?.[p.name] === "function");

    // Function props from the starting values are wrapped so the canvas can show which one fired.
    const live = useMemo(() => {
        const next: Record<string, unknown> = { ...args };
        for (const [k, v] of Object.entries(next))
            if (typeof v === "function" && /^on[A-Z]/.test(k))
                next[k] = (...a: unknown[]) => {
                    setLastEvent(k);
                    return (v as (...x: unknown[]) => unknown)(...a);
                };
        return next;
    }, [args]);

    // Uncontrolled starting values only apply on first render, so changing one remounts the demo.
    const mountKey = resets + JSON.stringify(Object.entries(args).filter(([k, v]) => /^default[A-Z]|^initial[A-Z]/.test(k) && isJson(v)));
    const C = play.component;

    return (
        <div className="flex flex-col gap-4">
            <div className="grid overflow-hidden rounded-2xl bg-primary shadow-xs ring-1 ring-secondary xl:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="flex min-w-0 flex-col">
                    <div data-docs-canvas className="docs-canvas flex min-h-80 flex-1 items-center justify-center overflow-auto p-8">
                        <div className={cx("flex max-w-full justify-center", play.wrap)}>
                            <Boundary key={mountKey + JSON.stringify(Object.keys(args))}>{play.render ? play.render(live) : <C {...live} />}</Boundary>
                        </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t border-secondary px-4 py-2 text-xs text-tertiary">
                        <span aria-live="polite">{lastEvent ? <>Last event: <code className="font-mono text-secondary">{lastEvent}</code></> : events.length ? `Events: ${events.map((e) => e.name).join(", ")}` : "Use the controls to change the props."}</span>
                        <Button
                            size="sm"
                            variant="link" color="gray"
                            iconLeading={Icons.RefreshCcw}
                            onClick={() => {
                                setArgs({ ...play.args });
                                setLastEvent(null);
                                setResets((n) => n + 1);
                            }}
                        >
                            Reset
                        </Button>
                    </div>
                </div>
                <div className="max-h-[36rem] overflow-y-auto border-t border-secondary bg-secondary_alt xl:border-t-0 xl:border-l">
                    <p className="sticky top-0 z-1 border-b border-secondary bg-secondary_alt px-4 py-2.5 text-xs font-semibold text-quaternary">Props</p>
                    {controls.length === 0 ? (
                        <p className="p-4 text-sm text-tertiary">This component's props are set in code. See the table below.</p>
                    ) : (
                        <ul data-docs-controls className="divide-y divide-border-secondary">
                            {controls.map(({ prop, kind }) => (
                                <li key={prop.name + resets} className={cx("px-4 py-3", kind === "boolean" ? "flex items-center justify-between gap-3" : "flex flex-col gap-1.5")}>
                                    <span className="font-mono text-xs font-medium text-secondary">
                                        {prop.name}
                                        {prop.required && <span className="text-tertiary"> *</span>}
                                    </span>
                                    <Control prop={prop} kind={kind} value={args[prop.name]} choices={play.options?.[prop.name]} onChange={(v) => setArgs((a) => ({ ...a, [prop.name]: v }))} />
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
            <Code code={codeFor(play, args, docs)} />
        </div>
    );
};

/* ---------- props table ---------- */

const PropsTable = ({ docs }: { docs: PropDoc[] }) => (
    <div className="overflow-x-auto rounded-xl ring-1 ring-secondary">
        <table className="w-full border-separate border-spacing-0 text-sm">
            <thead>
                <tr>
                    {["Prop", "Type", "Default", "Description"].map((h) => (
                        <th key={h} scope="col" className="border-b border-secondary bg-secondary px-4 py-2.5 text-left text-xs font-semibold text-quaternary">
                            {h}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {docs.map((p) => (
                    <tr key={p.name} className="last:[&>*]:border-b-0">
                        <th scope="row" className="border-b border-secondary px-4 py-3 text-left align-top font-mono text-[13px] font-medium whitespace-nowrap text-primary">
                            {p.name}
                            {p.required && <span className="ml-1 font-sans text-xs font-normal text-tertiary">required</span>}
                        </th>
                        <td className="max-w-72 border-b border-secondary px-4 py-3 align-top font-mono text-xs leading-5 break-words text-brand-secondary">{p.options && p.options.length > 1 && !p.type.includes("|") ? p.options.join(" | ") : p.type}</td>
                        <td className="border-b border-secondary px-4 py-3 align-top font-mono text-xs whitespace-nowrap text-tertiary">{p.default ?? "–"}</td>
                        <td className="min-w-64 border-b border-secondary px-4 py-3 align-top text-tertiary">{p.description || "–"}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

/* ---------- one page's playgrounds ---------- */

export const Playgrounds = ({ plays, propsFor }: { plays: Play[]; propsFor: (doc: string) => PropDoc[] }) => {
    const [selected, setSelected] = useState(0);
    const play = plays[Math.min(selected, plays.length - 1)];
    // The page's registry entry can narrow what the generated docs say: the order and set of choices, and which props are optional.
    const docs = propsFor(play.doc).map((p) => {
        const choices = play.options?.[p.name];
        return { ...p, required: p.required && !play.optional?.includes(p.name), ...(choices ? { type: choices.map((c) => JSON.stringify(c)).join(" | "), options: choices.map((c) => JSON.stringify(c)) } : {}) };
    });
    return (
        <div className="flex flex-col gap-10">
            <section aria-labelledby="playground" className="flex flex-col gap-4">
                <h2 id="playground" className="text-lg font-semibold text-primary">
                    Playground
                </h2>
                {plays.length > 1 && (
                    <div data-docs-tabs>
                    <Tabs selectedKey={String(selected)} onSelectionChange={(k) => setSelected(Number(k))}>
                        <Tabs.List variant="button-border" size="sm" items={plays.map((p, i) => ({ id: String(i), label: p.label ?? p.name }))} className="flex-wrap">
                            {(t) => <Tabs.Item {...t} />}
                        </Tabs.List>
                    </Tabs>
                    </div>
                )}
                <Playground key={selected} play={play} docs={docs} />
            </section>
            <section aria-labelledby="props" className="flex flex-col gap-4">
                <h2 id="props" className="text-lg font-semibold text-primary">
                    Props <span className="font-mono text-sm font-medium text-tertiary">{`<${play.name}>`}</span>
                </h2>
                {docs.length ? <PropsTable docs={docs} /> : <p className="text-sm text-tertiary">This component takes no props.</p>}
            </section>
        </div>
    );
};
