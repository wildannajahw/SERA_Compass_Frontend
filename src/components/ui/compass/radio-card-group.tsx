import type { FC, ReactNode } from "react";
import { Check } from "@/components/ui/icons";
import { FieldError, Label as AriaLabel, Radio, RadioGroup, Text } from "react-aria-components";
import { cx } from "@/utils/cx";

export interface RadioCardOption {
    /** The value submitted when this card is chosen. */
    id: string;
    title: ReactNode;
    /** One or two lines explaining the option. */
    description?: ReactNode;
    /** An icon at the start of the card. */
    icon?: FC<{ className?: string }>;
    /** Content on the right of the title row, e.g. a price ("$12 / month") or a Badge ("Popular"). */
    trailing?: ReactNode;
    isDisabled?: boolean;
}

export interface RadioCardGroupProps {
    /** Visible label for the group. Without it, pass `aria-label`. */
    label?: ReactNode;
    /** Help text under the label. */
    hint?: ReactNode;
    /** The choices. */
    items: RadioCardOption[];
    /** The chosen id (controlled). Pair with `onChange`. */
    value?: string;
    /** The chosen id on first render (uncontrolled). */
    defaultValue?: string;
    /** Called with the id of the card when a different one is chosen. */
    onChange?: (value: string) => void;
    /** Form field name, for native form submission. */
    name?: string;
    /** `vertical` (default) stacks cards; `horizontal` puts them in a row that wraps. */
    orientation?: "vertical" | "horizontal";
    /** `sm` for settings panels, `md` (default). */
    size?: "sm" | "md";
    /** `radio` (default) shows a radio circle; `check` shows a check mark only on the chosen card. */
    indicator?: "radio" | "check";
    /** Stops every card from being chosen and dims the group. */
    isDisabled?: boolean;
    /** Marks the group as required for form validation and screen readers. */
    isRequired?: boolean;
    /** Shows the group in its error state. Pair with `errorMessage`. */
    isInvalid?: boolean;
    /** Shown under the cards while the group is invalid. */
    errorMessage?: ReactNode;
    /** Names the group for screen readers when there is no visible `label`. */
    "aria-label"?: string;
    /** Extra classes for the group. */
    className?: string;
}

/** A single choice shown as large selectable cards: plans, roles, export formats. For short lists of plain labels, use RadioGroup. */
export const RadioCardGroup = ({
    label,
    hint,
    items,
    value,
    defaultValue,
    onChange,
    name,
    orientation = "vertical",
    size = "md",
    indicator = "radio",
    isDisabled,
    isRequired,
    isInvalid,
    errorMessage,
    "aria-label": ariaLabel,
    className,
}: RadioCardGroupProps) => {
    const sm = size === "sm";
    return (
        <RadioGroup
            value={value}
            defaultValue={defaultValue}
            onChange={onChange}
            name={name}
            isDisabled={isDisabled}
            isRequired={isRequired}
            isInvalid={isInvalid}
            aria-label={ariaLabel}
            className={cx("flex flex-col gap-1.5", className)}
        >
            {label && (
                <AriaLabel className="text-sm font-medium text-secondary">
                    {label}
                    {isRequired && <span className="text-brand-tertiary"> *</span>}
                </AriaLabel>
            )}
            {hint && (
                <Text slot="description" className="text-sm text-tertiary">
                    {hint}
                </Text>
            )}
            <div className={cx("mt-1.5 flex gap-3", orientation === "vertical" ? "flex-col" : "flex-row flex-wrap *:min-w-56 *:flex-1")}>
                {items.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Radio
                            key={item.id}
                            value={item.id}
                            isDisabled={item.isDisabled}
                            className={({ isSelected, isFocusVisible, isDisabled: disabled, isHovered }) =>
                                cx(
                                    "relative flex cursor-pointer items-start gap-3 rounded-xl bg-primary text-left ring-1 ring-secondary ring-inset outline-focus-ring transition duration-base",
                                    sm ? "p-3" : "p-4",
                                    isHovered && !isSelected && "ring-primary",
                                    isSelected && "bg-brand-primary_alt ring-2 ring-brand",
                                    isInvalid && !isSelected && "ring-error_subtle",
                                    isFocusVisible && "outline-2 outline-offset-2",
                                    disabled && "cursor-not-allowed opacity-50",
                                )
                            }
                        >
                            {({ isSelected }) => (
                                <>
                                    {Icon && (
                                        <span className={cx("flex shrink-0 items-center justify-center rounded-lg bg-secondary ring-1 ring-secondary ring-inset", sm ? "size-8" : "size-10")}>
                                            <Icon className={cx("text-fg-quaternary", sm ? "size-4" : "size-5")} aria-hidden="true" />
                                        </span>
                                    )}
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-start justify-between gap-3">
                                            <span className={cx("font-semibold", sm ? "text-sm" : "text-md", isSelected ? "text-brand-secondary" : "text-primary")}>{item.title}</span>
                                            {item.trailing && <span className="shrink-0 text-sm text-tertiary">{item.trailing}</span>}
                                        </span>
                                        {item.description && <span className={cx("mt-0.5 block text-tertiary", sm ? "text-xs" : "text-sm")}>{item.description}</span>}
                                    </span>
                                    {indicator === "radio" ? (
                                        <span
                                            aria-hidden
                                            className={cx(
                                                "flex size-4 shrink-0 items-center justify-center rounded-full ring-1 ring-inset",
                                                isSelected ? "bg-brand-solid ring-transparent" : "bg-primary ring-primary",
                                            )}
                                        >
                                            {isSelected && <span className="size-1.5 rounded-full bg-white" />}
                                        </span>
                                    ) : (
                                        <span aria-hidden className={cx("flex size-5 shrink-0 items-center justify-center rounded-full", isSelected ? "bg-brand-solid" : "invisible")}>
                                            <Check className="size-3 text-white" />
                                        </span>
                                    )}
                                </>
                            )}
                        </Radio>
                    );
                })}
            </div>
            {errorMessage && <FieldError className="text-sm text-error-primary">{errorMessage}</FieldError>}
        </RadioGroup>
    );
};
