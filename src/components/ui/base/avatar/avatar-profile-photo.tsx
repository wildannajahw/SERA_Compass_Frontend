import { type ReactNode, useState } from "react";
import { User } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { type AvatarProps } from "./avatar";
import { type AvatarBadgeSize, AvatarBadgeSizeContext, AvatarOnlineIndicator, VerifiedTick, badgePositions } from "./base-components";

type PhotoSize = "sm" | "md" | "lg";

interface AvatarProfilePhotoProps extends AvatarProps {
    /** How large the photo is. The white frame, initials and corner badge scale with it. */
    size: PhotoSize;
}

interface PhotoScale {
    /** Outer frame: its diameter and the gap around a real photo. */
    frame: string;
    /** Slightly wider gap used when a stand-in is shown instead of a photo. */
    standInGap: string;
    /** Edge treatment and shadow of the inner disc. */
    disc: string;
    /** Size of the stand-in icon. */
    glyph: string;
    /** Type size of the initials. */
    letters: string;
    /** Badge size handed down to the corner badge. */
    badge: AvatarBadgeSize;
}

const SCALE: Record<PhotoSize, PhotoScale> = {
    sm: {
        frame: "size-18 p-0.75",
        standInGap: "p-1",
        disc: "outline-[0.5px] -outline-offset-[0.5px] before:border",
        glyph: "size-9",
        letters: "text-display-sm",
        badge: "2xl",
    },
    md: {
        frame: "size-24 p-1",
        standInGap: "p-1.25",
        disc: "shadow-xl outline-[0.75px] -outline-offset-[0.75px] before:border-[1.5px]",
        glyph: "size-12",
        letters: "text-display-md",
        badge: "3xl",
    },
    lg: {
        frame: "size-40 p-1.5",
        standInGap: "p-1.75",
        disc: "shadow-2xl outline-[0.75px] -outline-offset-[0.75px] before:border-[1.5px]",
        glyph: "size-20",
        letters: "text-display-xl",
        badge: "4xl",
    },
};

/** A large framed portrait for profile headers, with the same stand-ins as `Avatar`. */
export const AvatarProfilePhoto = ({
    size = "md",
    src,
    alt,
    initials,
    placeholderIcon: FallbackIcon,
    placeholder,
    isVerified,
    status,
    badge,
    className,
}: AvatarProfilePhotoProps) => {
    const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
    const scale = SCALE[size];
    const hasPhoto = Boolean(src) && src !== brokenSrc;

    let disc: ReactNode;
    if (hasPhoto && src) {
        disc = (
            <div
                className={cx(
                    "relative size-full overflow-hidden rounded-full outline-black/16",
                    "before:absolute before:inset-0 before:rounded-full before:border-white/32 before:mask-[linear-gradient(to_bottom,black_0%,transparent_25%,transparent_75%,black_100%)]",
                    scale.disc,
                )}
            >
                <img src={src} alt={alt} onError={() => setBrokenSrc(src)} className="size-full object-cover" />
            </div>
        );
    } else {
        let standIn: ReactNode;
        if (initials) {
            standIn = <span className={cx("font-semibold text-quaternary", scale.letters)}>{initials}</span>;
        } else if (FallbackIcon) {
            standIn = <FallbackIcon className={cx("text-fg-quaternary", scale.glyph)} />;
        } else {
            standIn = placeholder || <User className={cx("text-fg-quaternary", scale.glyph)} />;
        }

        disc = (
            <div
                className={cx(
                    "flex size-full items-center justify-center rounded-full bg-tertiary ring-1 ring-secondary_alt outline-transparent before:hidden",
                    scale.disc,
                )}
            >
                {standIn}
            </div>
        );
    }

    const cornerPosition = badgePositions.profilePhoto[size];
    let corner: ReactNode = badge;
    if (status) {
        corner = <AvatarOnlineIndicator status={status} className={cornerPosition} />;
    } else if (isVerified) {
        corner = <VerifiedTick className={cx("absolute", cornerPosition)} />;
    }

    return (
        <div
            className={cx(
                "relative flex shrink-0 items-center justify-center rounded-full bg-primary ring-1 ring-secondary_alt",
                scale.frame,
                !hasPhoto && scale.standInGap,
                className,
            )}
        >
            {disc}
            <AvatarBadgeSizeContext.Provider value={scale.badge}>{corner}</AvatarBadgeSizeContext.Provider>
        </div>
    );
};
