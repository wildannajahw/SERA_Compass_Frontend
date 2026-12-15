// Writes src/features/component-docs/.generated/data.json, which the component pages read:
//   - every component's props (names, types, defaults, descriptions), from the TypeScript source
//   - the guidance in docs/content/<Name>.md
//   - the examples in docs/previews/<Name>.html, the same files the visual tests render
// `npm run dev`, `npm run build` and `npm run typecheck` run this first.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import docgen from "react-docgen-typescript";
import ts from "typescript";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "src/features/component-docs/.generated");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

// 1. Props from the TypeScript source.
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith(".tsx") ? [join(dir, e.name)] : []));
const ui = join(root, "src/components/ui");
const files = ["base", "application", "foundations", "shared-assets", "compass", "templates"].flatMap((dir) => walk(join(ui, dir)));
// React Aria props worth showing; the rest of its several hundred inherited props (DOM attributes, low-level events) are left out.
const ARIA = new Set("isDisabled isRequired isInvalid isReadOnly autoFocus name value defaultValue onChange placeholder isOpen defaultOpen onOpenChange selectedKeys defaultSelectedKeys onSelectionChange selectionMode selectedKey defaultSelectedKey disallowEmptySelection minValue maxValue step isSelected defaultSelected isIndeterminate onPress href target type orientation disabledKeys placement offset delay closeDelay isDismissable isKeyboardDismissDisabled granularity maxLength items onAction sortDescriptor onSortChange formatOptions description errorMessage validate inputMode autoComplete rows".split(" "));
const parser = docgen.withCustomConfig(join(root, "tsconfig.json"), {
  shouldExtractLiteralValuesFromEnum: true,
  shouldRemoveUndefinedFromOptional: true,
  savePropValueAsString: true,
  propFilter: (prop) => {
    if (prop.name === "className" || prop.name === "ref" || prop.name === "key" || prop.name === "style") return false;
    const file = prop.declarations?.[0]?.fileName ?? prop.parent?.fileName ?? "";
    return !file.includes("node_modules") || (ARIA.has(prop.name) && !file.includes("@types/react"));
  },
});
// One TypeScript program for every file, built once: reading the sources is the slow part.
const tsconfig = ts.parseJsonConfigFileContent(ts.readConfigFile(join(root, "tsconfig.json"), ts.sys.readFile).config, ts.sys, root);
const program = ts.createProgram(files, tsconfig.options);

const props = {};
// One file per parse call, each with a fresh react-docgen-typescript parser over the shared
// program. Passing every file to one call makes it resolve each generic React Aria interface
// (ValueBase<T>, Validation<T>) once and reuse that first answer everywhere, so `value` on Input
// came back as a date and `validate` as a checkbox's.
for (const doc of files.flatMap((file) => parser.parseWithProgramProvider([file], () => program))) {
  const key = `${relative(ui, doc.filePath).split("\\").join("/")}#${doc.displayName}`;
  props[key] = {
    description: doc.description,
    props: Object.values(doc.props).map((p) => ({
      name: p.name,
      type: p.type.name === "enum" ? (p.type.raw ?? "enum") : p.type.name,
      options: p.type.name === "enum" && Array.isArray(p.type.value) ? p.type.value.map((v) => v.value) : undefined,
      required: p.required,
      default: p.defaultValue?.value ?? undefined,
      // JSDoc's "@deprecated Use x." reads as "Deprecated. Use x." in the props table.
      description: p.description.replace(/^@deprecated\s*/m, "Deprecated. "),
      own: !(p.declarations?.[0]?.fileName ?? "").includes("node_modules"),
    })),
  };
}

// 2. Guidelines (docs/content/<Name>.md) and example scripts (docs/previews/<Name>.html).
const content = {};
const contentDir = join(root, "docs/content");
if (existsSync(contentDir)) for (const f of readdirSync(contentDir)) if (f.endsWith(".md")) content[f.slice(0, -3)] = readFileSync(join(contentDir, f), "utf8");
const examples = {};
const previewDir = join(root, "docs/previews");
for (const f of readdirSync(previewDir)) {
  if (!f.endsWith(".html")) continue;
  const html = readFileSync(join(previewDir, f), "utf8");
  const first = html.split("\n", 1)[0];
  examples[f.slice(0, -5)] = {
    script: html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? "",
    rootClass: html.match(/<div id="root" class="([^"]*)"/)?.[1] ?? "",
    group: first.match(/group="([^"]+)"/)?.[1] ?? "Other",
    width: Number(first.match(/width=(\d+)/)?.[1] ?? 720),
    isPage: / page /.test(first),
  };
}

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "data.json"), JSON.stringify({ version: pkg.version, props, content, examples }));
console.log(`component docs data: ${Object.keys(props).length} components, ${Object.keys(examples).length} examples`);
