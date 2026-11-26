import type { ComponentType, HTMLAttributes, ReactNode, Ref } from "react";
import {
    DateField,
    type DateFieldProps,
    DateInput,
    type DateInputProps,
    DateSegment,
    type DateValue,
    Group,
} from "react-aria-components";
import { CircleQuestionMark, Info } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { Tooltip, TooltipTrigger } from "../tooltip/tooltip";
import { FieldHelp } from "./hint-text";
import { Label } from "./label";

type FieldSize = "sm" | "md" | "lg";

export interface InputDateBaseProps extends Omit<DateInputProps, "children"> {
    /** Help text shown in a tooltip from a help icon at the end of the input. */
    tooltip?: string;
    /**
     * Height, padding and text size of the input.
     * @default "md"
     */
    size?: FieldSize;
    /** Placeholder text. */
    placeholder?: string;
    /** Extra classes for the leading icon. */
    iconClassName?: string;
    /** Extra classes for the box drawn around the date segments. */
    wrapperClassName?: string;
    /** Extra classes for the help icon and the error icon. */
    tooltipClassName?: string;
    /** Keyboard shortcut badge at the end of the input. Pass the text to show, or `true` for "⌘K". */
    shortcut?: string | boolean;
    /** Ref to the hidden native input that carries the date value. */
    ref?: Ref<HTMLInputElement>;
    /** Ref to the box that holds the date segments, the icons and the shortcut badge. */
    groupRef?: Ref<HTMLDivElement>;
    /** Icon component shown at the start of the input. */
    icon?: ComponentType<HTMLAttributes<HTMLOrSVGElement>>;
    /** Shows the error look and swaps the help icon for an error icon. */
    isInvalid?: boolean;
    /** Dims the input and shows the not-allowed cursor. */
    isDisabled?: boolean;
}

/** Per-size measurements: segment padding, the room reserved for adornments, and where the adornments sit. */
const METRICS: Record<FieldSize, { text: string; leadingRoom: string; trailingRoom: string; leading: string; trailing: string; shortcut: string }> = {
    sm: { text: "px-3 py-2 text-sm", leadingRoom: "pl-8.5", trailingRoom: "pr-9", leading: "left-3 size-4 stroke-[2.25px]", trailing: "right-3", shortcut: "pr-2.5" },
    md: { text: "px-3 py-2 text-md", leadingRoom: "pl-10", trailingRoom: "pr-9", leading: "left-3 size-5", trailing: "right-3", shortcut: "pr-2.5" },
    lg: { text: "px-3.5 py-2.5 text-md", leadingRoom: "pl-10.5", trailingRoom: "pr-9.5", leading: "left-3.5 size-5", trailing: "right-3.5", shortcut: "pr-3" },
};

const BOX =
    "group/input relative flex w-full flex-row place-content-center place-items-center rounded-lg bg-primary shadow-xs ring-1 ring-primary transition-shadow duration-100 ease-linear ring-inset";
const ADORNMENT_ICON = "size-4 stroke-[2.25px]";

interface BoxState {
    isFocusWithin: boolean;
    isDisabled: boolean;
    isInvalid: boolean;
}

/** The ring of the box, from its own state and (through `group-invalid`) from the field around it. */
const boxRing = ({ isFocusWithin, isDisabled, isInvalid }: BoxState) => {
    const own = isInvalid ? (isFocusWithin ? "ring-2 ring-error" : "ring-error_subtle") : isFocusWithin && !isDisabled ? "ring-2 ring-brand" : "";
    const fromField = isFocusWithin ? "group-invalid:ring-2 group-invalid:ring-error" : "group-invalid:ring-error_subtle";
    return cx(own, fromField);
};

