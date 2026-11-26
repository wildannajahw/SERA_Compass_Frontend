import type { HTMLAttributes, ReactNode } from "react";
import { FieldHelp } from "@/components/ui/base/input/hint-text";
import { TextField, type TextFieldProps } from "@/components/ui/base/input/input";
import { Label } from "@/components/ui/base/input/label";
import { cx } from "@/utils/cx";

type GroupSize = NonNullable<TextFieldProps["size"]>;

interface InputPrefixProps extends HTMLAttributes<HTMLDivElement> {
    /** Which side of the input the addon sits on. */
    position?: "leading" | "trailing";
    /** Whether the addon belongs to a disabled field. */
    isDisabled?: boolean;
}

/** Padding and text size of the addon; it reads the group's size from `data-input-size`. */
const PREFIX_SCALE = [
    "px-3 py-2 text-md",
    "in-data-input-wrapper:in-data-[input-size=sm]:px-3 in-data-input-wrapper:in-data-[input-size=sm]:py-2 in-data-input-wrapper:in-data-[input-size=sm]:text-sm",
    "in-data-input-wrapper:in-data-[input-size=lg]:py-2.5 in-data-input-wrapper:in-data-[input-size=lg]:pr-3 in-data-input-wrapper:in-data-[input-size=lg]:pl-3.5",
];

/** Rounds the outer corners and overlaps the shared edge by one pixel, depending on the side it was placed on. */
const PREFIX_SIDE = [
    "in-data-input-wrapper:in-data-leading:-mr-px in-data-input-wrapper:in-data-leading:rounded-l-lg",
    "in-data-input-wrapper:in-data-trailing:-ml-px in-data-input-wrapper:in-data-trailing:rounded-r-lg",
];

/** A boxed piece of text attached to one side of the input, such as "https://". */
export const InputPrefix = ({ children, className, position: _position, isDisabled: _isDisabled, ...rest }: InputPrefixProps) => (
    <span {...rest} className={cx("flex text-tertiary shadow-xs ring-1 ring-border-primary ring-inset", PREFIX_SIDE, PREFIX_SCALE, className)}>
        {children}
    </span>
);

interface InputGroupProps extends TextFieldProps {
    /** Plain text shown inside the input box, before the typed value. */
    prefix?: string;
    /** Element attached to the start of the input in its own box, for example `InputGroup.Prefix` or a native select. */
    leadingAddon?: ReactNode;
    /** Element attached to the end of the input in its own box, for example a button. */
    trailingAddon?: ReactNode;
    /** Extra classes for the field root. */
    className?: string;
    /** The input itself, normally an `InputBase`. */
    children: ReactNode;
    /** Text of the label above the group. */
    label?: string;
    /** Help text under the group. */
    hint?: ReactNode;
    /** Error text shown under the hint while the field is invalid. When it is missing, the hint turns red instead. */
    errorMessage?: ReactNode;
    /** Hides the required mark on the label even when the field is required. */
    isRequiredIndicatorHidden?: boolean;
}

/** Left padding of the in-box prefix text. */
const PREFIX_TEXT_PADDING: Record<GroupSize, string> = { sm: "pr-1.5 pl-3", md: "pr-2 pl-3", lg: "pr-2 pl-3.5" };

/** Input padding next to a leading native select, which draws its own chevron. */
const BESIDE_LEADING_SELECT: Record<GroupSize, string> = {
    sm: "group-has-[&>select]:pr-9 group-has-[&>select]:pl-2",
    md: "group-has-[&>select]:pr-9 group-has-[&>select]:pl-2.5",
    lg: "group-has-[&>select]:pr-9.5 group-has-[&>select]:pl-3",
};

/**
 * When an addon is a native select, the select and the input share one box: the row draws
 * the border and focus ring, and the input's own box goes flat.
 */
const SHARED_BOX_ROW =
    "has-[&>select]:shadow-xs has-[&>select]:ring-1 has-[&>select]:ring-border-primary has-[&>select]:ring-inset has-[&>select]:has-[input:focus]:ring-2 has-[&>select]:has-[input:focus]:ring-border-brand";
const SHARED_BOX_ROW_INVALID = "has-[&>select]:ring-border-error_subtle has-[&>select]:has-[input:focus]:ring-border-error";
const SHARED_BOX_INPUT =
    "group-has-[&>select]:bg-transparent group-has-[&>select]:shadow-none group-has-[&>select]:ring-0 group-has-[&>select]:focus-within:ring-0";

/** An input with something attached: text inside the box, or addons on either side. */
export const InputGroup = ({
    size = "md",
    prefix,
    leadingAddon,
    trailingAddon,
    label,
    hint,
    errorMessage,
    isRequiredIndicatorHidden,
    children,
    ...fieldProps
}: InputGroupProps) => {
    const hasLeading = Boolean(leadingAddon);
    const hasTrailing = Boolean(trailingAddon);

    const besideTrailingSelect = cx("group-has-[&>select]:pr-6", prefix ? "group-has-[&>select]:pl-0" : "group-has-[&>select]:pl-3");

    return (
        <TextField
            size={size}
            aria-label={label || undefined}
            inputClassName={cx(hasLeading && BESIDE_LEADING_SELECT[size], hasTrailing && besideTrailingSelect)}
            tooltipClassName={hasTrailing && !hasLeading ? "group-has-[&>select]:right-0" : ""}
            wrapperClassName={cx("z-10", hasLeading && "rounded-l-none", hasTrailing && "rounded-r-none", SHARED_BOX_INPUT)}
            {...fieldProps}
        >
            {({ isDisabled, isInvalid, isRequired }) => (
                <>
                    {label && <Label isRequired={isRequiredIndicatorHidden ? false : isRequired}>{label}</Label>}

                    <div
                        data-input-size={size}
                        className={cx(
                            "group relative flex h-max w-full flex-row justify-center rounded-lg bg-primary transition-all duration-100 ease-linear",
                            SHARED_BOX_ROW,
                            isDisabled && "cursor-not-allowed",
                            isInvalid && SHARED_BOX_ROW_INVALID,
                        )}
                    >
                        {hasLeading && (
                            <section data-leading className="group-disabled:opacity-50">
                                {leadingAddon}
                            </section>
                        )}

                        {prefix && (
                            <span className={cx("my-auto grow group-disabled:opacity-50", PREFIX_TEXT_PADDING[size])}>
                                <p className={size === "sm" ? "text-sm text-tertiary" : "text-md text-tertiary"}>{prefix}</p>
                            </span>
                        )}

                        {children}

                        {hasTrailing && (
                            <section data-trailing className="group-disabled:opacity-50">
                                {trailingAddon}
                            </section>
                        )}
                    </div>

                    <FieldHelp hint={hint} errorMessage={errorMessage} isInvalid={isInvalid} className={size === "sm" ? "text-xs" : undefined} />
                </>
            )}
        </TextField>
    );
};

InputGroup.Prefix = InputPrefix;

InputGroup.displayName = "InputGroup";
