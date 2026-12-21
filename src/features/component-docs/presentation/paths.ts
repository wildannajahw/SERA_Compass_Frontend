// The addresses of the component pages. They are public pages of the app, outside the signed-in
// shell: "/components" lists everything, "/components/<name>" is a component and
// "/foundations/<name>" a foundation.

const FOUNDATION = "foundations-";

/** "RichTextEditor" → "rich-text-editor". */
export const slug = (id: string) =>
    id
        .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
        .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
        .toLowerCase();

/** The page's address, from the id in the registry or in `foundations`. */
export const pathFor = (id: string) => (id.startsWith(FOUNDATION) ? `/foundations/${slug(id.slice(FOUNDATION.length))}` : `/components/${slug(id)}`);

/** The index, which lists the foundations and every component. */
export const INDEX_PATH = "/components";
