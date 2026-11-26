import { cx } from "@/utils/cx";
import { type AvatarBadgeSize, badgePositions, badgeSizes, useAvatarBadgeSize } from "./avatar-badge";

interface AvatarCountProps {
    /** The number to show, for example unread notifications. */
    count: number;
    /** Which avatar size the badge is scaled for. Leave it out inside an avatar and the avatar's size is used. */
    size?: AvatarBadgeSize;
    /** Extra classes for the badge's positioning wrapper. */
    className?: string;
}

/** A red pill with a number, pinned to the bottom-right corner of an avatar. */
export const AvatarCount = ({ count, size, className }: AvatarCountProps) => {
    const badgeSize = useAvatarBadgeSize(size);

    return (
        <span className={cx("absolute block p-px", badgePositions.count[badgeSize], className)}>
            <span className={cx("flex items-center justify-center rounded-full bg-fg-error-primary text-center font-bold text-white", badgeSizes.count[badgeSize])}>
                {count}
            </span>
        </span>
    );
};
