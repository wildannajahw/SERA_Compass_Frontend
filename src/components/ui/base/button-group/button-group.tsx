import { type FC, type PropsWithChildren, type ReactNode, type RefAttributes, createContext, isValidElement, useContext } from "react";
import {
    ToggleButton as AriaToggleButton,
    ToggleButtonGroup as AriaToggleButtonGroup,
    type ToggleButtonGroupProps,
    type ToggleButtonProps,
} from "react-aria-components";
import { cx } from "@/utils/cx";
import { isReactComponent } from "@/utils/is-react-component";

type ButtonSize = "sm" | "md" | "lg";
type IconProp = FC<{ className?: string }> | ReactNode;

/** The segments overlap by one pixel so neighbours share a border; only the outer corners are rounded. */
const joined = "first:rounded-l-lg last:rounded-r-lg";

/** The class lists behind the button group's segments. */
export const styles = {
    common: {
        root: cx(
            "group/button-group inline-flex h-max cursor-pointer items-center bg-primary font-semibold whitespace-nowrap text-secondary",
            "shadow-skeuomorphic ring-1 ring-primary outline-brand transition duration-100 ease-linear ring-inset",
            "hover:bg-primary_hover hover:text-secondary_hover",
            "selected:bg-primary_hover selected:text-secondary_hover",
            // The focused segment rises above its neighbours so its outline is not covered.
            "focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2",
            "disabled:cursor-not-allowed disabled:text-secondary/50 disabled:*:opacity-50",
        ),
        icon: "pointer-events-none text-fg-quaternary transition-[inherit] group-hover/button-group:text-fg-quaternary_hover group-selected/button-group:text-fg-quaternary_hover",
    },
    // Each segment but the last is one pixel wider on the right, to make up for the overlap.
    sizes: {
        sm: {
            root: cx(joined, "gap-1.5 px-3.5 py-2 text-sm not-last:pr-[calc(calc(var(--spacing)*3.5)+1px)] data-icon-leading:pl-3 data-icon-only:px-2.5"),
            icon: "size-5",
        },
        md: {
            root: cx(joined, "gap-1.5 px-4 py-2.5 text-sm not-last:pr-[calc(calc(var(--spacing)*4)+1px)] data-icon-leading:pl-3.5 data-icon-only:px-3"),
            icon: "size-5",
        },
        lg: {
            root: cx(joined, "gap-2 px-4.5 py-2.5 text-md not-last:pr-[calc(calc(var(--spacing)*4.5)+1px)] data-icon-leading:pl-4 data-icon-only:px-3.5"),
            icon: "size-5",
        },
    } satisfies Record<ButtonSize, { root: string; icon: string }>,
};

/** Lets the group hand its `size` down to each segment. */
const GroupSizeContext = createContext<ButtonSize>("md");

const renderIcon = (icon: IconProp, size: ButtonSize): ReactNode => {
    if (isReactComponent(icon)) {
        const Icon = icon;
        return <Icon className={cx(styles.common.icon, styles.sizes[size].icon)} />;
    }
    return isValidElement(icon) ? icon : null;
};

interface ButtonGroupItemProps extends ToggleButtonProps, RefAttributes<HTMLButtonElement> {
    /** An icon shown before the label. With an icon and no children the segment is icon-only. */
    iconLeading?: FC<{ className?: string }> | ReactNode;
    /** An icon shown after the label. */
    iconTrailing?: FC<{ className?: string }> | ReactNode;
    /** Called when the segment is clicked. */
    onClick?: () => void;
    /** Additional classes for the segment. */
    className?: string;
}

export const ButtonGroupItem = ({ iconLeading, iconTrailing, children, className, ...rest }: PropsWithChildren<ButtonGroupItemProps>) => {
    const size = useContext(GroupSizeContext);
    const hasIcon = Boolean(iconLeading || iconTrailing);

    return (
        <AriaToggleButton
            {...rest}
            data-icon-only={hasIcon && !children ? true : undefined}
            data-icon-leading={iconLeading ? true : undefined}
            className={cx(styles.common.root, styles.sizes[size].root, className)}
        >
            {renderIcon(iconLeading, size)}
            {children}
            {renderIcon(iconTrailing, size)}
        </AriaToggleButton>
    );
};

interface ButtonGroupProps extends Omit<ToggleButtonGroupProps, "orientation">, RefAttributes<HTMLDivElement> {
    /** The size of every segment in the group: padding, text and icons. */
    size?: ButtonSize;
    /** Additional classes for the element that wraps the segments. */
    className?: string;
}

export const ButtonGroup = ({ children, size = "md", className, ...rest }: ButtonGroupProps) => (
    <GroupSizeContext.Provider value={size}>
        <AriaToggleButtonGroup selectionMode="single" className={cx("relative z-0 inline-flex w-max -space-x-px rounded-lg shadow-xs", className)} {...rest}>
            {children}
        </AriaToggleButtonGroup>
    </GroupSizeContext.Provider>
);
