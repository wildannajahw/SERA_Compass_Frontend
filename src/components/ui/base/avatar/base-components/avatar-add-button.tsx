import type { ButtonProps as AriaButtonProps } from "react-aria-components";
import { Tooltip, TooltipTrigger } from "@/components/ui/base/tooltip/tooltip";
import { Plus } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

type AddButtonSize = "xs" | "sm" | "md";

interface AvatarAddButtonProps extends AriaButtonProps {
    /** Diameter of the button, matching the avatar size it sits next to. */
    size: AddButtonSize;
    /**
     * What the button does. Used as its accessible name and shown in a tooltip.
     * @default "Add user"
     */
    title?: string;
    /** Extra classes for the button. */
    className?: string;
}

const BUTTON_BOX: Record<AddButtonSize, string> = { xs: "size-6", sm: "size-8", md: "size-10" };
const PLUS_BOX: Record<AddButtonSize, string> = { xs: "size-4", sm: "size-4", md: "size-5" };

/** A dashed round button with a plus, placed at the end of a row of avatars to add another person. */
export const AvatarAddButton = ({ size, title = "Add user", className, ...buttonProps }: AvatarAddButtonProps) => (
    <Tooltip title={title}>
        <TooltipTrigger
            {...buttonProps}
            aria-label={title}
            className={cx(
                "flex cursor-pointer items-center justify-center rounded-full border border-dashed border-primary bg-primary text-fg-quaternary",
                "transition duration-100 ease-linear hover:bg-primary_hover hover:text-fg-quaternary_hover disabled:opacity-50",
                "outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2",
                BUTTON_BOX[size],
                className,
            )}
        >
            <Plus className={cx("text-current transition-inherit-all", PLUS_BOX[size])} />
        </TooltipTrigger>
    </Tooltip>
);
