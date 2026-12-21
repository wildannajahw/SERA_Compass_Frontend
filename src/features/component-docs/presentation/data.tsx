// What the component pages read: the props of every component (taken from the TypeScript source),
// the guidance in docs/content/ and the examples in docs/previews/. `npm run docs:data` writes the
// file, and dev, build and typecheck run it first.
import type { ReactNode } from "react";
import { useState } from "react";
import * as React from "react";
import * as ReactDOM from "react-dom";
import * as Icons from "@/components/ui/icons";
import * as Compass from "@/components/ui";
import { cx } from "@/utils/cx";
import generated from "../.generated/data.json";
import type { PropDoc } from "./playground";

interface Example {
    script: string;
    rootClass: string;
    group: string;
    width: number;
    isPage: boolean;
}
interface Data {
    version: string;
    props: Record<string, { description: string; props: PropDoc[] }>;
    content: Record<string, string>;
    examples: Record<string, Example>;
}

const data = generated as unknown as Data;

export const version = data.version;
export const exampleFor = (name: string) => data.examples[name];

/** Every prop of one component: its own first, in source order, then the inherited React Aria ones. */
export const propsFor = (doc: string): PropDoc[] => {
    const entry = data.props[doc];
    if (!entry) return [];
    return [...entry.props.filter((p) => p.own), ...entry.props.filter((p) => !p.own)];
};

/** The first paragraph and the bullets of docs/content/<name>.md. */
export const guidance = (name: string) => {
    const md = data.content[name];
    if (!md) return { summary: "", bullets: [] as string[] };
    const body = md.split(/^## /m)[0].split("\n").slice(1);
    const bullets = body.filter((l) => l.startsWith("- ")).map((l) => l.slice(2));
    const summary = body.filter((l) => l.trim() && !l.startsWith("- ")).join(" ");
    return { summary, bullets };
};

/** The small part of markdown the guidance uses: `code` and **bold**. */
export const inline = (text: string) =>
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

/**
 * One component's examples: the same file the visual tests render, run here with the components
 * passed in instead of read from the window.
 */
export const Examples = ({ name }: { name: string }) => {
    const example = data.examples[name];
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
