// Geist and Geist Mono are under the SIL Open Font License 1.1, which asks that the licence
// travel with the font files wherever they are distributed. Vite emits the two .woff2 files
// into dist with hashed names but copies nothing else, so this puts src/fonts/OFL.txt beside
// them after `npm run build`.
import { copyFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const license = join(root, "src/fonts/OFL.txt");

if (!existsSync(dist)) throw new Error("dist is missing: run npm run build first");
if (!existsSync(license)) throw new Error("src/fonts/OFL.txt is missing");

/** Every directory under dist that holds a font file. */
function fontDirs(dir, found = new Set()) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) fontDirs(path, found);
        else if (/\.(woff2?|ttf|otf)$/i.test(entry.name)) found.add(dir);
    }
    return found;
}

const dirs = fontDirs(dist);
if (dirs.size === 0) {
    // No fonts in the build: nothing is being distributed, so there is nothing to license.
    console.log("font license: no font files in dist, nothing to copy");
} else {
    for (const dir of dirs) copyFileSync(license, join(dir, "OFL.txt"));
    const where = [...dirs].map((d) => `${d.slice(dist.length + 1) || "."}/OFL.txt`).join(", ");
    console.log(`font license copied: dist/${where}`);
}
