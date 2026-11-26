import { type ComponentType, type HTMLAttributes, type ReactNode, type Ref, createContext, useContext, useState } from "react";
import {
    Button as PlainButton,
    Group,
    Input as NativeInput,
    type InputProps as NativeInputProps,
    TextField as FieldRoot,
    type TextFieldProps as FieldRootProps,
} from "react-aria-components";
import { FieldHelp } from "@/components/ui/base/input/hint-text";
import { Label } from "@/components/ui/base/input/label";
import { Tooltip, TooltipTrigger } from "@/components/ui/base/tooltip/tooltip";
import { CircleQuestionMark, Eye, EyeOff, Info } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

type FieldSize = "sm" | "md" | "lg";

export interface InputBaseProps extends Omit<NativeInputProps, "size"> {
    /** Help text shown in a tooltip from a help icon at the end of the input. */
    tooltip?: string;
    /** Shows the error look and makes room for the error icon. */
    isInvalid?: boolean;
    /** Dims the input box and shows the not-allowed cursor. */
    isDisabled?: boolean;
    /** Marks the native input as required. */
    isRequired?: boolean;
    /**
     * Height, padding and text size of the input.
     * @default "md"
     */
    size?: FieldSize;
    /** Text shown while the input is empty. */
    placeholder?: string;
    /** Extra classes for the leading icon. */
    iconClassName?: string;
    /** Extra classes for the native input element. */
    inputClassName?: string;
    /** Extra classes for the box drawn around the input. */
    wrapperClassName?: string;
    /** Extra classes for the help icon and the error icon. */
    tooltipClassName?: string;
    /** Keyboard shortcut badge at the end of the input. Pass the text to show, or `true` for "⌘K". */
    shortcut?: string | boolean;
    /** Ref to the native input element. */
    ref?: Ref<HTMLInputElement>;
    /** Ref to the box that holds the input, its icons and the shortcut badge. */
    groupRef?: Ref<HTMLDivElement>;
    /** Icon component shown at the start of the input. */
    icon?: ComponentType<HTMLAttributes<HTMLOrSVGElement>>;
}

type TextFieldContextProps = Partial<Pick<InputBaseProps, "size" | "wrapperClassName" | "inputClassName" | "iconClassName" | "tooltipClassName">>;

/** Lets a field root hand its size and class overrides to the `InputBase` inside it. */
const TextFieldContext = createContext<TextFieldContextProps>({});

/** Per-size measurements: text padding, the room reserved for adornments, and where the adornments sit. */
const METRICS: Record<FieldSize, { text: string; leadingRoom: string; trailingRoom: string; leading: string; trailing: string; shortcut: string }> = {
    sm: { text: "px-3 py-2 text-sm", leadingRoom: "pl-9", trailingRoom: "pr-9", leading: "left-3 size-4 stroke-[2.25px]", trailing: "right-3", shortcut: "pr-1.5" },
    md: { text: "px-3 py-2 text-md", leadingRoom: "pl-10", trailingRoom: "pr-9", leading: "left-3 size-5", trailing: "right-3", shortcut: "pr-2" },
    lg: {
        text: "px-3.5 py-2.5 text-md",
        leadingRoom: "pl-10.5",
        trailingRoom: "pr-9.5",
        leading: "left-3.5 size-5",
        trailing: "right-3.5",
        shortcut: "pr-2.5",
    },
};

const BOX =
    "group/input relative flex w-full flex-row place-content-center place-items-center rounded-lg bg-primary shadow-xs ring-1 ring-primary transition-shadow duration-100 ease-linear ring-inset";
const BOX_DISABLED_BY_FIELD = "group-disabled:cursor-not-allowed group-disabled:opacity-50";
const ADORNMENT_ICON = "size-4 stroke-[2.25px]";
const ADORNMENT_BUTTON = "absolute cursor-pointer text-fg-quaternary transition duration-100 ease-linear hover:text-fg-quaternary_hover focus:text-fg-quaternary_hover";

interface BoxState {
    isFocusWithin: boolean;
    isDisabled: boolean;
    isInvalid: boolean;
}

/**
 * The ring around the box. The box's own state is known in JS; the state of the field
 * around it (when there is one) is only known to CSS, hence the `group-invalid` twins.
 */
const boxRing = ({ isFocusWithin, isDisabled, isInvalid }: BoxState) => {
    const own = isInvalid ? (isFocusWithin ? "ring-2 ring-error" : "ring-error_subtle") : isFocusWithin && !isDisabled ? "ring-2 ring-brand" : "";
    const fromField = isFocusWithin ? "group-invalid:ring-2 group-invalid:ring-error" : "group-invalid:ring-error_subtle";
    return cx(own, fromField);
};

const ShortcutBadge = ({ shortcut, className }: { shortcut: string | true; className: string }) => (
    <div
        className={cx(
            "pointer-events-none absolute inset-y-0.5 right-0.5 z-10 hidden items-center rounded-r-[inherit] bg-linear-to-r from-transparent to-bg-primary to-40% pl-8 md:flex",
            className,
        )}
    >
        <span aria-hidden="true" className="pointer-events-none rounded px-1 py-px text-xs font-medium text-quaternary ring-1 ring-secondary select-none ring-inset">
            {shortcut === true ? "⌘K" : shortcut}
        </span>
    </div>
);

