import type { ReactNode } from "react";
import { cx } from "@/utils/cx";
import { CardNetworkMark, ContactlessIcon } from "./icons";

/** The card is laid out at this size in pixels and scaled as a whole when a `width` is given. */
const CARD = { width: 316, height: 190 };

type CreditCardVariant =
    | "transparent"
    | "transparent-gradient"
    | "brand-dark"
    | "brand-light"
    | "gray-dark"
    | "gray-light"
    | "transparent-strip"
    | "gray-strip"
    | "gradient-strip"
    | "salmon-strip"
    | "gray-strip-vertical"
    | "gradient-strip-vertical"
    | "salmon-strip-vertical";

type Ink = "light" | "dark";

interface CardLook {
    /** Background of the card face. */
    face: string;
    /** Tint of the thin highlight around the card's edge. */
    edge: Ink;
    /** Text color of the issuer name. */
    issuer: Ink;
    /** Text color of the holder, expiry and number. */
    details: Ink;
    /** Color of the contactless arcs. */
    signal: string;
    /** Whether the network slot is see-through or solid white. */
    slot: "glass" | "paper";
    /** A dark band across the lower half or down the left side, if the variant has one. */
    band?: "lower" | "side";
}

const frosted = "bg-linear-to-br from-white/30 to-transparent";
const onDark = { edge: "light", issuer: "light", details: "light", signal: "text-white", slot: "glass" } as const;

const cardLooks: Record<CreditCardVariant, CardLook> = {
    transparent: { ...onDark, face: `bg-black/10 ${frosted} backdrop-blur-[6px]` },
    "transparent-gradient": { ...onDark, face: `bg-black/10 ${frosted} backdrop-blur-[6px]` },
    "brand-dark": { ...onDark, face: "bg-linear-to-tr from-brand-900 to-brand-700" },
    "brand-light": { face: "bg-brand-100", edge: "dark", issuer: "dark", details: "dark", signal: "text-white", slot: "paper" },
    "gray-dark": { ...onDark, face: "bg-linear-to-tr from-neutral-900 to-neutral-700" },
    "gray-light": { face: "bg-neutral-100", edge: "dark", issuer: "dark", details: "dark", signal: "text-neutral-400", slot: "paper" },

    "transparent-strip": { ...onDark, face: `${frosted} backdrop-blur-[6px]`, band: "lower" },
    "gray-strip": { ...onDark, face: "bg-neutral-100", issuer: "dark", signal: "text-neutral-400", band: "lower" },
    "gradient-strip": { ...onDark, face: "bg-linear-to-b from-brand-200 to-accent-200", band: "lower" },
    "salmon-strip": { ...onDark, face: "bg-accent-100", issuer: "dark", band: "lower" },

    "gray-strip-vertical": { ...onDark, face: frosted, signal: "text-neutral-400", band: "side" },
    "gradient-strip-vertical": { ...onDark, face: "bg-linear-to-b from-accent-200 to-brand-300", band: "side" },
    "salmon-strip-vertical": { ...onDark, face: "bg-accent-100", band: "side" },
};

const inkClass: Record<Ink, string> = { light: "text-white", dark: "text-neutral-700" };

/** A hairline ring that is strongest at the top left and fades toward the bottom right, like light catching the card's edge. */
const edgeHighlight =
    "before:pointer-events-none before:absolute before:inset-0 before:z-1 before:rounded-[inherit] before:mask-linear-135 before:mask-linear-to-white/20 before:ring-1 before:ring-inset";

const bandClass = {
    lower: "inset-x-0 bottom-0 h-1/2",
    side: "inset-y-0 right-22 left-0",
};

