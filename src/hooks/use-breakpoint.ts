import { useCallback, useSyncExternalStore } from "react";

/** Tailwind's default breakpoints, as minimum viewport widths in pixels. */
const minWidths = { sm: 640, md: 768, lg: 1024, xl: 1280, "2xl": 1536 } as const;

/**
 * Reports whether the viewport is at least as wide as a Tailwind breakpoint, and
 * re-renders when that changes.
 *
 * @param size The breakpoint to test, for example `"md"` for 768 pixels and wider.
 * @returns `true` while the viewport is at or above the breakpoint. Without a browser
 * (server rendering) it returns `true`, so the wide layout is the default.
 */
export const useBreakpoint = (size: keyof typeof minWidths) => {
    const mediaQuery = `(min-width: ${minWidths[size]}px)`;

    const listen = useCallback(
        (notify: () => void) => {
            const list = window.matchMedia(mediaQuery);
            list.addEventListener("change", notify);
            return () => list.removeEventListener("change", notify);
        },
        [mediaQuery],
    );

    const readNow = () => window.matchMedia(mediaQuery).matches;
    const readWithoutBrowser = () => true;

    return useSyncExternalStore(listen, readNow, readWithoutBrowser);
};
