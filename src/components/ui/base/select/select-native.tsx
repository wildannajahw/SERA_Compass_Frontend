import { type SelectHTMLAttributes, useId } from "react";
import { HintText } from "@/components/ui/base/input/hint-text";
import { Label } from "@/components/ui/base/input/label";
import { ChevronDown } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

interface NativeSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
    /** Label shown above the select and tied to it for assistive technology. */
    label?: string;
    /** Helper text shown under the select and announced as its description. */
    hint?: string;
    /** Extra classes for the `select` element itself. `className` goes on the wrapper around it. */
    selectClassName?: string;
    /** Sets the padding, text size and chevron size. Has no effect inside an `InputGroup`, which sizes the select itself. */
    size?: "sm" | "md" | "lg";
    /** The choices. Each one becomes an `option` that shows `label` and submits `value`. */
    options: { label: string; value: string; disabled?: boolean }[];
}

type NativeSize = NonNullable<NativeSelectProps["size"]>;

/** Standalone looks, per size. */
const FIELD: Record<NativeSize, string> = { sm: "py-2 pl-3 text-sm", md: "py-2 pl-3 text-md", lg: "py-2.5 px-3.5 text-md" };
const CHEVRON: Record<NativeSize, string> = { sm: "right-2.5 size-4 stroke-[2.25px]", md: "right-3 size-4 stroke-[2.25px]", lg: "right-3 size-5" };

/**
 * Looks when the select is an add-on inside an `InputGroup` (the group marks itself with `data-input-wrapper`
 * and tells its children whether they lead or trail, and the size of the input they sit next to).
 */
const GROUPED_FIELD = [
    // Blend into the group: no surface, shadow or ring of its own, quieter text.
    "in-data-input-wrapper:flex in-data-input-wrapper:h-full in-data-input-wrapper:gap-1 in-data-input-wrapper:bg-inherit in-data-input-wrapper:px-3 in-data-input-wrapper:py-2 in-data-input-wrapper:font-normal in-data-input-wrapper:text-tertiary in-data-input-wrapper:shadow-none in-data-input-wrapper:ring-transparent in-data-input-wrapper:in-data-[size=sm]:text-sm",
    // A disabled group disables the add-on too.
    "in-data-input-wrapper:group-disabled:pointer-events-none in-data-input-wrapper:group-disabled:cursor-not-allowed in-data-input-wrapper:group-disabled:bg-transparent",
    // Square off the side that touches the input, and follow the input's size.
    "in-data-input-wrapper:in-data-leading:rounded-r-none in-data-input-wrapper:in-data-trailing:rounded-l-none in-data-input-wrapper:in-data-[input-size=lg]:py-2.5 in-data-input-wrapper:in-data-[input-size=md]:py-2 in-data-input-wrapper:in-data-[input-size=md]:pl-3 in-data-input-wrapper:in-data-[input-size=sm]:text-sm",
    // Before the input.
    "in-data-input-wrapper:in-data-leading:pr-4.5 in-data-input-wrapper:in-data-leading:in-data-[input-size=lg]:pl-3.5 in-data-input-wrapper:in-data-leading:in-data-[input-size=md]:pr-4.5 in-data-input-wrapper:in-data-leading:in-data-[input-size=md]:pl-3 in-data-input-wrapper:in-data-leading:in-data-[input-size=sm]:pr-3.5",
    // After the input: leave room for the chevron.
    "in-data-input-wrapper:in-data-trailing:in-data-[input-size=lg]:pr-8 in-data-input-wrapper:in-data-trailing:in-data-[input-size=md]:pr-7.5 in-data-input-wrapper:in-data-trailing:in-data-[input-size=sm]:pr-6.5",
];

const GROUPED_CHEVRON = [
    "in-data-input-wrapper:right-0 in-data-input-wrapper:size-4 in-data-input-wrapper:stroke-[2.625px]",
    "in-data-input-wrapper:in-data-trailing:in-data-[input-size=md]:right-3 in-data-input-wrapper:in-data-trailing:in-data-[input-size=sm]:right-3",
];

/** The browser's own select, styled to match Compass fields. Best on touch devices and for long plain lists. */
export const NativeSelect = ({ label, hint, options, className, selectClassName, size = "md", ...selectProps }: NativeSelectProps) => {
    const uid = useId();
    const fieldId = `select-native-${uid}`;
    const labelId = `${fieldId}-label`;
    const hintId = `select-native-hint-${uid}`;

    return (
        <div className={cx("w-full in-data-input-wrapper:w-max", className)}>
            {label && (
                <Label htmlFor={fieldId} id={labelId} className="mb-1.5">
                    {label}
                </Label>
            )}

            <div className="relative grid w-full items-center">
                <select
                    {...selectProps}
                    id={fieldId}
                    aria-labelledby={label ? labelId : selectProps["aria-labelledby"]}
                    aria-describedby={hint ? hintId : selectProps["aria-describedby"]}
                    className={cx(
                        "appearance-none rounded-lg bg-primary font-medium text-primary shadow-xs ring-1 ring-primary outline-hidden transition duration-100 ease-linear ring-inset placeholder:text-fg-quaternary focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-50",
                        FIELD[size],
                        GROUPED_FIELD,
                        selectClassName,
                    )}
                >
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>

                <ChevronDown aria-hidden="true" className={cx("pointer-events-none absolute text-fg-quaternary", CHEVRON[size], GROUPED_CHEVRON)} />
            </div>

            {hint && (
                <HintText id={hintId} className="mt-2">
                    {hint}
                </HintText>
            )}
        </div>
    );
};