/** Soft colored light behind the top left corner of the `transparent-gradient` card. */
const ColorGlow = () => (
    <div aria-hidden="true" className="absolute -top-4 -left-4 grid grid-cols-2 blur-3xl">
        <div className="size-20 rounded-tl-full bg-error-500 opacity-30" />
        <div className="size-20 rounded-tr-full bg-accent-500 opacity-50" />
        <div className="size-20 rounded-bl-full bg-brand-500 opacity-30" />
        <div className="size-20 rounded-br-full bg-success-500 opacity-30" />
    </div>
);

interface CreditCardProps {
    /** The issuer name shown in the top left corner. */
    company?: string;
    /** The card number shown along the bottom edge. Its line keeps its height when the number is empty. */
    cardNumber?: string;
    /** The cardholder's name, shown in capitals above the card number. */
    cardHolder?: string;
    /** The expiry date, shown next to the cardholder's name. */
    cardExpiration?: string;
    /** The look of the card: its background, its text colors and whether it has a dark band. */
    variant?: CreditCardVariant;
    /** Classes added to the outer wrapper, which takes up the card's scaled size in the layout. */
    className?: string;
    /** The width to draw the card at, in pixels. The whole card scales with it from its natural 316 by 190 size. */
    width?: number;
    /** A network logo to show in the bottom right slot. Use the official artwork from the network's brand kit. When left out, a neutral "Card" mark is shown. */
    networkLogo?: ReactNode;
}

export const CreditCard = ({
    company = "Compass",
    cardNumber = "1234 1234 1234 1234",
    cardHolder = "DANA WHITFIELD",
    cardExpiration = "06/28",
    variant = "brand-dark",
    className,
    width,
    networkLogo,
}: CreditCardProps) => {
    const look = cardLooks[variant];
    const zoom = width ? Number((width / CARD.width).toFixed(4)) : 1;
    const footprint = {
        width: width ? `${width.toFixed(2)}px` : `${CARD.width}px`,
        height: width ? `${((width / CARD.width) * CARD.height).toFixed(2)}px` : `${CARD.height}px`,
    };
    const detailInk = inkClass[look.details];

    return (
        <div style={footprint} className={cx("relative flex", className)}>
            <div
                style={{ width: CARD.width, height: CARD.height, transform: `scale(${zoom})` }}
                className={cx(
                    "absolute top-0 left-0 flex origin-top-left flex-col justify-between overflow-hidden rounded-2xl p-4",
                    look.face,
                    edgeHighlight,
                    look.edge === "light" ? "before:ring-white/30" : "before:ring-black/10",
                )}
            >
                {look.band && <div aria-hidden="true" className={cx("pointer-events-none absolute z-0 bg-neutral-800", bandClass[look.band])} />}
                {variant === "transparent-gradient" && <ColorGlow />}

                <div className="relative flex items-start justify-between px-1 pt-1">
                    <div className={cx("text-md leading-[normal] font-semibold", inkClass[look.issuer])}>{company}</div>
                    <ContactlessIcon className={look.signal} />
                </div>

                <div className="relative flex items-end justify-between gap-3">
                    <div className="flex min-w-0 flex-col gap-2">
                        <div className="flex items-end gap-1">
                            <p className={cx("text-xs leading-snug font-semibold tracking-[0.6px] wrap-break-word uppercase", detailInk)}>{cardHolder}</p>
                            <p className={cx("ml-auto text-right text-xs leading-[normal] font-semibold tracking-[0.6px] tabular-nums", detailInk)}>
                                {cardExpiration}
                            </p>
                        </div>
                        {/* The no-break space keeps the line's height while the number is still empty. */}
                        <div className={cx("text-md leading-[normal] font-semibold tracking-[1px] tabular-nums", detailInk)}>{cardNumber || " "}</div>
                    </div>

                    <div className={cx("flex h-8 w-11.5 shrink-0 items-center justify-center rounded", look.slot === "paper" ? "bg-white" : "bg-white/10")}>
                        {networkLogo ?? <CardNetworkMark tone={look.slot === "paper" ? "dark" : "light"} />}
                    </div>
                </div>
            </div>
        </div>
    );
};
