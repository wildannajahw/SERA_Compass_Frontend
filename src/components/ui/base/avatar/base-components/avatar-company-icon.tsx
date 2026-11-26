import { cx } from "@/utils/cx";
import { type AvatarBadgeSize, badgePositions, badgeSizes, useAvatarBadgeSize } from "./avatar-badge";

interface AvatarCompanyIconProps {
    /** Which avatar size the logo is scaled for. Leave it out inside an avatar and the avatar's size is used. */
    size?: AvatarBadgeSize;
    /** Address of the organization's logo image. */
    src: string;
    /** Text alternative for the logo, usually the organization's name. */
    alt?: string;
}

/** A small round organization logo pinned to the bottom-right corner of an avatar. */
export const AvatarCompanyIcon = ({ size, src, alt }: AvatarCompanyIconProps) => {
    const badgeSize = useAvatarBadgeSize(size);

    return (
        <img
            alt={alt}
            src={src}
            className={cx("absolute rounded-full bg-brand-50 object-cover ring-[1.5px] ring-bg-primary", badgePositions.company, badgeSizes.company[badgeSize])}
        />
    );
};
