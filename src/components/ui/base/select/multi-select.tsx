import type { FC, ReactNode, RefAttributes } from "react";
import { useContext, useMemo, useState } from "react";
import { useFilter } from "react-aria";
import type { SelectProps as AriaSelectProps, SelectState as AriaSelectState, Key, PopoverRenderProps, Selection } from "react-aria-components";
import {
    Autocomplete as AriaAutocomplete,
    Button as AriaButton,
    Input as AriaInput,
    ListBox as AriaListBox,
    Popover as AriaPopover,
    SearchField as AriaSearchField,
    Select as AriaSelect,
    SelectStateContext as AriaSelectStateContext,
    SelectValue as AriaSelectValue,
} from "react-aria-components";
import { Button } from "@/components/ui/base/buttons/button";
import { FieldHelp } from "@/components/ui/base/input/hint-text";
import { Label } from "@/components/ui/base/input/label";
import { FeaturedIcon } from "@/components/ui/foundations/featured-icon/featured-icon";
import { ChevronDown, Search } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { SelectFooter, SelectFooterSlot } from "./select-footer";
import { SelectItem } from "./select-item";
import {
    type CommonProps,
    LeadingIcon,
    SelectContext,
    type SelectFooterContent,
    type SelectItemType,
    fieldBox,
    getSelectableKeys,
    iconTint,
    sizes,
} from "./select-shared";

type MultiSelectSize = "sm" | "md" | "lg";

/** Per-size looks of the parts that only this component has: the search row, the list's height limit and the footer buttons. */
const PANEL: Record<MultiSelectSize, { searchBand: string; searchRow: string; searchText: string; listLimit: string; footerButton: "xs" | "sm" }> = {
    sm: {
        searchBand: "py-1",
        searchRow: "gap-2 px-3 py-2 *:data-icon:size-4 *:data-icon:stroke-[2.25px]",
        searchText: "text-sm",
        listLimit: "max-h-68",
        footerButton: "xs",
    },
    md: { searchBand: "py-0.5", searchRow: "gap-2 px-3 py-2 *:data-icon:size-5", searchText: "text-md", listLimit: "max-h-76", footerButton: "sm" },
    lg: { searchBand: "py-0.5", searchRow: "gap-2 px-3.5 py-2.5 *:data-icon:size-5", searchText: "text-md", listLimit: "max-h-92", footerButton: "sm" },
};

interface MultiSelectFooterProps {
    /**
     * Size of the two default buttons. Follows the surrounding `MultiSelect` when left out.
     * @default "md"
     */
    size?: "sm" | "md" | "lg";
    /** Called when the reset button is pressed. When left out, the button clears the selection. */
    onReset?: () => void;
    /** Called when the select all button is pressed. When left out, the button selects every option that is not disabled. */
    onSelectAll?: () => void;
    /** Your own footer actions. They take the place of the default "Reset" and "Select all" buttons. */
    children?: ReactNode;
    /** Extra classes for the footer row. */
    className?: string;
}

const MultiSelectFooter = ({ size, onReset, onSelectAll, children, className }: MultiSelectFooterProps) => {
    const inherited = useContext(SelectContext);
    const select = useContext(AriaSelectStateContext) as AriaSelectState<SelectItemType, "multiple"> | null;

    if (children) return <SelectFooter className={className}>{children}</SelectFooter>;

    const buttonSize = PANEL[size ?? inherited.size].footerButton;
    const clearAll = () => select?.setValue([]);
    const chooseAll = () => {
        if (select) select.setValue(getSelectableKeys(select));
    };

    return (
        <SelectFooter className={className}>
            <Button size={buttonSize} variant="secondary" onClick={onReset ?? clearAll}>
                Reset
            </Button>
            <Button size={buttonSize} variant="secondary" onClick={onSelectAll ?? chooseAll}>
                Select all
            </Button>
        </SelectFooter>
    );
};

interface MultiSelectEmptyStateProps {
    /**
     * Heading of the message.
     * @default "No results found"
     */
    title?: string;
    /**
     * Sentence under the heading.
     * @default "Please try a different search term."
     */
    description?: string;
    /** Called when the clear search button is pressed. The button is only shown when this is given. */
    onClearSearch?: () => void;
    /** Extra classes for the message block. */
    className?: string;
}

const MultiSelectEmptyState = ({
    title = "No results found",
    description = "Please try a different search term.",
    onClearSearch,
    className,
}: MultiSelectEmptyStateProps) => (
    <div className={cx("flex flex-col items-center gap-3 p-4", className)}>
        <FeaturedIcon icon={Search} size="sm" color="gray" variant="modern" />
        <div className="flex flex-col items-center gap-0.5 text-center text-sm">
            <p className="font-semibold text-primary">{title}</p>
            <p className="text-tertiary">{description}</p>
        </div>
        {onClearSearch && (
            <Button size="sm" variant="link" onClick={onClearSearch}>
                Clear search
            </Button>
        )}
    </div>
);

