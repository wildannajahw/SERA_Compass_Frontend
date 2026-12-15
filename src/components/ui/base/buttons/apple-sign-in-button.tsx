import { useEffect, useRef, useState } from "react";
import { cx } from "@/utils/cx";

/*
 * Sign in with Apple, drawn by Apple.
 *
 * Apple's own artwork cannot ship in this repo: the license on Apple Design Resources covers
 * mock-ups of software for Apple's operating systems and forbids embedding, extracting, modifying
 * or redistributing the mark (see social-logos.tsx). Sign in with Apple JS is the way around that
 * for the web, because Apple draws its own button from its own servers and we redistribute nothing.
 *
 * That means Apple, not Compass, owns how this button looks. It takes Apple's own sizes in px, not
 * the app's rem scale, and it offers Apple's two colors rather than the SocialButton variants. Use
 * `SocialButton` for every other provider and this for Apple.
 *
 * Apple's script draws into an element with the id `appleid-signin` and no other, so a page can
 * hold one of these. A second one renders nothing rather than stealing the id from the first.
 */

const SDK = "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js";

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

export interface AppleSignInButtonProps {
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
    /** Apple's two button colors. `black` on light surfaces, `white` on dark ones. */
    color?: "black" | "white";
    /** Draws Apple's hairline border. Use it when the button sits on a surface its own color. */
    hasBorder?: boolean;
    /** Apple's wording. Say `continue` where the same button both signs in and signs up. */
    label?: "sign in" | "continue" | "sign up";
    /** Signs in in a popup and hands you the token here, instead of leaving the page for `redirectURI`. */
    onSuccess?: (detail: unknown) => void;
    /** Apple refused or the person cancelled. */
    onError?: (detail: unknown) => void;
    /** Additional classes for the element Apple draws into. */
    className?: string;
}

/**
 * The Sign in with Apple button, drawn by Apple's own script so that no Apple artwork ships here.
 *
 * It needs a Services ID and a registered return URL from your Apple developer account; without
 * them Apple draws the button but refuses the sign-in. Nothing renders until Apple's script loads,
 * so the button is empty when the page is offline or a content policy blocks it.
 */
export const AppleSignInButton = ({
    clientId,
    redirectURI,
    scope = "name email",
    state,
    nonce,
    color = "black",
    hasBorder = false,
    label = "sign in",
    onSuccess,
    onError,
    className,
}: AppleSignInButtonProps) => {
    const slot = useRef<HTMLDivElement>(null);
    const mine = useRef(false);
    const [ready, setReady] = useState(false);
    const [spare, setSpare] = useState(false);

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
        loadSdk().then((auth) => {
            if (cancelled || !auth || !slot.current) return;
            auth.init({ clientId, redirectURI, scope, state, nonce, usePopup: Boolean(onSuccess) });
            auth.renderButton();
            setReady(true);
        });
        return () => {
            cancelled = true;
        };
        // Apple redraws the button when any of these change.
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

    return (
        <div
            ref={slot}
            id={SLOT_ID}
            data-apple-signin
            data-ready={ready || undefined}
            data-color={color}
            data-border={hasBorder}
            data-type={label}
            className={cx("h-11 w-full [&>div]:size-full", className)}
        />
    );
};
