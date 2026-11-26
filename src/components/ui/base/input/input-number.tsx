import type { ComponentType, ReactNode, Ref } from "react";
import {
    Button as StepButton,
    type DateFieldProps,
    type DateValue,
    Group,
    Input as NativeInput,
    type InputProps as NativeInputProps,
    NumberField,
    type NumberFieldProps,
} from "react-aria-components";
import { ChevronDown, ChevronUp, Minus, Plus } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { Button } from "../buttons/button";
import { FieldHelp } from "./hint-text";
import { Label } from "./label";

type FieldSize = "sm" | "md" | "lg";
type StepDirection = "increment" | "decrement";

export interface InputNumberBaseProps extends NumberFieldProps {
    /**
     * Height, padding and text size of the input.
     * @default "md"
     */
    size?: FieldSize;
    /** Text shown while the input is empty. */
    placeholder?: string;
    /** Extra classes for the native input element. */
    inputClassName?: string;
    /** Extra classes for the box drawn around the input and its buttons. */
    wrapperClassName?: string;
    /** Ref to the native input element. */
    ref?: Ref<HTMLInputElement>;
    /** Ref to the box that holds the input and its step buttons. */
    groupRef?: Ref<HTMLDivElement>;
    /** Where the step buttons go: `vertical` stacks two small arrows at the end, `horizontal` puts minus and plus on either side. */
    orientation?: "horizontal" | "vertical";
}

const TEXT_SCALE: Record<FieldSize, string> = {
    sm: "px-3 py-2 text-sm",
    md: "px-3 py-2 text-md",
    lg: "px-3.5 py-2.5 text-md",
};

const BOX = "relative flex w-full flex-row items-stretch rounded-lg bg-primary shadow-xs outline-1 -outline-offset-1 outline-primary transition-all duration-100 ease-linear";
const FOCUS_EDGE = "outline-2 -outline-offset-2";
const FOCUS_EDGE_FROM_FIELD = "group-invalid:outline-2 group-invalid:-outline-offset-2";

interface BoxState {
    isFocusWithin: boolean;
    isDisabled: boolean;
    isInvalid: boolean;
}

/** The outline of the box, from its own state and (through `group-invalid`) from the field around it. */
const boxOutline = ({ isFocusWithin, isDisabled, isInvalid }: BoxState) => {
    const own = isInvalid ? (isFocusWithin ? `${FOCUS_EDGE} outline-error` : "outline-error_subtle") : isFocusWithin && !isDisabled ? `${FOCUS_EDGE} outline-brand` : "";
    const fromField = isFocusWithin ? `${FOCUS_EDGE_FROM_FIELD} group-invalid:outline-error` : "group-invalid:outline-error_subtle";
    return cx(own, fromField);
};

/** One of the two stacked arrows shown at the end of the box in the vertical layout. */
const ArrowStep = ({ direction, isLarge }: { direction: StepDirection; isLarge: boolean }) => {
    const Arrow: ComponentType<{ className?: string }> = direction === "increment" ? ChevronUp : ChevronDown;

    return (
        <StepButton
            slot={direction}
            className={cx(
                "flex flex-1 cursor-pointer items-center justify-center text-fg-quaternary outline-brand transition duration-100 ease-linear hover:bg-primary_hover hover:text-fg-quaternary_hover disabled:cursor-not-allowed disabled:opacity-50",
                direction === "decrement" && "border-t border-primary",
            )}
        >
            <Arrow className={isLarge ? "size-3.5 stroke-[2.57px]" : "size-3 stroke-3"} />
        </StepButton>
    );
};

/** The number box and its step buttons on their own. It must sit inside a React Aria `NumberField`. */
export const InputNumberBase = ({
    ref,
    groupRef,
    size = "md",
    orientation = "vertical",
    placeholder,
    isInvalid,
    isDisabled,
    wrapperClassName,
    inputClassName,
    // Not a DOM attribute: the surrounding NumberField already marks the input as required.
    isRequired: _isRequired,
    ...nativeProps
}: Omit<InputNumberBaseProps, "label" | "hint">) => {
    const isSideBySide = orientation === "horizontal";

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
                    boxOutline(state),
                    wrapperClassName,
                )
            }
        >
            {isSideBySide && <Button slot="decrement" size={size} variant="tertiary" iconLeading={Minus} className="static h-full rounded-r-none" />}

            <NativeInput
                {...(nativeProps as NativeInputProps)}
                ref={ref}
                placeholder={placeholder}
                className={cx(
                    "m-0 w-full bg-transparent text-primary ring-0 outline-hidden placeholder:text-placeholder autofill:rounded-lg autofill:text-primary disabled:cursor-not-allowed",
                    isSideBySide && "text-center",
                    TEXT_SCALE[size],
                    inputClassName,
                )}
            />

            {isSideBySide ? (
                <Button slot="increment" size={size} variant="tertiary" iconLeading={Plus} className="static h-full rounded-l-none" />
            ) : (
                <div className={cx("flex shrink-0 flex-col border-l border-primary", size === "lg" ? "w-7.5" : "w-7")}>
                    <ArrowStep direction="increment" isLarge={size === "lg"} />
                    <ArrowStep direction="decrement" isLarge={size === "lg"} />
                </div>
            )}
        </Group>
    );
};

interface InputProps extends InputNumberBaseProps, Pick<DateFieldProps<DateValue>, "granularity"> {
    /** Text of the label above the input. */
    label?: string;
    /** Help text under the input. */
    hint?: ReactNode;
    /** Error text shown under the hint while the field is invalid. When it is missing, the hint turns red instead. */
    errorMessage?: ReactNode;
    /** Hides the required mark on the label even when the field is required. */
    isRequiredIndicatorHidden?: boolean;
}

/** A number field with step buttons, a label, hint and error message. */
export const InputNumber = ({
    label,
    hint,
    errorMessage,
    isRequiredIndicatorHidden,
    size = "md",
    orientation = "vertical",
    placeholder,
    ref,
    groupRef,
    className,
    inputClassName,
    wrapperClassName,
    ...fieldProps
}: InputProps) => (
    <NumberField
        {...fieldProps}
        className={(state) => cx("group flex h-max w-full flex-col items-start justify-start gap-1.5", typeof className === "function" ? className(state) : className)}
    >
        {({ isInvalid, isRequired }) => (
            <>
                {label && (
                    <Label isRequired={isRequiredIndicatorHidden ? false : isRequired} isInvalid={isInvalid}>
                        {label}
                    </Label>
                )}

                <InputNumberBase
                    ref={ref}
                    groupRef={groupRef}
                    size={size}
                    orientation={orientation}
                    placeholder={placeholder}
                    inputClassName={inputClassName}
                    wrapperClassName={wrapperClassName}
                />

                <FieldHelp hint={hint} errorMessage={errorMessage} isInvalid={isInvalid} className={size === "sm" ? "text-xs" : undefined} />
            </>
        )}
    </NumberField>
);
