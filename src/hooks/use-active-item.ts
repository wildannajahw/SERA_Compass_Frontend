import { useEffect, useState } from "react";

/** Only the top fifth of the viewport counts, so the active item is the one the reader has scrolled up to. */
const READING_ZONE = "0% 0% -80% 0%";

/**
 * Tracks which of the given elements was last scrolled into the top of the viewport.
 * Use it to highlight the current section in a table of contents.
 *
 * @param itemIds The `id` attributes of the elements to watch.
 * @returns The id of the active element, or an empty string before any has been reached.
 */
export function useActiveItem(itemIds: string[]) {
    const [activeId, setActiveId] = useState("");

    useEffect(() => {
        const watcher = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) setActiveId(entry.target.id);
                }
            },
            { rootMargin: READING_ZONE },
        );

        for (const id of itemIds ?? []) {
            const target = document.getElementById(id);
            if (target) watcher.observe(target);
        }

        return () => watcher.disconnect();
    }, [itemIds]);

    return activeId;
}
