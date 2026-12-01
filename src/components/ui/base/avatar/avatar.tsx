import { type FC, type ReactNode, useState } from "react";
import { User } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { AvatarBadgeSizeContext, AvatarCount, AvatarOnlineIndicator, VerifiedTick, badgePositions } from "./base-components";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export interface AvatarProps {
    /**
     * How large the avatar is. The initials, fallback icon and any badge scale with it.
     * @default "md"
     */
    size?: AvatarSize;
    /** Extra classes for the avatar's outermost element. */
    className?: string;
    /** Extra classes for the inner surface that holds the picture, initials or icon. */
    contentClassName?: string;
    /**
     * Address of the person's picture. When it is empty or cannot be loaded, the avatar shows
     * `initials`, then `placeholderIcon`, then `placeholder`, then a generic person icon.
     */
    src?: string | null;
    /** Text alternative for the picture, usually the person's name. */
    alt?: string;
    /**
     * Draws the avatar as a circle. Turn it off for a rounded square, for example for a workspace.
     * @default true
     */
    isRounded?: boolean;
    /** Adds a thin ring with a small gap around the avatar. */
    isBordered?: boolean;
    /**
     * Custom content for the bottom-right corner, such as an `AvatarCompanyIcon`. It inherits the avatar's size.
     * Shown only when `status`, `isVerified` and `count` are not set.
     */
    badge?: ReactNode;
    /** Shows a presence dot in the corner: green for `online`, grey for `offline`. */
    status?: "online" | "offline";
    /**
     * Shows a verified mark in the corner.
     * @default false
     */
    isVerified?: boolean;
    /** Shows a number in a red pill in the corner. Zero shows nothing. */
    count?: number;
    /** One or two letters to show when there is no picture. */
    initials?: string;
    /**
     * Gives the initials a soft background color instead of grey, picked from `alt` (or `initials` when there is no `alt`).
     * The same name always gets the same color, so a person looks the same everywhere.
     * @default false
     */
    isColorful?: boolean;
    /** Icon to show when there is neither a picture nor initials. */
    placeholderIcon?: FC<{ className?: string }>;
    /** Any content to show when there is no picture, initials or `placeholderIcon`. */
    placeholder?: ReactNode;
    /**
     * Lets the avatar draw a focus ring when an ancestor marked `group` has keyboard focus,
     * for example a link or button that wraps it.
     * @default false
     */
    isFocusable?: boolean;
}

const BOX: Record<AvatarSize, string> = {
    xs: "size-6",
    sm: "size-8",
    md: "size-10",
    lg: "size-12",
    xl: "size-14",
    "2xl": "size-16",
};

/** Gap between the avatar and its ring when `isBordered` is set. */
const RING_GAP: Record<AvatarSize, string> = {
    xs: "p-px",
    sm: "p-px",
    md: "p-px",
    lg: "p-[1.5px]",
    xl: "p-0.5",
    "2xl": "p-0.5",
};

const LETTERS: Record<AvatarSize, string> = {
    xs: "text-xs",
    sm: "text-sm",
    md: "text-md",
    lg: "text-lg",
    xl: "text-xl",
    "2xl": "text-display-xs",
};

const GLYPH: Record<AvatarSize, string> = {
    xs: "size-4",
    sm: "size-5",
    md: "size-6",
    lg: "size-7",
    xl: "size-8",
    "2xl": "size-8",
};

/** Backgrounds for `isColorful` initials, each with a text color from the same family. */
const INITIALS_COLORS = [
    "bg-brand-100 text-brand-700",
    "bg-accent-100 text-accent-700",
    "bg-success-100 text-success-700",
    "bg-warning-100 text-warning-700",
    "bg-neutral-200 text-neutral-700",
    "bg-brand-50 text-brand-800",
];

/** Picks a color for a name: the same text always gives the same color. */
const colorFor = (text: string) => {
    let hash = 0;
    for (const char of text) hash = (hash * 19 + char.charCodeAt(0)) >>> 0;
    return INITIALS_COLORS[hash % INITIALS_COLORS.length];
};

/** A light edge at the top and bottom of a photo, so it reads as slightly raised. */
const PHOTO_SHEEN =
    "before:absolute before:inset-0 before:rounded-[inherit] before:border before:border-white/32 before:mask-[linear-gradient(to_bottom,black_0%,transparent_25%,transparent_75%,black_100%)]";

/** A person's or workspace's picture, with initials or an icon as a stand-in and an optional corner badge. */
export const Avatar = ({
    size = "md",
    className,
    contentClassName,
    src,
    alt,
    isRounded = true,
    isBordered,
    badge,
    status,
    isVerified,
    count,
    initials,
    isColorful = false,
    placeholderIcon: FallbackIcon,
    placeholder,
    isFocusable = false,
}: AvatarProps) => {
    // Remember which address failed, so a new `src` gets a fresh attempt.
    const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
    const hasPhoto = Boolean(src) && src !== brokenSrc;

    const tint = !hasPhoto && initials && isColorful ? colorFor(alt || initials) : null;

    let face: ReactNode;
    if (hasPhoto && src) {
        face = <img data-avatar-img src={src} alt={alt} onError={() => setBrokenSrc(src)} className="size-full object-cover" />;
    } else if (initials) {
        face = <span className={cx("font-semibold", tint ? null : "text-quaternary", LETTERS[size])}>{initials}</span>;
    } else if (FallbackIcon) {
        face = <FallbackIcon className={cx("text-fg-quaternary", GLYPH[size])} />;
    } else {
        face = placeholder || <User className={cx("text-fg-quaternary", GLYPH[size])} />;
    }

    // Only one corner badge is shown; presence wins, then verified, then count, then custom.
    let corner: ReactNode = badge;
    if (status) {
        corner = <AvatarOnlineIndicator status={status} />;
    } else if (isVerified) {
        corner = <VerifiedTick className={cx("absolute", badgePositions.verified, size === "xs" && badgePositions.verifiedXs)} />;
    } else if (count) {
        corner = <AvatarCount count={count} />;
    }

    const shape = isRounded ? "rounded-full" : null;

    return (
        <div
            data-avatar
            className={cx(
                "relative inline-flex shrink-0 rounded-[7px]",
                shape,
                BOX[size],
                isBordered && ["ring-1 ring-secondary_alt", RING_GAP[size]],
                isFocusable && "outline-transparent group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-focus-ring",
                className,
            )}
        >
            <div
                className={cx(
                    "relative inline-flex size-full shrink-0 items-center justify-center overflow-hidden rounded-md",
                    tint ?? "bg-tertiary",
                    "outline-[0.5px] -outline-offset-[0.5px] outline-black/16",
                    shape,
                    hasPhoto && size !== "xs" && PHOTO_SHEEN,
                    contentClassName,
                )}
            >
                {face}
            </div>
            <AvatarBadgeSizeContext.Provider value={size}>{corner}</AvatarBadgeSizeContext.Provider>
        </div>
    );
};
