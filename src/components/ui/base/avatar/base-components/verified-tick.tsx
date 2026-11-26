import { cx } from "@/utils/cx";
import { type AvatarBadgeSize, badgeSizes, useAvatarBadgeSize } from "./avatar-badge";

interface VerifiedTickProps {
    /** Which avatar size the mark is scaled for. Leave it out inside an avatar and the avatar's size is used. */
    size?: AvatarBadgeSize;
    /** Extra classes for the mark, for example to position it. */
    className?: string;
}

// The seal is two overlapping rounded squares, one turned 45 degrees, which gives eight soft points.
const SEAL = { x: 2.6, y: 2.6, width: 14.8, height: 14.8, rx: 3 };

/** A brand-coloured seal with a white check, marking a verified person or organization. */
export const VerifiedTick = ({ size, className }: VerifiedTickProps) => {
    const badgeSize = useAvatarBadgeSize(size);

    return (
        <svg viewBox="0 0 20 20" fill="none" className={cx("z-10 text-brand-500", badgeSizes.verified[badgeSize], className)}>
            <rect {...SEAL} className="fill-current" />
            <rect {...SEAL} transform="rotate(45 10 10)" className="fill-current" />
            <path d="M6.3 10.4 8.8 13.5 13.4 6.9" className="stroke-white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
};
