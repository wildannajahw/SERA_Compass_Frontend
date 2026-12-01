import { useSyncExternalStore } from "react";

/** The root font size as a share of the browser's 16px: 1 normally, less when the app shrinks itself on a laptop (see src/styles/index.css). */
const readScale = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;

const listen = (notify: () => void) => {
    window.addEventListener("resize", notify);
    return () => window.removeEventListener("resize", notify);
};

/**
 * How much the app is scaled right now, for sizes a component sets from code in pixels
 * (a row height, a column width, a chart height). Multiply them by it so they shrink with
 * the rem-based rest of the page; divide a measured screen size by it to get back the prop's
 * pixels. Updates when the window is resized. Without a browser it returns 1.
 */
export const useRemScale = () => useSyncExternalStore(listen, readScale, () => 1);