/** The input box on its own: no label, no hint. Use it inside `TextField`, `InputGroup` or a custom field. */
export const InputBase = ({
    ref,
    groupRef,
    size = "md",
    type = "text",
    icon: LeadingIcon,
    tooltip,
    shortcut,
    placeholder,
    isInvalid,
    isDisabled,
    isRequired,
    wrapperClassName,
    inputClassName,
    iconClassName,
    tooltipClassName,
    ...nativeProps
}: InputBaseProps) => {
    const field = useContext(TextFieldContext);
    const [isRevealed, setIsRevealed] = useState(false);

    const metrics = METRICS[field.size || size];
    const isPassword = type === "password";
    const trailingClasses = cx(metrics.trailing, field.tooltipClassName, tooltipClassName);

    return (
        <Group
            ref={groupRef}
            isDisabled={isDisabled}
            isInvalid={isInvalid}
            className={(state) =>
                cx(BOX, state.isDisabled && "cursor-not-allowed opacity-50", BOX_DISABLED_BY_FIELD, boxRing(state), field.wrapperClassName, wrapperClassName)
            }
        >
            {LeadingIcon && <LeadingIcon className={cx("pointer-events-none absolute text-fg-quaternary", metrics.leading, field.iconClassName, iconClassName)} />}

            <NativeInput
                {...(nativeProps as NativeInputProps)}
                ref={ref}
                type={isPassword && isRevealed ? "text" : type}
                required={isRequired}
                placeholder={placeholder}
                className={cx(
                    "m-0 w-full bg-transparent text-primary ring-0 outline-hidden placeholder:text-placeholder autofill:rounded-lg autofill:text-primary disabled:cursor-not-allowed",
                    metrics.text,
                    LeadingIcon && metrics.leadingRoom,
                    (tooltip || isInvalid) && metrics.trailingRoom,
                    field.inputClassName,
                    inputClassName,
                )}
            />

            {isPassword ? (
                <PlainButton
                    aria-label="Toggle password visibility"
                    onPress={() => setIsRevealed((shown) => !shown)}
                    className={cx(ADORNMENT_BUTTON, "flex items-center justify-center focus:outline-hidden", metrics.trailing)}
                >
                    {isRevealed ? <EyeOff className={ADORNMENT_ICON} /> : <Eye className={ADORNMENT_ICON} />}
                </PlainButton>
            ) : (
                <>
                    {tooltip && (
                        <Tooltip title={tooltip} placement="top">
                            <TooltipTrigger className={cx(ADORNMENT_BUTTON, "group-invalid/input:hidden", trailingClasses)}>
                                <CircleQuestionMark className={ADORNMENT_ICON} />
                            </TooltipTrigger>
                        </Tooltip>
                    )}

                    {/* Always rendered; CSS reveals it when the box or the field around it is invalid. */}
                    <Info className={cx("pointer-events-none absolute hidden text-fg-error-secondary group-invalid/input:block", ADORNMENT_ICON, trailingClasses)} />
                </>
            )}

            {shortcut ? <ShortcutBadge shortcut={shortcut} className={metrics.shortcut} /> : null}
        </Group>
    );
};

InputBase.displayName = "InputBase";

export interface TextFieldProps extends FieldRootProps, TextFieldContextProps {}

/** The field root: it wires label, input, hint and error together and tells the `InputBase` inside which size to use. */
export const TextField = ({ size = "md", className, inputClassName, wrapperClassName, iconClassName, tooltipClassName, ...rest }: TextFieldProps) => (
    <TextFieldContext.Provider value={{ size, inputClassName, wrapperClassName, iconClassName, tooltipClassName }}>
        <FieldRoot
            {...rest}
            data-input-wrapper
            data-input-size={size}
            className={(state) =>
                cx("group flex h-max w-full flex-col items-start justify-start gap-1.5", typeof className === "function" ? className(state) : className)
            }
        />
    </TextFieldContext.Provider>
);

TextField.displayName = "TextField";

export interface InputProps
    extends
        FieldRootProps,
        Pick<
            InputBaseProps,
            | "ref"
            | "placeholder"
            | "icon"
            | "shortcut"
            | "tooltip"
            | "groupRef"
            | "size"
            | "wrapperClassName"
            | "inputClassName"
            | "iconClassName"
            | "tooltipClassName"
        > {
    /** Text of the label above the input. */
    label?: string;
    /** Help text under the input. */
    hint?: ReactNode;
    /** Error text shown under the hint while the field is invalid. When it is missing, the hint turns red instead. */
    errorMessage?: ReactNode;
    /** Hides the required mark on the label even when the field is required. */
    isRequiredIndicatorHidden?: boolean;
}

/** A single-line text field with a label, hint and error message. */
export const Input = ({
    label,
    hint,
    errorMessage,
    isRequiredIndicatorHidden,
    size = "md",
    type = "text",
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
    <TextField aria-label={label ? undefined : placeholder} {...fieldProps} size={size} className={className}>
        {({ isRequired, isInvalid }) => (
            <>
                {label && (
                    <Label isRequired={isRequiredIndicatorHidden ? false : isRequired} isInvalid={isInvalid}>
                        {label}
                    </Label>
                )}

                <InputBase
                    ref={ref}
                    groupRef={groupRef}
                    size={size}
                    type={type}
                    placeholder={placeholder}
                    icon={icon}
                    shortcut={shortcut}
                    tooltip={tooltip}
                    iconClassName={iconClassName}
                    inputClassName={inputClassName}
                    wrapperClassName={wrapperClassName}
                    tooltipClassName={tooltipClassName}
                />

                <FieldHelp hint={hint} errorMessage={errorMessage} isInvalid={isInvalid} />
            </>
        )}
    </TextField>
);

Input.displayName = "Input";
