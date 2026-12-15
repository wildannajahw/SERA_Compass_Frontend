// The app is one page that routes in the browser, so a host asked for /components/button has no
// such file. This writes the two fallbacks a static host reads, after `npm run build`:
//   404.html   — GitHub Pages, S3 and others serve it for an unknown path
//   _redirects — Netlify and Cloudflare Pages rewrite every path to the app, with a 200
// On nginx or Apache, point unknown paths at index.html instead (`try_files $uri /index.html;`).
import { copyFileSync, existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dist = join(dirname(fileURLToPath(import.meta.url)), "../dist");
const index = join(dist, "index.html");
if (!existsSync(index)) throw new Error("dist/index.html is missing: run npm run build first");
copyFileSync(index, join(dist, "404.html"));
writeFileSync(join(dist, "_redirects"), "/*  /index.html  200\n");
console.log("static host fallbacks written: dist/404.html, dist/_redirects");
