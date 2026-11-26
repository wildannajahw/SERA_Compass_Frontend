// Builds the browser bundles the visual tests load: React and React DOM as globals, the icon
// module (src/components/ui/icons, with lucide-react bundled in) as window.CompassIcons, Compass
// as window.Compass, and the compiled Tailwind CSS. Compass reads its icons from the
// CompassIcons global, so an icon is the same object in both bundles.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "tests/visual/.build");
mkdirSync(out, { recursive: true });

const globals = (map) => ({
  name: "globals",
  setup(b) {
    const re = new RegExp("^(" + Object.keys(map).map((k) => k.replace(/\//g, "\\/")).join("|") + ")$");
    b.onResolve({ filter: re }, (a) => ({ path: a.path, namespace: "g" }));
    b.onLoad({ filter: /.*/, namespace: "g" }, (a) => ({ contents: `module.exports = window.${map[a.path]};`, loader: "js" }));
  },
});
const common = { bundle: true, minify: true, format: "iife", absWorkingDir: root, define: { "process.env.NODE_ENV": '"production"' }, logLevel: "warning" };

await build({ ...common, stdin: { contents: "import * as R from 'react'; window.React = R;", resolveDir: root }, outfile: join(out, "react.js") });
await build({
  ...common,
  stdin: { contents: "import * as D from 'react-dom'; import { createRoot } from 'react-dom/client'; window.ReactDOM = Object.assign({}, D, { createRoot });", resolveDir: root },
  plugins: [globals({ react: "React" })],
  outfile: join(out, "react-dom.js"),
});
await build({
  ...common,
  entryPoints: [join(root, "src/components/ui/icons/index.ts")],
  globalName: "CompassIcons",
  jsx: "automatic",
  tsconfig: join(root, "tsconfig.json"),
  plugins: [globals({ react: "React" })],
  outfile: join(out, "icons.js"),
});
await build({
  ...common,
  entryPoints: [join(root, "src/components/ui/index.ts")],
  globalName: "Compass",
  jsx: "automatic",
  tsconfig: join(root, "tsconfig.json"),
  loader: { ".png": "dataurl" },
  plugins: [globals({ react: "React", "react-dom": "ReactDOM", "@/components/ui/icons": "CompassIcons" })],
  outfile: join(out, "compass.js"),
});

writeFileSync(
  join(out, "input.css"),
  `@import "tailwindcss" source(none);
@plugin "tailwindcss-react-aria-components";
@plugin "tailwindcss-animate";
@import "../../../src/styles/compass-variables.css";
@import "../../../src/styles/compass-theme.css";
@source "../../../src";
@source "../../../docs/previews";
@source "../../../scripts/gallery.html";
@layer base { body { @apply bg-primary text-primary font-body; } }
`,
);
execFileSync(join(root, "node_modules/.bin/tailwindcss"), ["-i", join(out, "input.css"), "-o", join(out, "compass.css"), "--minify"], {
  stdio: "inherit",
  cwd: root,
});
console.log("preview bundles ready in tests/visual/.build");
