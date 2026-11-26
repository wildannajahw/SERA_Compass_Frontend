// The docs app is built with Compass itself. At runtime "@/components/ui" is the Compass browser bundle (window.Compass).
export * from "@/components/ui";

/** Joins class names, skipping empty ones. */
export const cx = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(" ");
