import { useEffect } from "react";
import type { RefObject } from "react";

type UseResizeObserverOptions<T> = {
    /** A ref to the element whose size is watched. Nothing happens while it is empty. */
    ref: RefObject<T | undefined | null> | undefined;
    /** Which box of the element to measure: content box, border box or device-pixel content box. */
    box?: ResizeObserverBoxOptions;
    /** Called each time the element's size changes, and once when watching starts. */
    onResize: () => void;
};

/**
 * Calls `onResize` whenever the referenced element changes size. In browsers without
 * `ResizeObserver` it listens for window resizes instead.
 */
export function useResizeObserver<T extends Element>({ ref, box, onResize }: UseResizeObserverOptions<T>) {
    useEffect(() => {
        const target = ref?.current;
        if (!target) return;

        if (typeof window.ResizeObserver === "undefined") {
            window.addEventListener("resize", onResize, false);
            return () => window.removeEventListener("resize", onResize, false);
        }

        const observer = new window.ResizeObserver((entries) => {
            if (entries.length > 0) onResize();
        });
        observer.observe(target, { box });

        return () => observer.unobserve(target);
    }, [ref, box, onResize]);
}
