import { Fragment, useEffect, useState } from "react";
import type { HTMLAttributes } from "react";
import { cx } from "@/utils/cx";

export interface KbdProps extends HTMLAttributes<HTMLElement> {
    /** `sm` (18px) inside menus and inputs, `md` (default, 20px), `lg` (24px) in help text and docs. */
    size?: "sm" | "md" | "lg";
}

const SIZE = { sm: "h-4.5 min-w-4.5 px-1 text-[0.6875rem]", md: "h-5 min-w-5 px-1 text-xs", lg: "h-6 min-w-6 px-1.5 text-sm" };

/** One keyboard key, e.g. <Kbd>Esc</Kbd>. For shortcuts with modifiers use KbdShortcut. */
export const Kbd = ({ size = "md", className, ...props }: KbdProps) => (
    <kbd
        {...props}
        className={cx("inline-flex items-center justify-center rounded font-body font-medium text-quaternary ring-1 ring-secondary ring-inset", SIZE[size], className)}
    />
);

const MAC: Record<string, string> = { mod: "⌘", meta: "⌘", ctrl: "⌃", alt: "⌥", option: "⌥", shift: "⇧", enter: "↵", backspace: "⌫" };
const OTHER: Record<string, string> = { mod: "Ctrl", meta: "Win", ctrl: "Ctrl", alt: "Alt", option: "Alt", shift: "Shift", enter: "Enter", backspace: "Backspace" };
const SPOKEN: Record<string, string> = { mod: "Command", meta: "Command", ctrl: "Control", alt: "Option", option: "Option", shift: "Shift" };

const isMacPlatform = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/i.test((navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? navigator.platform ?? navigator.userAgent);

export interface KbdShortcutProps {
    /** Keys in order, e.g. ["mod", "K"]. `mod` shows ⌘ on Apple devices and Ctrl elsewhere; also `ctrl`, `alt`, `shift`, `enter`. */
    keys: string[];
    /** Size of each key; see Kbd. Default `md`. */
    size?: KbdProps["size"];
    className?: string;
}

/** A shortcut with modifiers that shows the right symbols for the person's platform. */
export const KbdShortcut = ({ keys, size = "md", className }: KbdShortcutProps) => {
    const [mac, setMac] = useState(true);
    useEffect(() => setMac(isMacPlatform()), []);
    const map = mac ? MAC : OTHER;
    const label = keys.map((k) => (mac ? (SPOKEN[k.toLowerCase()] ?? k) : (OTHER[k.toLowerCase()] ?? k))).join(" + ");
    return (
        <span className={cx("inline-flex items-center gap-0.5", className)} aria-label={label} role="img">
            {keys.map((k, i) => (
                <Fragment key={i}>
                    <Kbd size={size} aria-hidden="true">
                        {map[k.toLowerCase()] ?? k}
                    </Kbd>
                    {!mac && i < keys.length - 1 && (
                        <span aria-hidden className="text-xs text-quaternary">
                            +
                        </span>
                    )}
                </Fragment>
            ))}
        </span>
    );
};