/** The segmented date box on its own. It must sit inside a React Aria `DateField` or date picker. */
export const InputDateBase = ({
    groupRef,
    size = "md",
    icon: LeadingIcon,
    tooltip,
    shortcut,
    isInvalid,
    isDisabled,
    wrapperClassName,
    tooltipClassName,
    iconClassName,
    ...segmentsProps
}: Omit<InputDateBaseProps, "label" | "hint">) => {
    const metrics = METRICS[size];
    const trailingClasses = cx(metrics.trailing, tooltipClassName);

    return (
        <Group
            ref={groupRef}
            isDisabled={isDisabled}
            isInvalid={isInvalid}
            className={(state) =>
                cx(
                    BOX,
                    state.isDisabled && "cursor-not-allowed opacity-50 in-data-input-wrapper:opacity-100",
                    "group-disabled:cursor-not-allowed group-disabled:opacity-50 in-data-input-wrapper:group-disabled:opacity-100",
                    boxRing(state),
                    wrapperClassName,
                )
            }
        >
            {LeadingIcon && <LeadingIcon className={cx("pointer-events-none absolute text-fg-quaternary", metrics.leading, iconClassName)} />}

            <DateInput
                {...segmentsProps}
                className={cx(
                    "flex w-full",
                    metrics.text,
                    (tooltip || isInvalid) && metrics.trailingRoom,
                    LeadingIcon && metrics.leadingRoom,
                    typeof segmentsProps.className === "string" && segmentsProps.className,
                )}
            >
                {(segment) => (
                    <DateSegment
                        segment={segment}
                        className={cx(
                            "rounded px-0.5 text-primary tabular-nums caret-transparent focus:bg-brand-solid focus:font-medium focus:text-white focus:outline-hidden",
                            segment.isPlaceholder && "text-placeholder uppercase",
                            segment.type === "literal" && "text-fg-quaternary",
                        )}
                    />
                )}
            </DateInput>

            {tooltip && (
                <Tooltip title={tooltip} placement="top">
                    <TooltipTrigger
                        className={cx(
                            "absolute cursor-pointer text-fg-quaternary transition duration-200 group-invalid/input:hidden hover:text-fg-quaternary_hover focus:text-fg-quaternary_hover",
                            trailingClasses,
                        )}
                    >
                        <CircleQuestionMark className={ADORNMENT_ICON} />
                    </TooltipTrigger>
                </Tooltip>
            )}

            {/* Always rendered; CSS reveals it when the box or the field around it is invalid. */}
            <Info className={cx("pointer-events-none absolute hidden text-fg-error-secondary group-invalid/input:block", ADORNMENT_ICON, trailingClasses)} />

            {shortcut ? (
                <div
                    className={cx(
                        "pointer-events-none absolute inset-y-0.5 right-0.5 z-10 flex items-center rounded-r-[inherit] bg-linear-to-r from-transparent to-bg-primary to-40% pl-8",
                        metrics.shortcut,
                    )}
                >
                    <span
                        aria-hidden="true"
                        className="pointer-events-none rounded px-1 py-px text-xs font-medium text-quaternary ring-1 ring-secondary select-none ring-inset"
                    >
                        {shortcut === true ? "⌘K" : shortcut}
                    </span>
                </div>
            ) : null}
        </Group>
    );
};

interface InputProps
    extends
        DateFieldProps<DateValue>,
        Pick<InputDateBaseProps, "ref" | "size" | "placeholder" | "icon" | "shortcut" | "tooltip" | "groupRef" | "iconClassName" | "wrapperClassName" | "tooltipClassName"> {
    /** Text of the label above the input. */
    label?: string;
    /** Help text under the input. */
    hint?: ReactNode;
    /** Error text shown under the hint while the field is invalid. When it is missing, the hint turns red instead. */
    errorMessage?: ReactNode;
    /** Hides the required mark on the label even when the field is required. */
    isRequiredIndicatorHidden?: boolean;
    /** Extra classes for the row of date segments. */
    inputClassName?: string;
}

/** A typed date field (day, month and year segments) with a label, hint and error message. */
export const InputDate = ({
    label,
    hint,
    errorMessage,
    isRequiredIndicatorHidden,
    size = "md",
    placeholder,
    icon,
    shortcut,
    tooltip,
    ref,
    groupRef,
    className,
    iconClassName,
    inputClassName,
    wrapperClassName,
    tooltipClassName,
    ...fieldProps
}: InputProps) => (
    <DateField
        {...fieldProps}
        className={(state) => cx("group flex h-max w-full flex-col items-start justify-start gap-1.5", typeof className === "function" ? className(state) : className)}
    >
        {({ isInvalid, state }) => (
            <>
                {label && (
                    <Label isRequired={isRequiredIndicatorHidden ? false : state.isRequired} isInvalid={isInvalid}>
                        {label}
                    </Label>
                )}

                <InputDateBase
                    className={inputClassName}
                    ref={ref}
                    groupRef={groupRef}
                    size={size}
                    placeholder={placeholder}
                    icon={icon}
                    shortcut={shortcut}
                    tooltip={tooltip}
                    iconClassName={iconClassName}
                    wrapperClassName={wrapperClassName}
                    tooltipClassName={tooltipClassName}
                />

                <FieldHelp hint={hint} errorMessage={errorMessage} isInvalid={isInvalid} className={size === "sm" ? "text-xs" : undefined} />
            </>
        )}
    </DateField>
);