type OmittedSelectProps =
    | "children"
    | "items"
    | "className"
    | "selectionMode"
    | "value"
    | "defaultValue"
    | "onChange"
    | "selectedKey"
    | "defaultSelectedKey"
    | "onSelectionChange"
    | "placeholder";

interface MultiSelectProps extends Omit<AriaSelectProps<SelectItemType, "multiple">, OmittedSelectProps>, RefAttributes<HTMLDivElement>, CommonProps {
    /** The options, as data. Use together with a `children` function. */
    items?: SelectItemType[];
    /** The options: `MultiSelect.Item` elements, or a function that returns one for each entry of `items`. */
    children: ReactNode | ((item: SelectItemType) => ReactNode);
    /** The chosen keys, when you control the selection. `"all"` means every entry of `items` that is not disabled. */
    selectedKeys?: Selection;
    /** The keys chosen at first, when the component keeps its own selection. `"all"` means every entry of `items` that is not disabled. */
    defaultSelectedKeys?: Selection;
    /** Called with the new set of keys whenever the selection changes. */
    onSelectionChange?: (keys: Selection) => void;
    /** Extra classes for the dropdown. */
    popoverClassName?: string;
    /** Extra classes for the outermost element. */
    className?: string;
    /** Called when the default footer's reset button is pressed. When left out, the button clears the selection. */
    onReset?: () => void;
    /** Called when the default footer's select all button is pressed. When left out, the button selects every option that is not disabled. */
    onSelectAll?: () => void;
    /**
     * Shows the footer under the options.
     * @default true
     */
    isFooterVisible?: boolean;
    /** Your own footer, in place of the default "Reset" and "Select all" one. A function receives the select's React Aria state, for example to change the selection or close the dropdown. */
    footer?: SelectFooterContent<"multiple">;
    /**
     * Shows a search field above the options.
     * @default true
     */
    isSearchVisible?: boolean;
    /** Heading shown when the search matches nothing. */
    emptyStateTitle?: string;
    /** Sentence shown under that heading. */
    emptyStateDescription?: string;
    /** Builds the text that says how many options are chosen. By default it reads "3 selected". */
    selectedCountFormatter?: (count: number) => ReactNode;
    /** Quieter text shown after the count in the field. */
    supportingText?: ReactNode;
    /** Icon shown at the start of the field, before the placeholder or count. Works like the `icon` of `Select`. */
    icon?: FC | ReactNode;
}

/** React Aria's multiple Select wants an array of keys; our props speak `Selection`, which can also be the word "all". */
const selectionToKeys = (selection: Selection | undefined, items: SelectItemType[] | undefined): Key[] | undefined => {
    if (selection === undefined) return undefined;
    if (selection !== "all") return Array.from(selection);

    return (items ?? []).flatMap((item) => (item.isDisabled ? [] : [item.id]));
};

const dropdownMotion = ({ isEntering, isExiting }: PopoverRenderProps) => {
    if (isEntering) return "duration-150 ease-out animate-in fade-in placement-top:slide-in-from-bottom-0.5 placement-bottom:slide-in-from-top-0.5";
    if (isExiting) return "duration-100 ease-in animate-out fade-out placement-top:slide-out-to-bottom-0.5 placement-bottom:slide-out-to-top-0.5";
    return undefined;
};

