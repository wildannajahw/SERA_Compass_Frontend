import type { ReactNode } from "react";
import { createContext, use, useEffect, useRef, useState } from "react";
import { cx } from "@/utils/cx";

/*
 * Sign in with Apple, drawn by Apple.
 *
 * Apple's own artwork cannot ship in this repo: the license on Apple Design Resources covers
 * mock-ups of software for Apple's operating systems and forbids embedding, extracting, modifying
 * or redistributing the mark (see social-logos.tsx). Sign in with Apple JS is the way around that
 * for the web, because Apple draws its own button from its own servers and we redistribute nothing.
 *
 * Apple still owns how the button looks: two colors, three labels, its own corner radius, and its
 * own sizes in px. Compass sizes in rem and shrinks the root font on laptops, so this measures the
 * box CSS gave it and hands Apple that many px, again whenever the box changes. Apple clamps what
 * it is given to 130-375px wide and 30-64px tall.
 *
 * Apple's script draws into an element with the id `appleid-signin` and no other, so a page can
 * hold one of these. A second one renders nothing rather than stealing the id from the first.
 */

const SDK = "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js";

/** What Apple will accept. Anything outside this it clamps. */
const LIMITS = { minWidth: 130, maxWidth: 375, minHeight: 30, maxHeight: 64 };

interface AppleIDAuth {
    init: (config: Record<string, unknown>) => void;
    renderButton: (targetId?: string) => void;
}

declare global {
    interface Window {
        AppleID?: { auth: AppleIDAuth };
    }
}

/** The only id Apple's script will draw into. */
const SLOT_ID = "appleid-signin";

/** Held by the one button on the page that owns `SLOT_ID`. */
let claimed = false;

/** Loads Apple's script once per page, however many buttons ask for it. */
let loading: Promise<AppleIDAuth | null> | undefined;

const loadSdk = () => {
    loading ??= new Promise<AppleIDAuth | null>((resolve) => {
        if (window.AppleID) return resolve(window.AppleID.auth);
        const script = document.createElement("script");
        script.src = SDK;
        script.async = true;
        script.onload = () => resolve(window.AppleID?.auth ?? null);
        // Offline, blocked, or behind a strict CSP: the button stays empty rather than throwing.
        script.onerror = () => resolve(null);
        document.head.appendChild(script);
    });
    return loading;
};

/** The first background up the tree that is not transparent, so Apple's two colors can follow it. */
const backdropIsDark = (el: HTMLElement) => {
    for (let node: HTMLElement | null = el; node; node = node.parentElement) {
        const rgb = getComputedStyle(node).backgroundColor.match(/[\d.]+/g);
        if (!rgb || rgb.length < 3) continue;
        if (rgb.length > 3 && Number(rgb[3]) === 0) continue;
        const [r, g, b] = rgb.map(Number);
        // Rec. 601 luma.
        return (r * 299 + g * 587 + b * 114) / 1000 < 128;
    }
    return false;
};

/** What a page needs to tell Apple before any of these buttons can sign anyone in. */
export interface AppleSignInConfig {
    /** The Services ID registered with Apple, which identifies your app. Apple rejects the sign-in without it. */
    clientId: string;
    /** Where Apple sends the person back. Must match a return URL registered against the Services ID, and must be https. */
    redirectURI: string;
    /** What to ask Apple for. `name` is only ever sent the first time someone signs in. */
    scope?: "email" | "name" | "name email";
    /** Passed through to Apple and handed back afterwards, for your own cross-site request check. */
    state?: string;
    /** A value Apple signs into the token, so your server can tell this sign-in from a replayed one. */
    nonce?: string;
}

const ConfigContext = createContext<AppleSignInConfig | null>(null);

/**
 * Hands Apple's details to every `AppleSignInButton` below it, and lets `SocialButton social="apple"`
 * draw Apple's real button instead of its stand-in. Put it once, around the app.
 */
export const AppleSignInProvider = ({ config, children }: { config: AppleSignInConfig; children: ReactNode }) => (
    <ConfigContext value={config}>{children}</ConfigContext>
);

/** Apple's details from the nearest `AppleSignInProvider`, or null where there is none. */
export const useAppleSignIn = () => use(ConfigContext);

