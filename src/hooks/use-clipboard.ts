import { useCallback, useState } from "react";

/** How long `copied` stays set after a copy, in milliseconds. */
const COPIED_RESET_MS = 2000;

type CopyResult = { success: boolean; error?: Error };

type UseClipboardReturnType = {
    /**
     * `false` until something is copied. After a copy it holds the `id` passed to `copy`, or `true`
     * when no id was given, and goes back to `false` two seconds later.
     */
    copied: string | boolean;
    /**
     * Copies text to the clipboard. It uses the async Clipboard API where available and falls
     * back to a hidden text field and `document.execCommand("copy")` elsewhere.
     *
     * @param text The text to copy.
     * @param id An optional label for this copy, so several copy buttons can share one hook and each know whether it was the one used.
     * @returns A promise with `success`, and `error` when the copy failed.
     */
    copy: (text: string, id?: string) => Promise<CopyResult>;
};

const toError = (reason: unknown, fallbackMessage: string) => (reason instanceof Error ? reason : new Error(fallbackMessage));

/** Copies through a temporary off-screen text field, for browsers or contexts without the Clipboard API. */
const copyWithTextField = (text: string): CopyResult => {
    const field = document.createElement("textarea");
    field.value = text;
    field.style.position = "absolute";
    field.style.left = "-99999px";
    document.body.appendChild(field);

    try {
        field.select();
        return document.execCommand("copy") ? { success: true } : { success: false, error: new Error("The browser refused to copy") };
    } finally {
        field.remove();
    }
};

/**
 * Copies text to the clipboard and tracks a short-lived "copied" state for feedback such as
 * swapping a copy icon for a check.
 */
export const useClipboard = (): UseClipboardReturnType => {
    const [copied, setCopied] = useState<string | boolean>(false);

    const copy = useCallback(async (text: string, id?: string): Promise<CopyResult> => {
        const flagCopied = () => {
            setCopied(id || true);
            setTimeout(() => setCopied(false), COPIED_RESET_MS);
        };

        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text);
                flagCopied();
                return { success: true };
            } catch {
                // Permission denied or the document lost focus: try the text field below.
            }
        }

        try {
            const result = copyWithTextField(text);
            flagCopied();
            return result;
        } catch (reason) {
            return { success: false, error: toError(reason, "Could not copy to the clipboard") };
        }
    }, []);

    return { copied, copy };
};
