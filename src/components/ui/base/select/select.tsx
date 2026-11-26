import type { FC, ReactNode, RefAttributes } from "react";
import type { SelectProps as AriaSelectProps } from "react-aria-components";
import { Button as AriaButton, ListBox as AriaListBox, Select as AriaSelect, SelectValue as AriaSelectValue } from "react-aria-components";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import { FieldHelp } from "@/components/ui/base/input/hint-text";
import { Label } from "@/components/ui/base/input/label";
import { ChevronDown } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { ComboBox } from "./combobox";
import { Popover } from "./popover";
import { SelectFooter, SelectFooterSlot } from "./select-footer";
import { SelectItem } from "./select-item";
import {
    type CommonProps,
    FieldSpinner,
    LeadingIcon,
    SelectContext,
    type SelectFooterContent,
    type SelectItemType,
    fieldBox,
    iconTint,
    sizes,
} from "./select-shared";

export { SelectContext, sizes, type CommonProps, type SelectItemType } from "./select-shared";

export interface SelectProps extends Omit<AriaSelectProps<SelectItemType>, "children" | "items">, RefAttributes<HTMLDivElement>, CommonProps {
    /** The options, as data. Use together with a `children` function, which is called once for each entry. */
    items?: SelectItemType[];
    /** Extra classes for the dropdown. */
    popoverClassName?: string;
    /** Icon shown at the start of the field when the chosen option has none of its own. A component or a ready-made element. */
    icon?: FC | ReactNode;
    /** The options: `Select.Item` elements, or a function that returns one for each entry of `items`. */
    children: ReactNode | ((item: SelectItemType) => ReactNode);
    /** Content fixed under the options, such as a `Select.Footer` with actions. A function receives the select's React Aria state, for example to change the value or close the dropdown. */
    footer?: SelectFooterContent<"single">;
    /** Swaps the chevron for a spinner while options load. The select can still be used. */
    isLoading?: boolean;
}

type TriggerSize = NonNullable<SelectProps["size"]>;

/** The mark at the end of the field: a spinner while loading, otherwise a chevron. Large fields get the larger mark. */
const TrailingMark = ({ size, isLoading }: { size: TriggerSize; isLoading?: boolean }) => {
    if (isLoading) return <FieldSpinner className={cx("ml-auto", size === "lg" ? "size-5" : "size-4")} />;

    return <ChevronDown aria-hidden="true" className={cx("ml-auto shrink-0 text-fg-quaternary", size === "lg" ? "size-5" : "size-4 stroke-[2.25px]")} />;
};

interface TriggerContentProps {
    /** The option currently chosen, if any. */
    chosen?: SelectItemType | null;
    /** The field's size. */
    size: TriggerSize;
    /** Text to show while nothing is chosen. */
    placeholder?: string;
    /** Icon to fall back on when the chosen option has none. */
    fallbackIcon?: FC | ReactNode;
}

/** What the closed field shows: the chosen option's avatar or icon, then its label and supporting text, or the placeholder. */
const TriggerContent = ({ chosen, size, placeholder, fallbackIcon }: TriggerContentProps) => {
    const text = sizes[size].text;

    return (
        <>
            {chosen?.avatarUrl ? (
                <Avatar size="xs" src={chosen.avatarUrl} alt={chosen.label} className={size === "sm" ? "size-5" : undefined} />
            ) : (
                <LeadingIcon icon={chosen?.icon || fallbackIcon} />
            )}

            {chosen ? (
                <section className={cx("flex w-full truncate", sizes[size].textContainer)}>
                    <p className={cx("truncate font-medium text-primary", text)}>{chosen.label}</p>
                    {chosen.supportingText && <p className={cx("text-tertiary", text)}>{chosen.supportingText}</p>}
                </section>
            ) : (
                <p className={cx("text-placeholder", text)}>{placeholder}</p>
            )}
        </>
    );
};

const SelectRoot = ({
    placeholder = "Select",
    icon,
    size = "md",
    children,
    items,
    label,
    hint,
    errorMessage,
    tooltip,
    isRequiredIndicatorHidden,
    className,
    footer,
    isLoading,
    ...selectProps
}: SelectProps) => {
    const hasFooter = footer !== undefined;

    return (
        <SelectContext.Provider value={{ size }}>
            <AriaSelect
                {...selectProps}
                className={(renderProps) => cx("flex flex-col gap-1.5", typeof className === "function" ? className(renderProps) : className)}
            >
                {({ isOpen, isFocused, isDisabled, isInvalid, isRequired }) => (
                    <>
                        {label && (
                            <Label isRequired={isRequiredIndicatorHidden ? false : isRequired} isInvalid={isInvalid} tooltip={tooltip}>
                                {label}
                            </Label>
                        )}

                        <AriaButton
                            aria-busy={isLoading || undefined}
                            className={cx("cursor-pointer transition", fieldBox({ isActive: isFocused || isOpen, isDisabled, isInvalid }))}
                        >
                            <AriaSelectValue<SelectItemType>
                                className={cx("flex h-max w-full items-center justify-start truncate text-left align-middle", sizes[size].root, iconTint)}
                            >
                                {({ selectedItems }) => (
                                    <>
                                        <TriggerContent chosen={selectedItems[0]} size={size} placeholder={placeholder} fallbackIcon={icon} />
                                        <TrailingMark size={size} isLoading={isLoading} />
                                    </>
                                )}
                            </AriaSelectValue>
                        </AriaButton>

                        {/* With a footer, the dropdown stops scrolling as a whole: the list scrolls and the footer stays put. */}
                        <Popover size={size} className={cx(hasFooter && "flex flex-col overflow-y-hidden py-0", selectProps.popoverClassName)}>
                            <AriaListBox items={items} className={cx("size-full outline-hidden", hasFooter && "min-h-0 flex-1 overflow-y-auto py-1")}>
                                {children}
                            </AriaListBox>

                            {hasFooter && <SelectFooterSlot footer={footer} />}
                        </Popover>

                        <FieldHelp hint={hint} errorMessage={errorMessage} isInvalid={isInvalid} className={size === "sm" ? "text-xs" : undefined} />
                    </>
                )}
            </AriaSelect>
        </SelectContext.Provider>
    );
};

/** A dropdown for choosing one option. `Select.Item` is an option, `Select.Footer` an action row, and `Select.ComboBox` the searchable variant. */
const Select = Object.assign(SelectRoot, { ComboBox, Item: SelectItem, Footer: SelectFooter });

export { Select };