export interface AppleSignInButtonProps extends Partial<AppleSignInConfig> {
    /** Apple's two button colors. `auto` follows the surface behind it: white on a light page, black on a dark one. */
    color?: "black" | "white" | "auto";
    /** Draws Apple's hairline border. Use it when the button sits on a surface its own color. */
    hasBorder?: boolean;
    /** Apple's wording. Say `continue` where the same button both signs in and signs up. */
    label?: "sign in" | "continue" | "sign up";
    /** The height, matching `SocialButton`'s sizes so the two line up in a stack. */
    size?: "md" | "lg";
    /** Signs in in a popup and hands you the token here, instead of leaving the page for `redirectURI`. */
    onSuccess?: (detail: unknown) => void;
    /** Apple refused or the person cancelled. */
    onError?: (detail: unknown) => void;
    /** Additional classes for the element Apple draws into. */
    className?: string;
}

/** The same heights `SocialButton` has, in rem, so both shrink together with the root font. */
const sizes = { md: "h-10", lg: "h-11" };

/**
 * The Sign in with Apple button, drawn by Apple's own script so that no Apple artwork ships here.
 *
 * `clientId` and `redirectURI` come from an `AppleSignInProvider` unless they are passed directly.
 * Without them Apple draws the button but refuses the sign-in. Nothing renders until Apple's script
 * loads, so the button is empty when the page is offline or a content policy blocks it.
 */
export const AppleSignInButton = ({
    color = "auto",
    hasBorder = true,
    label = "sign in",
    size = "lg",
    onSuccess,
    onError,
    className,
    ...own
}: AppleSignInButtonProps) => {
    const fromProvider = useAppleSignIn();
    const { clientId, redirectURI, scope = "name email", state, nonce } = { ...fromProvider, ...own };

    const slot = useRef<HTMLDivElement>(null);
    const mine = useRef(false);
    const [spare, setSpare] = useState(false);
    const [ready, setReady] = useState(false);

    // Apple reads the handlers off the element it draws into, so they stay current without a redraw.
    const handlers = useRef({ onSuccess, onError });
    handlers.current = { onSuccess, onError };

    useEffect(() => {
        // Only the first button on the page can have the id Apple draws into.
        if (!mine.current) {
            if (claimed) {
                setSpare(true);
                return;
            }
            claimed = true;
            mine.current = true;
        }

        let cancelled = false;
        let frame = 0;

        /** Measure what CSS gave us and redraw Apple's button at that many px. */
        const draw = (auth: AppleIDAuth) => {
            const el = slot.current;
            if (cancelled || !el) return;
            const box = el.getBoundingClientRect();
            if (!box.width || !box.height) return;
            const clamp = (n: number, min: number, max: number) => Math.round(Math.min(Math.max(n, min), max));
            el.dataset.width = String(clamp(box.width, LIMITS.minWidth, LIMITS.maxWidth));
            el.dataset.height = String(clamp(box.height, LIMITS.minHeight, LIMITS.maxHeight));
            // `auto` matches the surface rather than fighting it, so Apple sits in a stack of neutral buttons.
            el.dataset.color = color === "auto" ? (backdropIsDark(el) ? "black" : "white") : color;
            el.dataset.border = String(hasBorder);
            el.dataset.type = label;
            auth.init({ clientId, redirectURI, scope, state, nonce, usePopup: Boolean(onSuccess) });
            auth.renderButton();
            setReady(true);
        };

        loadSdk().then((auth) => {
            if (cancelled || !auth || !slot.current) return;
            draw(auth);
            // The root font shrinks on laptops and columns change width: Apple takes px, so redraw.
            const observer = new ResizeObserver(() => {
                cancelAnimationFrame(frame);
                frame = requestAnimationFrame(() => draw(auth));
            });
            observer.observe(slot.current);
            cleanup = () => observer.disconnect();
        });

        let cleanup = () => {};
        return () => {
            cancelled = true;
            cancelAnimationFrame(frame);
            cleanup();
        };
    }, [clientId, redirectURI, scope, state, nonce, color, hasBorder, label, onSuccess]);

    // Give the id back when this button goes away, so a later one can take it.
    useEffect(
        () => () => {
            if (mine.current) {
                claimed = false;
                mine.current = false;
            }
        },
        [],
    );

    useEffect(() => {
        const success = (e: Event) => handlers.current.onSuccess?.((e as CustomEvent).detail);
        const failure = (e: Event) => handlers.current.onError?.((e as CustomEvent).detail);
        document.addEventListener("AppleIDSignInOnSuccess", success);
        document.addEventListener("AppleIDSignInOnFailure", failure);
        return () => {
            document.removeEventListener("AppleIDSignInOnSuccess", success);
            document.removeEventListener("AppleIDSignInOnFailure", failure);
        };
    }, []);

    // A second Apple button on the page: Apple has no id left to draw into, so draw nothing.
    if (spare) return null;

    return <div ref={slot} id={SLOT_ID} data-apple-signin data-ready={ready || undefined} className={cx("w-full max-w-[375px]", sizes[size], className)} />;
};
