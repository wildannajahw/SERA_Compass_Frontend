import { type ReactNode } from "react";
import { cx } from "@/utils/cx";
import { Avatar, type AvatarProps } from "./avatar";

type LabelGroupSize = "sm" | "md" | "lg";

interface AvatarLabelGroupProps extends AvatarProps {
    /** How large the avatar is. The title and subtitle text scale with it. */
    size: LabelGroupSize;
    /** Draws the avatar as a circle instead of a rounded square. */
    isRounded?: boolean;
    /** The main line beside the avatar, usually the person's name. */
    title: string | ReactNode;
    /** The quieter line under the title, such as an email address. Cut off with an ellipsis when too long. */
    subtitle: string | ReactNode;
    /** Extra classes for the avatar itself. Use `className` for the group as a whole. */
    avatarClassName?: string;
}

const TITLE_TEXT: Record<LabelGroupSize, string> = { sm: "text-sm", md: "text-sm", lg: "text-md" };
const SUBTITLE_TEXT: Record<LabelGroupSize, string> = { sm: "text-xs", md: "text-sm", lg: "text-md" };

/** A bordered avatar with a name and a supporting line beside it. */
export const AvatarLabelGroup = ({ title, subtitle, className, avatarClassName, isRounded, ...avatarProps }: AvatarLabelGroupProps) => {
    const { size } = avatarProps;

    return (
        <figure className={cx("group flex min-w-0 flex-1 items-center gap-2", className)}>
            <Avatar isBordered isRounded={isRounded} className={avatarClassName} {...avatarProps} />
            <figcaption className="min-w-0 flex-1">
                <p className={cx("font-semibold text-primary", TITLE_TEXT[size])}>{title}</p>
                <p className={cx("truncate text-tertiary", SUBTITLE_TEXT[size])}>{subtitle}</p>
            </figcaption>
        </figure>
    );
};