const MultiSelectRoot = ({
    items,
    children,
    size = "md",
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
    isInvalid,
    isRequired,
    placeholder = "Select",
    label,
    hint,
    errorMessage,
    tooltip,
    isRequiredIndicatorHidden,
    popoverClassName,
    className,
    onReset,
    onSelectAll,
    isFooterVisible = true,
    footer,
    isSearchVisible = true,
    emptyStateTitle,
    emptyStateDescription,
    selectedCountFormatter,
    supportingText,
    icon,
    ...selectProps
}: MultiSelectProps) => {
    const { contains } = useFilter({ sensitivity: "base" });
    const [query, setQuery] = useState("");

    const controlledKeys = useMemo(() => selectionToKeys(selectedKeys, items), [selectedKeys, items]);
    // The starting selection matters only on the first render, so it is worked out once and kept.
    const [initialKeys] = useState(() => selectionToKeys(defaultSelectedKeys, items));

    const panel = PANEL[size];
    const text = sizes[size].text;

    const options = (
        <AriaListBox
            items={items}
            className={cx("overflow-y-auto py-1 outline-hidden", panel.listLimit)}
            renderEmptyState={() => (
                <MultiSelectEmptyState title={emptyStateTitle} description={emptyStateDescription} onClearSearch={query ? () => setQuery("") : undefined} />
            )}
        >
            {children}
        </AriaListBox>
    );

    return (
        <SelectContext.Provider value={{ size }}>
            <AriaSelect<SelectItemType, "multiple">
                {...selectProps}
                selectionMode="multiple"
                value={controlledKeys}
                defaultValue={initialKeys}
                onChange={(keys) => onSelectionChange?.(new Set(keys))}
                isInvalid={isInvalid}
                isRequired={isRequired}
                allowsEmptyCollection
                className={cx("flex flex-col gap-1.5", className)}
            >
                {label && (
                    <Label isRequired={isRequiredIndicatorHidden ? false : isRequired} isInvalid={isInvalid} tooltip={tooltip}>
                        {label}
                    </Label>
                )}

                <AriaButton
                    className={({ isFocusVisible, isPressed, isDisabled }) =>
                        cx("cursor-pointer transition", fieldBox({ isActive: isFocusVisible || isPressed, isDisabled, isInvalid }))
                    }
                >
                    <span className={cx("flex w-full items-center truncate text-left", sizes[size].root, iconTint)}>
                        <LeadingIcon icon={icon} />

                        <AriaSelectValue<SelectItemType> className="flex min-w-0 items-center truncate">
                            {({ selectedItems }) => {
                                const count = selectedItems.length;

                                if (count === 0) return <span className={cx("text-placeholder", text)}>{placeholder}</span>;

                                return (
                                    <span className={cx("flex items-center", sizes[size].textContainer)}>
                                        <span className={cx("font-medium text-primary", text)}>
                                            {selectedCountFormatter ? selectedCountFormatter(count) : `${count} selected`}
                                        </span>
                                        {supportingText && <span className={cx("text-tertiary", text)}>{supportingText}</span>}
                                    </span>
                                );
                            }}
                        </AriaSelectValue>

                        <ChevronDown
                            aria-hidden="true"
                            className={cx("ml-auto shrink-0 text-fg-quaternary", size === "lg" ? "size-5" : "size-4 stroke-[2.25px]")}
                        />
                    </span>
                </AriaButton>

                <AriaPopover
                    placement="bottom"
                    offset={4}
                    containerPadding={0}
                    className={(renderProps) =>
                        cx(
                            "flex w-(--trigger-width) origin-(--trigger-anchor-point) flex-col overflow-hidden rounded-lg bg-primary shadow-lg ring-1 ring-secondary_alt outline-hidden will-change-transform",
                            dropdownMotion(renderProps),
                            popoverClassName,
                        )
                    }
                >
                    {/*
                      The options go inside Autocomplete only when the search field is shown. Autocomplete sends
                      arrow-key navigation through its input, so with no input the list could not be navigated at all.
                    */}
                    {isSearchVisible ? (
                        <AriaAutocomplete filter={contains} inputValue={query} onInputChange={setQuery}>
                            <div className={cx("border-b border-secondary", panel.searchBand)}>
                                <AriaSearchField aria-label="Search" value={query} onChange={setQuery} autoFocus>
                                    <div className={cx("flex items-center", panel.searchRow)}>
                                        <Search data-icon aria-hidden="true" className="shrink-0 text-fg-quaternary" />
                                        <AriaInput
                                            placeholder="Search"
                                            className={cx(
                                                "w-full appearance-none bg-transparent text-primary caret-alpha-black/90 outline-hidden placeholder:text-placeholder",
                                                panel.searchText,
                                            )}
                                        />
                                    </div>
                                </AriaSearchField>
                            </div>

                            {options}
                        </AriaAutocomplete>
                    ) : (
                        options
                    )}

                    {isFooterVisible &&
                        (footer === undefined ? <MultiSelectFooter onReset={onReset} onSelectAll={onSelectAll} /> : <SelectFooterSlot footer={footer} />)}
                </AriaPopover>

                <FieldHelp hint={hint} errorMessage={errorMessage} isInvalid={isInvalid} className={size === "sm" ? "text-xs" : undefined} />
            </AriaSelect>
        </SelectContext.Provider>
    );
};

/** A dropdown for choosing several options, with an optional search field and a footer of bulk actions. */
const MultiSelect = Object.assign(MultiSelectRoot, { Item: SelectItem, Footer: MultiSelectFooter, EmptyState: MultiSelectEmptyState });

export { MultiSelect };
