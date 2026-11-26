import { extendTailwindMerge } from "tailwind-merge";

/** Compass font sizes that Tailwind does not ship; without these, tailwind-merge would read `text-display-md` as a text color. */
const displayTextSizes = ["xs", "sm", "md", "lg", "xl", "2xl"].map((step) => `display-${step}`);

/**
 * Joins class names and resolves Tailwind conflicts so that the class given last wins
 * (`cx("px-2", "px-4")` gives `"px-4"`). Falsy values are skipped.
 */
export const cx = extendTailwindMerge({
    extend: { theme: { text: displayTextSizes } },
});

type ClassValue = string | number;
type ClassMap = Record<string, ClassValue | Record<string, ClassValue | Record<string, ClassValue>>>;

/**
 * Returns the given class map unchanged. Wrapping a map in this call marks its strings as
 * class lists for editor tooling, which can then sort and autocomplete them.
 */
export function sortCx<T extends ClassMap>(classes: T): T {
    return classes;
}
