import type { FC, FocusEventHandler, PointerEventHandler, ReactNode, Ref, RefAttributes } from "react";
import { isValidElement, useContext, useRef } from "react";
import type { ComboBoxProps as AriaComboBoxProps, GroupProps as AriaGroupProps, ListBoxProps as AriaListBoxProps } from "react-aria-components";
import { ComboBox as AriaComboBox, Group as AriaGroup, Input as AriaInput, ListBox as AriaListBox, ComboBoxStateContext } from "react-aria-components";
import { FieldHelp } from "@/components/ui/base/input/hint-text";
import { Label } from "@/components/ui/base/input/label";
import { Popover } from "@/components/ui/base/select/popover";
import {
    type CommonProps,
    FieldSpinner,
    LeadingIcon,
    SelectContext,
    type SelectItemType,
    ShortcutHint,
    fieldBox,
    iconTint,
    sizes,
    useMatchedWidth,
} from "@/components/ui/base/select/select-shared";
import { Search } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { isReactComponent } from "@/utils/is-react-component";

interface ComboBoxProps extends Omit<AriaComboBoxProps<SelectItemType>, "children" | "items">, RefAttributes<HTMLDivElement>, CommonProps {
    /** Shows a ⌘K key hint at the end of the field. The hint is hidden on small screens. */
    isShortcutVisible?: boolean;
    /** The options, as data. Use together with a `children` function, which is called once for each entry. */
    items?: SelectItemType[];
    /** Extra classes for the dropdown, which is as wide as the field. */
    popoverClassName?: string;
    /** Extra classes for the box around the ⌘K hint, for example to change its fade or spacing. */
    shortcutClassName?: string;
    /** Icon shown at the start of the field. A search icon is used when left out. */
    icon?: FC | ReactNode;
    /** The options: `Select.Item` elements, or a function that returns one for each entry of `items`. */
    children: AriaListBoxProps<SelectItemType>["children"];
    /** Shows a spinner at the end of the field while results load, for example during a server search. */
    isLoading?: boolean;
}

interface ComboBoxFieldProps extends AriaGroupProps {
    /** Sets the field's padding, text size and icon size. */
    size: "sm" | "md" | "lg";
    /** Shows the ⌘K key hint at the end of the field. */
    shortcut: boolean;
    /** Text shown while the input is empty. */
    placeholder?: string;
    /** Extra classes for the box around the ⌘K hint. */
    shortcutClassName?: string;
    /** Icon shown before the input. A search icon is used when left out. */
    icon?: FC | ReactNode;
    /** Makes a click on the input open the dropdown, even when the input already has focus. */
    opensOnClick?: boolean;
    /** Called when focus enters the field, so the dropdown width can be measured again. */
    onFocus?: FocusEventHandler;
    /** Called when the pointer enters the field, so the dropdown width can be measured again. */
    onPointerEnter?: PointerEventHandler;
    /** Ref to the field box. The dropdown is anchored to it and takes its width. */
    ref?: Ref<HTMLDivElement>;
    /** Shows a spinner at the end of the field and hides the key hint. */
    isLoading?: boolean;
}

/**
 * Splits the typed text into the part to show in the primary colour and the part to show in the quieter one.
 * After an option with supporting text is chosen, the input holds "label supporting text"; the supporting part is dimmed.
 */
const splitDisplayText = (typed: string, supportingText?: string): [string, string] => {
    const at = supportingText ? typed.indexOf(supportingText) : -1;

    return at > 0 ? [typed.slice(0, at), typed.slice(at)] : [typed, ""];
};

