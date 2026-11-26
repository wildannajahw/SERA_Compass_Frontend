import { createContext, useContext } from "react";
import { sortCx } from "@/utils/cx";

/**
 * Every size a badge can be drawn at. `xs` through `2xl` pair with the `Avatar` sizes of the same name;
 * `2xl`, `3xl` and `4xl` are what `AvatarProfilePhoto` asks for at its `sm`, `md` and `lg` sizes.
 */
export type AvatarBadgeSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl";

/** Carries the badge size of the avatar a badge is placed in, so the badge does not need a `size` prop. */
export const AvatarBadgeSizeContext = createContext<AvatarBadgeSize | null>(null);

/** Picks the size for a badge: an explicit `size` wins, then the enclosing avatar's size, then `md`. */
export const useAvatarBadgeSize = (size?: AvatarBadgeSize): AvatarBadgeSize => {
    const inherited = useContext(AvatarBadgeSizeContext);

    if (size) return size;
    return inherited ?? "md";
};

// Company icons and counts stop growing at 2xl, so the profile photo sizes share one look.
const COMPANY_MAX = "size-5 ring-[1.67px]";
const COUNT_MAX = "h-5 min-w-5 px-1 text-[13px] leading-[19px]";

/**
 * Dimension classes for each kind of badge, keyed by badge size.
 *
 * Each kind has its own scale on purpose: the status dot is the smallest, the verified tick and the
 * count share a footprint, and the company icon and count have no step above `2xl`.
 */
export const badgeSizes = sortCx({
    online: {
        xs: "size-1.5",
        sm: "size-2",
        md: "size-2.5",
        lg: "size-3",
        xl: "size-3.5",
        "2xl": "size-4",
        "3xl": "size-4.5",
        "4xl": "size-5",
    },
    verified: {
        xs: "size-2.5",
        sm: "size-3",
        md: "size-3.5",
        lg: "size-4",
        xl: "size-4.5",
        "2xl": "size-5",
        "3xl": "size-6",
        "4xl": "size-8",
    },
    company: {
        xs: "size-2",
        sm: "size-3",
        md: "size-3.5",
        lg: "size-4",
        xl: "size-4.5",
        "2xl": COMPANY_MAX,
        "3xl": COMPANY_MAX,
        "4xl": COMPANY_MAX,
    },
    count: {
        xs: "h-2.5 min-w-2.5 px-0.5 text-[8px] leading-[9px]",
        sm: "h-3 min-w-3 px-[3px] text-[9px] leading-[11px]",
        md: "h-3.5 min-w-3.5 px-[3px] text-[10px] leading-[13px]",
        lg: "h-4 min-w-4 px-[3px] text-[11px] leading-[15px]",
        xl: "h-4.5 min-w-4.5 px-1 text-xs leading-[17px]",
        "2xl": COUNT_MAX,
        "3xl": COUNT_MAX,
        "4xl": COUNT_MAX,
    },
});

const CORNER = "right-0 bottom-0";
const CORNER_NUDGED = "-right-px -bottom-px";

/**
 * Corner offsets for each kind of badge.
 *
 * The values differ between badges by design. On the smallest avatar the verified tick and the count
 * sit one pixel further out so they do not cover the initials; the company icon always overhangs slightly;
 * profile photos pull their badge inwards to clear the surrounding ring.
 */
export const badgePositions = sortCx({
    online: CORNER,
    verified: CORNER,
    verifiedXs: CORNER_NUDGED,
    count: {
        xs: CORNER_NUDGED,
        sm: CORNER,
        md: CORNER,
        lg: CORNER,
        xl: CORNER,
        "2xl": CORNER,
        "3xl": CORNER,
        "4xl": CORNER,
    },
    company: "-right-0.5 -bottom-0.5",
    profilePhoto: {
        sm: "right-0.5 bottom-0.5",
        md: "right-1 bottom-1",
        lg: "right-2 bottom-2",
    },
});
