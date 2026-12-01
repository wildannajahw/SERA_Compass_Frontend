import type { SVGProps } from "react";
import { cx } from "@/utils/cx";

/*
 * Stand-ins for the marks printed on a payment card. The official contactless symbol and the
 * network logos belong to their owners and are not part of Compass. To show a real network
 * logo, pass it to the `networkLogo` prop of `CreditCard`.
 */

/** Three widening arcs that suggest a contactless signal. Takes the current text color. */
export const ContactlessIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg width="20" height="24" viewBox="0 0 20 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" {...props}>
        <path d="M4 8a4 4 0 0 1 0 8" />
        <path d="M8 4a8 8 0 0 1 0 16" />
        <path d="M12 0a12 12 0 0 1 0 24" />
    </svg>
);

interface CardNetworkMarkProps {
    /** `light` is white text for dark cards, `dark` is dark text for pale cards. */
    tone?: "light" | "dark";
    /** Classes added to the mark. */
    className?: string;
}

/** The word "Card" in small capitals, shown where a network logo would go. */
export const CardNetworkMark = ({ tone = "light", className }: CardNetworkMarkProps) => (
    <span className={cx("text-[0.625rem] font-bold tracking-wide uppercase", tone === "dark" ? "text-neutral-700" : "text-white", className)}>Card</span>
);