const ComboBoxField = ({ size, shortcut, placeholder, shortcutClassName, icon, opensOnClick, isLoading, ref, ...groupProps }: ComboBoxFieldProps) => {
    const comboBox = useContext(ComboBoxStateContext);
    const typed = comboBox?.inputValue ?? "";
    const chosen = comboBox?.selectedItem?.value as SelectItemType | null | undefined;
    const [strong, quiet] = splitDisplayText(typed, chosen?.supportingText);
    const text = sizes[size].text;

    // React Aria opens the list when the input gains focus. A click on an input that already has focus
    // (after choosing an option or pressing Escape) would otherwise do nothing.
    const reopen = () => {
        if (comboBox && !comboBox.isOpen) comboBox.open(null, "focus");
    };

    return (
        <AriaGroup
            ref={ref}
            {...groupProps}
            aria-busy={isLoading || undefined}
            className={({ isFocusWithin, isDisabled, isInvalid }) =>
                cx("transition-shadow", fieldBox({ isActive: isFocusWithin, isDisabled, isInvalid }), sizes[size].root, iconTint)
            }
        >
            {isReactComponent(icon) || isValidElement(icon) ? (
                <LeadingIcon icon={icon} className="pointer-events-none" />
            ) : (
                <Search data-icon aria-hidden="true" className="pointer-events-none" />
            )}

            {/* The input's own text is transparent; the two-tone copy underneath is what people see. */}
            <div className="relative flex w-full items-center">
                {typed && (
                    <span aria-hidden="true" className={cx("absolute top-1/2 z-0 inline-flex w-full -translate-y-1/2 truncate", sizes[size].textContainer)}>
                        <p className={cx("font-medium text-primary", text)}>{strong}</p>
                        {quiet && <p className={cx("-ml-0.75 text-tertiary", text)}>{quiet}</p>}
                    </span>
                )}

                <AriaInput
                    placeholder={placeholder}
                    onClick={opensOnClick ? reopen : undefined}
                    className={cx(
                        "z-10 w-full appearance-none bg-transparent text-transparent caret-alpha-black/90 placeholder:text-placeholder focus:outline-hidden disabled:cursor-not-allowed",
                        text,
                    )}
                />
            </div>

            {isLoading ? <FieldSpinner className={size === "lg" ? "size-5" : "size-4"} /> : shortcut && <ShortcutHint size={size} className={shortcutClassName} />}
        </AriaGroup>
    );
};

/** A text field that filters a list of options as you type and lets you choose one. */
export const ComboBox = ({
    placeholder = "Search",
    isShortcutVisible = true,
    size = "md",
    children,
    items,
    shortcutClassName,
    icon,
    isRequiredIndicatorHidden,
    menuTrigger = "focus",
    isLoading,
    label,
    hint,
    errorMessage,
    tooltip,
    popoverClassName,
    ...comboBoxProps
}: ComboBoxProps) => {
    const fieldRef = useRef<HTMLDivElement>(null);
    const dropdown = useMatchedWidth(fieldRef);

    return (
        <SelectContext.Provider value={{ size }}>
            <AriaComboBox menuTrigger={menuTrigger} {...comboBoxProps}>
                {({ isRequired, isInvalid }) => (
                    <div className="flex flex-col gap-1.5">
                        {label && (
                            <Label isRequired={isRequiredIndicatorHidden ? false : isRequired} isInvalid={isInvalid} tooltip={tooltip}>
                                {label}
                            </Label>
                        )}

                        <ComboBoxField
                            ref={fieldRef}
                            size={size}
                            icon={icon}
                            placeholder={placeholder}
                            shortcut={isShortcutVisible}
                            shortcutClassName={shortcutClassName}
                            isLoading={isLoading}
                            opensOnClick={menuTrigger === "focus" && !comboBoxProps.isReadOnly}
                            onFocus={dropdown.measure}
                            onPointerEnter={dropdown.measure}
                        />

                        <Popover size={size} triggerRef={fieldRef} style={{ width: dropdown.width }} className={popoverClassName}>
                            <AriaListBox items={items} className="size-full outline-hidden">
                                {children}
                            </AriaListBox>
                        </Popover>

                        <FieldHelp hint={hint} errorMessage={errorMessage} isInvalid={isInvalid} className={size === "sm" ? "text-xs" : undefined} />
                    </div>
                )}
            </AriaComboBox>
        </SelectContext.Provider>
    );
};
