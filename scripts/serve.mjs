// Tiny static server for the docs and the visual tests (no dependencies).
//   /, /assets/…                → the docs site, from docs-dist/ (run npm run build:docs first)
//   /preview/<Name>?theme=dark  → docs/previews/<Name>.html with the bundles injected
//   /.build/…, /fonts/…         → static files (fonts are in src/fonts)
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT ?? 4173);
const types = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".woff2": "font/woff2", ".png": "image/png" };
const HEAD = `<link rel="stylesheet" href="/.build/compass.css">
<script src="/.build/react.js"></script><script src="/.build/react-dom.js"></script>
<script src="/.build/icons.js"></script><script src="/.build/compass.js"></script>`;

createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const send = (code, body, type = "text/plain") => { res.writeHead(code, { "content-type": type, "cache-control": "no-store" }); res.end(body); }; // no-store: a rebuild must show up on a plain reload

  if (url.pathname === "/favicon.ico") { res.writeHead(204); return res.end(); }

  const preview = url.pathname.match(/^\/preview\/([\w-]+)$/);
  if (preview) {
    const file = join(root, "docs/previews", `${preview[1]}.html`);
    if (!existsSync(file)) return send(404, "no such preview");
    const theme = url.searchParams.get("theme") === "dark" ? "dark" : "light";
    let html = readFileSync(file, "utf8").replace(/^<!--.*?-->\s*/, "");
    html = html.replace("<head>", `<head>${HEAD}`).replace("<html", `<html data-theme="${theme}"`);
    return send(200, html, "text/html");
  }

  const base = url.pathname.startsWith("/.build/") ? join(root, "tests/visual") : url.pathname.startsWith("/fonts/") ? join(root, "src") : null;
  if (base) {
    const file = normalize(join(base, url.pathname));
    if (!file.startsWith(base) || !existsSync(file)) return send(404, "not found");
    return send(200, readFileSync(file), types[extname(file)] ?? "application/octet-stream");
  }
  // Everything else is the docs site (npm run docs): static files from docs-dist/. Pages inside it are #hashes.
  const dist = join(root, "docs-dist");
  const file = normalize(join(dist, url.pathname === "/" ? "index.html" : url.pathname));
  if (file.startsWith(dist) && existsSync(file) && statSync(file).isFile()) return send(200, readFileSync(file), types[extname(file)] ?? "application/octet-stream");
  send(404, url.pathname === "/" ? "not found (run npm run build:docs first)" : "not found");
}).listen(port, () => console.log(`Compass docs: http://localhost:${port}`));
