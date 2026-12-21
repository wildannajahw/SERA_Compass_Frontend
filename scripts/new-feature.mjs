#!/usr/bin/env node
/**
 * Creates a feature with the layers it needs, and no others.
 *
 *   node scripts/new-feature.mjs issues
 *   node scripts/new-feature.mjs issues --layers presentation,application,infrastructure,domain
 *
 * Default is presentation only, because most features start there. Add a layer when it is
 * earned: domain/ when a rule exists that the server does not own, application/ when more
 * than one surface reads the same data, infrastructure/ when something is fetched.
 *
 * The folders are created here rather than committed empty, because git does not track
 * empty directories and a template feature rots. See docs/architecture.md.
 */

import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LAYERS = ["domain", "application", "infrastructure", "presentation"];

const args = process.argv.slice(2);
const name = args.find((a) => !a.startsWith("-"));
const layersArg = args.includes("--layers") ? args[args.indexOf("--layers") + 1] : "presentation";

if (!name || !/^[a-z][a-z0-9-]*$/.test(name)) {
    console.error("Usage: node scripts/new-feature.mjs <feature-name> [--layers domain,application,infrastructure,presentation]");
    console.error("The name is kebab-case, plural where it holds a collection: issues, projects, component-docs.");
    process.exit(1);
}

const layers = layersArg.split(",").map((l) => l.trim()).filter(Boolean);
const unknown = layers.filter((l) => !LAYERS.includes(l));
if (unknown.length) {
    console.error(`Unknown layer: ${unknown.join(", ")}. Pick from ${LAYERS.join(", ")}.`);
    process.exit(1);
}

const featureDir = join(ROOT, "src/features", name);
if (existsSync(featureDir)) {
    console.error(`src/features/${name} already exists.`);
    process.exit(1);
}

/** issues -> issue, projects -> project, people -> people. */
const singular = name.endsWith("ies") ? `${name.slice(0, -3)}y` : name.endsWith("s") ? name.slice(0, -1) : name;
/** issue-status -> IssueStatus */
const pascal = (s) => s.split("-").map((p) => p[0].toUpperCase() + p.slice(1)).join("");
const Type = pascal(singular);
const camel = (s) => {
    const p = pascal(s);
    return p[0].toLowerCase() + p.slice(1);
};

const files = {
    domain: {
        [`domain/${singular}.ts`]: `/** One ${singular}, as the app understands it. Plain TypeScript: no React, no transport. */
export interface ${Type} {
    readonly id: string;
}
`,
    },
    application: {
        "application/keys.ts": `/**
 * The key space for ${name}. Route loaders and screens must land on the same cache
 * entry, so one module owns the keys and nothing builds one by hand.
 */
export const ${camel(name)}Keys = {
    all: ["${name}"] as const,
    lists: () => [...${camel(name)}Keys.all, "list"] as const,
    detail: (id: string) => [...${camel(name)}Keys.all, "detail", id] as const,
};
`,
        [`application/${singular}-gateway.ts`]: `import type { ${Type} } from "../domain/${singular}";

/** What this feature needs from the outside. Implemented in infrastructure/. */
export interface ${Type}Gateway {
    list(): Promise<${Type}[]>;
}
`,
        "application/queries.ts": `import { queryOptions } from "@tanstack/react-query";
import { ${camel(name)}Keys } from "./keys";
import type { ${Type}Gateway } from "./${singular}-gateway";

/** Query options built on the gateway. A presentation hook consumes these. */
export const ${camel(name)}Queries = (gateway: ${Type}Gateway) => ({
    list: () => queryOptions({ queryKey: ${camel(name)}Keys.lists(), queryFn: () => gateway.list() }),
});
`,
    },
    infrastructure: {
        [`infrastructure/${singular}-http-gateway.ts`]: `import { http } from "@/lib/http";
import type { ${Type} } from "../domain/${singular}";
import type { ${Type}Gateway } from "../application/${singular}-gateway";

/**
 * The HTTP adapter. It returns domain types, so no layer above it sees a DTO.
 * Where the wire shape already matches ${Type}, there is no mapper and no second type.
 */
export const ${camel(singular)}HttpGateway: ${Type}Gateway = {
    list: () => http.get<${Type}[]>("/${name}"),
};
`,
    },
    presentation: {
        [`presentation/use-${name}.ts`]: `/**
 * React concerns only: suspense, optimistic writes, onError. The key and the query
 * options come from application/; this hook never builds a key.
 */
export function use${pascal(name)}() {
    return { items: [] as const };
}
`,
    },
};

const publicApi = `/**
 * ${name}: the feature's public API.
 *
 * Routes and other features import \`@/features/${name}\` and nothing deeper.
 * Export the key space here too, so another feature can invalidate this one's data
 * without reaching into application/. See docs/architecture.md.
 */

export { use${pascal(name)} } from "./presentation/use-${name}";
${layers.includes("application") ? `export { ${camel(name)}Keys } from "./application/keys";\n` : ""}`;

const written = [];
for (const layer of layers) {
    for (const [path, contents] of Object.entries(files[layer])) {
        const full = join(featureDir, path);
        await mkdir(dirname(full), { recursive: true });
        await writeFile(full, contents, "utf8");
        written.push(`src/features/${name}/${path}`);
    }
}

await mkdir(featureDir, { recursive: true });
await writeFile(join(featureDir, "index.ts"), publicApi, "utf8");
written.push(`src/features/${name}/index.ts`);

console.log(`Created ${name} with ${layers.join(", ")}:\n`);
for (const path of written) console.log(`  ${path}`);
console.log(`
Next:
  - Export from index.ts only what routes and other features need.
  - A use case that only forwards to a gateway is deleted; call queryOptions directly.
  - An edge to another feature goes in the features option in eslint.config.js.
  - npm run lint && npm run typecheck`);
