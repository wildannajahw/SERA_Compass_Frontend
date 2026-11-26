import { cx } from "@/utils/cx";
import { type AvatarBadgeSize, badgePositions, badgeSizes, useAvatarBadgeSize } from "./avatar-badge";

interface AvatarOnlineIndicatorProps {
    /** Which avatar size the dot is scaled for. Leave it out inside an avatar and the avatar's size is used. */
    size?: AvatarBadgeSize;
    /** Whether the person is available (`online`, green) or away (`offline`, grey). */
    status: "online" | "offline";
    /** Extra classes for the dot, for example to move it. */
    className?: string;
}

const DOT_COLOR = {
    online: "bg-fg-success-secondary",
    offline: "bg-neutral-300",
} as const;

/** A presence dot pinned to the bottom-right corner of an avatar. */
export const AvatarOnlineIndicator = ({ size, status, className }: AvatarOnlineIndicatorProps) => {
    const badgeSize = useAvatarBadgeSize(size);

    return (
        <span
            className={cx(
                "absolute flex justify-center rounded-full ring-[1.5px] ring-bg-primary",
                // A faint lighter rim gives the dot some depth.
                "bg-radial from-transparent from-70% to-white/16",
                badgePositions.online,
                DOT_COLOR[status],
                badgeSizes.online[badgeSize],
                className,
            )}
        >
            {/* Soft highlight near the top edge. */}
            <span aria-hidden="true" className="mt-[10%] block h-1/5 w-3/5 rounded-[50%] bg-linear-to-b from-white/40 to-white/5" />
        </span>
    );
};
