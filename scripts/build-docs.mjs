// Builds the component docs site into docs-dist/: a static folder you can open with any web server.
//   - reads every component's props (names, types, defaults, descriptions) from the TypeScript source
//   - bundles the docs app (docs/*.tsx) on top of the same browser bundles the visual tests use
//   - copies the fonts and the visual-test screenshots (used as thumbnails on the home page)
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import docgen from "react-docgen-typescript";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "docs-dist");
const buildDir = join(root, "tests/visual/.build");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

// 1. The shared bundles: React, icons, Compass and the compiled CSS.
execFileSync(process.execPath, [join(root, "scripts/build-preview.mjs")], { stdio: "inherit" });

// 2. Props from the TypeScript source.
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
const props = {};
for (const doc of parser.parse(files)) {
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
console.log(`read props for ${Object.keys(props).length} components`);

// 3. Guidelines (docs/content/<Name>.md) and example scripts (docs/previews/<Name>.html).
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
mkdirSync(join(root, "docs/.generated"), { recursive: true });
writeFileSync(join(root, "docs/.generated/data.json"), JSON.stringify({ version: pkg.version, props, content, examples }));

// 4. The docs app.
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "assets"), { recursive: true });
const globalsMap = { react: "React", "react-dom": "ReactDOM", "react-dom/client": "ReactDOM", "@/components/ui/icons": "CompassIcons", "@/components/ui": "Compass" };
const globals = {
  name: "globals",
  setup(b) {
    const re = new RegExp("^(" + Object.keys(globalsMap).map((k) => k.replace(/[/@]/g, "\\$&")).join("|") + ")$");
    b.onResolve({ filter: re }, (a) => ({ path: a.path, namespace: "g" }));
    b.onLoad({ filter: /.*/, namespace: "g" }, (a) => ({ contents: `module.exports = window.${globalsMap[a.path]};`, loader: "js" }));
  },
};
await build({
  entryPoints: [join(root, "docs/app.tsx")],
  outfile: join(out, "assets/docs.js"),
  bundle: true, minify: true, format: "iife", jsx: "automatic", absWorkingDir: root, tsconfig: join(root, "tsconfig.json"),
  define: { "process.env.NODE_ENV": '"production"' }, loader: { ".json": "json" }, plugins: [globals], logLevel: "warning",
});

// 5. CSS: the Compass stylesheet plus the classes the docs app uses.
writeFileSync(
  join(buildDir, "docs-input.css"),
  `@import "tailwindcss" source(none);
@plugin "tailwindcss-react-aria-components";
@plugin "tailwindcss-animate";
@import "../../../src/styles/compass-variables.css";
@import "../../../src/styles/compass-theme.css";
@source "../../../src";
@source "../../../docs/previews";
@source "../../../docs";
@layer base { body { @apply bg-primary text-primary font-body; } }
`,
);
execFileSync(process.execPath, [join(root, "node_modules/@tailwindcss/cli/dist/index.mjs"), "-i", join(buildDir, "docs-input.css"), "-o", join(out, "assets/docs.css"), "--minify"], { stdio: ["ignore", "ignore", "inherit"], cwd: root });
// The stylesheet now sits in assets/, one level below the fonts folder it points at.
writeFileSync(join(out, "assets/docs.css"), readFileSync(join(out, "assets/docs.css"), "utf8").replaceAll("../../../fonts/", "../fonts/"));

for (const f of ["react.js", "react-dom.js", "icons.js", "compass.js"]) cpSync(join(buildDir, f), join(out, "assets", f));
cpSync(join(root, "src/fonts"), join(out, "fonts"), { recursive: true });
const shots = join(root, "tests/visual/__screenshots__");
if (existsSync(shots)) cpSync(shots, join(out, "shots"), { recursive: true });

// A new address for each build, so a browser never shows the previous build's styles or components.
const stamp = Date.now().toString(36);
writeFileSync(
  join(out, "index.html"),
  `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Compass components</title>
<link rel="stylesheet" href="assets/docs.css?v=${stamp}">
</head>
<body>
<div id="root"></div>
<script src="assets/react.js"></script>
<script src="assets/react-dom.js"></script>
<script src="assets/icons.js?v=${stamp}"></script>
<script src="assets/compass.js?v=${stamp}"></script>
<script src="assets/docs.js?v=${stamp}"></script>
</body>
</html>
`,
);
console.log("docs ready in docs-dist/");
