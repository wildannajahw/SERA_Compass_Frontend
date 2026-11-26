import { useContext } from "react";
import type { ListBoxItemProps as AriaListBoxItemProps, ListBoxItemRenderProps } from "react-aria-components";
import { ListBoxItem as AriaListBoxItem, Text as AriaText } from "react-aria-components";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import { CheckboxBase } from "@/components/ui/base/checkbox/checkbox";
import { Check } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import type { SelectItemType } from "./select-shared";
import { LeadingIcon, SelectContext, iconTint } from "./select-shared";

type RowSize = "sm" | "md" | "lg";

interface SelectItemProps extends Omit<AriaListBoxItemProps<SelectItemType>, "id">, SelectItemType {
    /** How a chosen option is marked: a tick, a checkbox, or nothing. */
    selectionIndicator?: "checkmark" | "checkbox" | "none";
    /** Which side of the row the mark sits on. A tick always sits on the right. */
    selectionIndicatorAlign?: "left" | "right";
}

/** Per-size looks of a row: its padding and icon size, text size, the gap between label and supporting text, the tick and the checkbox. */
const ROW: Record<RowSize, { box: string; text: string; textGap: string; tick: string; checkbox: "sm" | "md" }> = {
    sm: {
        box: "gap-2 p-2 pr-2.5 *:data-icon:size-4 *:data-icon:stroke-[2.25px]",
        text: "text-sm",
        textGap: "gap-x-1.5",
        tick: "size-4 stroke-[2.25px]",
        checkbox: "sm",
    },
    md: { box: "gap-2 p-2 pr-2.5 *:data-icon:size-5", text: "text-md", textGap: "gap-x-2", tick: "size-5", checkbox: "sm" },
    lg: { box: "gap-2 p-2.5 pl-2 *:data-icon:size-5", text: "text-md", textGap: "gap-x-2", tick: "size-5", checkbox: "md" },
};

/** One option in a `Select`, `ComboBox`, `MultiSelect` or `TagSelect` dropdown. */
export const SelectItem = ({
    label,
    id,
    value,
    avatarUrl,
    supportingText,
    isDisabled,
    icon,
    className,
    children,
    selectionIndicator = "checkmark",
    selectionIndicatorAlign = "right",
    ...itemProps
}: SelectItemProps) => {
    const { size } = useContext(SelectContext);
    const row = ROW[size];

    // The name used for type-ahead, filtering and the trigger: the label, or plain-text children.
    const name = label || (typeof children === "string" ? children : "");
    const spokenText = supportingText ? `${name} ${supportingText}` : name;

    const usesCheckbox = selectionIndicator === "checkbox";

    const renderCheckbox = (state: ListBoxItemRenderProps, side: "left" | "right") =>
        usesCheckbox && selectionIndicatorAlign === side ? (
            <CheckboxBase size={row.checkbox} isSelected={state.isSelected} isDisabled={state.isDisabled} className={side === "right" ? "ml-auto" : undefined} />
        ) : null;

    return (
        <AriaListBoxItem
            id={id}
            value={value ?? { id, label: name, avatarUrl, supportingText, isDisabled, icon }}
            textValue={spokenText}
            isDisabled={isDisabled}
            {...itemProps}
            className={(state) =>
                cx("w-full py-px outline-hidden", size === "sm" ? "px-1" : "px-1.5", typeof className === "function" ? className(state) : className)
            }
        >
            {(state) => {
                // A checkbox already shows that a row is chosen, so only tick-style and unmarked rows get the tinted background.
                const isTinted = state.isFocused || state.isHovered || (state.isSelected && !usesCheckbox);

                return (
                    <div
                        className={cx(
                            "flex items-center rounded-md outline-hidden select-none",
                            row.box,
                            iconTint,
                            isTinted && "bg-primary_hover",
                            state.isDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
                            state.isFocusVisible && "ring-2 ring-focus-ring ring-inset",
                        )}
                    >
                        {renderCheckbox(state, "left")}

                        {avatarUrl ? (
                            <Avatar aria-hidden="true" size="xs" src={avatarUrl} alt={label} className={size === "sm" ? "size-5" : undefined} />
                        ) : (
                            <LeadingIcon icon={icon} />
                        )}

                        <div className={cx("flex w-full min-w-0 flex-1 flex-wrap", row.textGap)}>
                            <AriaText slot="label" className={cx("truncate font-medium whitespace-nowrap text-primary", row.text)}>
                                {label || (typeof children === "function" ? children(state) : children)}
                            </AriaText>

                            {supportingText && (
                                <AriaText slot="description" className={cx("whitespace-nowrap text-tertiary", row.text)}>
                                    {supportingText}
                                </AriaText>
                            )}
                        </div>

                        {selectionIndicator === "checkmark" && state.isSelected && (
                            <Check aria-hidden="true" className={cx("ml-auto text-fg-brand-primary", row.tick)} />
                        )}

                        {renderCheckbox(state, "right")}
                    </div>
                );
            }}
        </AriaListBoxItem>
    );
};
