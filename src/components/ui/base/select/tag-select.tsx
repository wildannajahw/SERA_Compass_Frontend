import type { FocusEventHandler, KeyboardEvent, PointerEventHandler, ReactNode, RefAttributes, RefObject } from "react";
import { createContext, useCallback, useContext, useRef } from "react";
import { FocusScope, useFilter, useFocusManager } from "react-aria";
import type {
    ComboBoxProps as AriaComboBoxProps,
    GroupProps as AriaGroupProps,
    ListBoxProps as AriaListBoxProps,
    Key,
    ListData,
    PressEvent,
} from "react-aria-components";
import {
    ComboBox as AriaComboBox,
    Group as AriaGroup,
    Input as AriaInput,
    ListBox as AriaListBox,
    ComboBoxStateContext,
    useListData,
} from "react-aria-components";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import type { IconComponentType } from "@/components/ui/base/badges/badge-types";
import { FieldHelp } from "@/components/ui/base/input/hint-text";
import { Label } from "@/components/ui/base/input/label";
import { Popover } from "@/components/ui/base/select/popover";
import { SelectContext, type SelectItemType, ShortcutHint, fieldBox, iconTint, sizes, useMatchedWidth } from "@/components/ui/base/select/select-shared";
import { TagCloseX } from "@/components/ui/base/tags/base-components/tag-close-x";
import { Search } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { SelectItem } from "./select-item";

interface TagSelectValueProps extends AriaGroupProps {
    /** Sets the field's height, padding and text size, and how compact the tags are. */
    size: "sm" | "md" | "lg";
    /** Shows the ⌘K hint at the end of the field on medium screens and wider, and keeps the text input from getting too narrow. */
    isShortcutVisible?: boolean;
    /** Whether the tags are disabled. It is not written to the DOM; the field takes its disabled look from the combo box around it. */
    isDisabled?: boolean;
    /** Text shown in the input while it is empty. */
    placeholder?: string;
    /** Extra classes for the box around the ⌘K hint. */
    shortcutClassName?: string;
    /** Icon shown at the start of the field. Pass `null` for no icon. */
    icon?: IconComponentType | null;
    /** Ref to the field box. `TagSelect` measures it so the dropdown can match its width. */
    ref?: RefObject<HTMLDivElement | null>;
    /** Called when focus enters the field. `TagSelect` uses it to measure the field before the dropdown opens. */
    onFocus?: FocusEventHandler;
    /** Called when the pointer enters the field. `TagSelect` uses it to measure the field before the dropdown opens. */
    onPointerEnter?: PointerEventHandler;
}

interface TagSelectShared {
    selectedKeys: Key[];
    selectedItems: ListData<SelectItemType>;
    onRemove: (keys: Set<Key>) => void;
    onInputChange: (value: string) => void;
    valueFormatter?: (item: SelectItemType) => string;
}

const noop = () => {};

/** Carries the chosen items and the way to remove one from `TagSelectBase` down to the tags in the field. */
const TagSelectContext = createContext<TagSelectShared>({
    selectedKeys: [],
    selectedItems: {} as ListData<SelectItemType>,
    onRemove: noop,
    onInputChange: noop,
});

interface TagSelectProps extends Omit<AriaComboBoxProps<SelectItemType>, "children" | "items">, RefAttributes<HTMLDivElement> {
    /** Helper text shown under the field. It takes the error look while the field is invalid. */
    hint?: string;
    /** Message shown under the field while it is invalid, together with the hint. When left out, the hint turns red instead. */
    errorMessage?: ReactNode;
    /** Label shown above the field. Nothing is shown when left out. */
    label?: string;
    /** Text for the help tooltip beside the label. Needs `label`. */
    tooltip?: string;
    /** Sets the height, padding and text size of the field, its tags and its dropdown. */
    size?: "sm" | "md" | "lg";
    /** Text shown in the input while it is empty. */
    placeholder?: string;
    /** Shows the ⌘K hint at the end of the field on medium screens and wider. */
    isShortcutVisible?: boolean;
    /** Every option on offer. The list narrows as the person types, and options already chosen are left out of it. */
    items?: SelectItemType[];
    /** Extra classes for the dropdown. */
    popoverClassName?: string;
    /** Extra classes for the box around the ⌘K hint. */
    shortcutClassName?: string;
    /** The list of chosen items, usually made with `useListData`. Choosing an option appends to it; removing a tag removes from it. */
    selectedItems: ListData<SelectItemType>;
    /**
     * Icon shown at the start of the field. Pass `null` for no icon.
     * @default Search
     */
    icon?: IconComponentType | null;
    /** The options: elements, or a function that returns one for each option still on offer. */
    children: AriaListBoxProps<SelectItemType>["children"];
    /** Called with an item's key after its tag is removed. */
    onItemCleared?: (key: Key) => void;
    /** Called with an item's key after it is added to the selection. */
    onItemInserted?: (key: Key) => void;
    /** Returns the text for a chosen item's tag. The item's `label` is used when left out. */
    valueFormatter?: (item: SelectItemType) => string;
}

/** Moves focus one step along the tags and the input, without wrapping round and including elements kept out of the tab order. */
const STEP = { wrap: false, tabbable: false } as const;

export const TagSelectBase = ({
    items,
    children,
    size = "sm",
    selectedItems,
    onItemCleared,
    onItemInserted,
    valueFormatter,
    isShortcutVisible,
    placeholder = "Search",
    icon,
    // A `name` is left off on purpose: the chosen items are not submitted through the text input.
    name: _name,
    className,
    ...comboBoxProps
}: TagSelectProps) => {
    const { contains } = useFilter({ sensitivity: "base" });
    const selectedKeys = selectedItems.items.map((item) => item.id);

    // An option stays on offer while it is not chosen yet and its label (or, failing that, its supporting text) matches what was typed.
    const isOnOffer = useCallback(
        (item: SelectItemType, typed: string) => !selectedKeys.includes(item.id) && contains(item.label || item.supportingText || "", typed),
        [contains, selectedKeys],
    );

    const offered = useListData({ initialItems: items, filter: isOnOffer });

    const removeFirstOf = useCallback(
        (keys: Set<Key>) => {
            const [key] = keys;
            if (!key) return;

            selectedItems.remove(key);
            onItemCleared?.(key);
        },
        [selectedItems, onItemCleared],
    );

    const addChosen = (key: Key | null) => {
        const item = key ? offered.getItem(key) : undefined;
        if (!key || !item) return;

        if (!selectedKeys.includes(key as string)) {
            selectedItems.append(item);
            onItemInserted?.(key);
        }

        offered.setFilterText("");
    };

    const narrow = (typed: string) => offered.setFilterText(typed);

    const fieldRef = useRef<HTMLDivElement>(null);
    const dropdown = useMatchedWidth(fieldRef);

    return (
        <TagSelectContext.Provider value={{ selectedKeys, selectedItems, onInputChange: narrow, onRemove: removeFirstOf, valueFormatter }}>
            <SelectContext.Provider value={{ size }}>
                <AriaComboBox
                    allowsEmptyCollection
                    menuTrigger="focus"
                    items={offered.items}
                    inputValue={offered.filterText}
                    onInputChange={narrow}
                    // The value is pinned to "nothing chosen" so that picking an option neither closes the list nor fills the input with its name.
                    value={null}
                    onChange={addChosen}
                    className={(renderProps) => cx("flex flex-col gap-1.5", typeof className === "function" ? className(renderProps) : className)}
                    {...comboBoxProps}
                >
                    {({ isRequired, isInvalid }) => (
                        <>
                            {comboBoxProps.label && (
                                <Label isRequired={isRequired} isInvalid={isInvalid} tooltip={comboBoxProps.tooltip}>
                                    {comboBoxProps.label}
                                </Label>
                            )}

                            <TagSelectTagsValue
                                ref={fieldRef}
                                size={size}
                                icon={icon}
                                placeholder={placeholder}
                                isShortcutVisible={isShortcutVisible}
                                onFocus={dropdown.measure}
                                onPointerEnter={dropdown.measure}
                            />

                            <Popover size={size} triggerRef={fieldRef} style={{ width: dropdown.width }} className={comboBoxProps.popoverClassName}>
                                <AriaListBox selectionMode="multiple" className="size-full outline-hidden">
                                    {children}
                                </AriaListBox>
                            </Popover>

                            <FieldHelp
                                hint={comboBoxProps.hint}
                                errorMessage={comboBoxProps.errorMessage}
                                isInvalid={isInvalid}
                                className={size === "sm" ? "text-xs" : undefined}
                            />
                        </>
                    )}
                </AriaComboBox>
            </SelectContext.Provider>
        </TagSelectContext.Provider>
    );
};

interface TagRowProps {
    size: "sm" | "md" | "lg";
    isDisabled?: boolean;
    isShortcutVisible?: boolean;
    shortcutClassName?: string;
    placeholder?: string;
}

/** The chosen items as removable tags, followed by the text input. Arrow keys walk between the tags and the input. */
const TagRow = ({ size, isDisabled, isShortcutVisible, shortcutClassName, placeholder }: TagRowProps) => {
    const focus = useFocusManager();
    const { selectedItems, onRemove, valueFormatter } = useContext(TagSelectContext);
    const comboBox = useContext(ComboBoxStateContext);
    const inputRef = useRef<HTMLInputElement>(null);

    const tags = selectedItems?.items ?? [];
    const isCompact = size === "sm";

    // From the input, Backspace or Left Arrow steps onto the last tag, but only when the caret has nowhere left to go.
    const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        const input = event.currentTarget;
        const caretAtStart = input.selectionStart === 0 && input.selectionEnd === 0;
        if (!caretAtStart && input.value !== "") return;

        if (event.key === "Backspace" || event.key === "ArrowLeft") focus?.focusPrevious(STEP);
        else if (event.key === "ArrowRight") focus?.focusNext(STEP);
    };

    // A click on an input that already has focus should still bring the list back.
    const onInputMouseDown = () => {
        if (comboBox && !comboBox.isOpen) comboBox.open();
    };

    const onTagKeyDown = (event: KeyboardEvent<HTMLButtonElement>, key: Key) => {
        // Tab leaves the tags for the input in the normal way.
        if (event.key === "Tab") return;

        event.preventDefault();

        switch (event.key) {
            case " ":
            case "Enter":
            case "Backspace":
                // Focus has to leave the tag before it disappears: forwards from the first tag, backwards from any other.
                if (tags[0]?.id === key) focus?.focusNext(STEP);
                else focus?.focusPrevious(STEP);
                onRemove(new Set([key]));
                break;
            case "ArrowLeft":
                focus?.focusPrevious(STEP);
                break;
            case "ArrowRight":
                focus?.focusNext(STEP);
                break;
            case "Escape":
                comboBox?.close();
                break;
        }
    };

    const onTagRemovePress = (event: PressEvent, key: Key) => {
        // The pressed button goes away with its tag, so focus is moved first: to the next tag, to the previous one
        // when the last tag is removed (as React Aria's TagGroup does), or to the input when no tag will be left.
        // Keyboard presses were already handled in onTagKeyDown.
        if (event.pointerType !== "keyboard") {
            if (tags.length === 1) inputRef.current?.focus();
            else if (tags[tags.length - 1]?.id === key) focus?.focusPrevious({ from: event.target, ...STEP });
            else focus?.focusNext({ from: event.target, ...STEP });
        }

        onRemove(new Set([key]));
    };

    return (
        <div className="relative flex w-full min-w-0 flex-1 flex-row flex-wrap items-center justify-start gap-1.5">
            {tags.map((item) => (
                <span
                    key={item.id}
                    className={cx("flex min-w-0 items-center rounded-md bg-primary ring-1 ring-primary ring-inset", isCompact ? "px-1 py-0.75" : "py-0.5 pr-1 pl-1.25")}
                >
                    <Avatar size="xs" alt={item.label} src={item.avatarUrl} className="size-4" />

                    <p className={cx("truncate font-medium whitespace-nowrap text-secondary select-none", isCompact ? "ml-1 text-xs" : "ml-1.25 text-sm")}>
                        {valueFormatter ? valueFormatter(item) : item.label}
                    </p>

                    <TagCloseX
                        // A combo box hands its trigger props (id, aria-haspopup, aria-expanded, onPress) to every button
                        // inside it. `slot={null}` turns that off, so the remove button is not announced as a second
                        // dropdown trigger. Tags are kept out of the tab order and reached from the input with the arrow keys.
                        slot={null}
                        excludeFromTabOrder
                        size={isCompact ? "sm" : "md"}
                        isDisabled={isDisabled}
                        className="ml-0.75"
                        onKeyDown={(event) => onTagKeyDown(event, item.id)}
                        onPress={(event) => onTagRemovePress(event, item.id)}
                    />
                </span>
            ))}

            <div className={cx("relative flex min-w-12 flex-1 flex-row items-center", tags.length > 0 && "ml-0.5", isShortcutVisible && "min-w-[30%]")}>
                <AriaInput
                    ref={inputRef}
                    placeholder={placeholder}
                    onKeyDown={onInputKeyDown}
                    onMouseDown={onInputMouseDown}
                    className={cx(
                        "w-full flex-[1_0_0] appearance-none bg-transparent text-ellipsis text-primary caret-alpha-black/90 outline-hidden placeholder:text-placeholder focus:outline-hidden disabled:cursor-not-allowed",
                        sizes[size].text,
                    )}
                />

                {isShortcutVisible && <ShortcutHint size={size} className={cx(shortcutClassName, sizes[size].shortcut)} isFlat={isDisabled} />}
            </div>
        </div>
    );
};

export const TagSelectTagsValue = ({
    size = "sm",
    isShortcutVisible,
    placeholder,
    shortcutClassName,
    icon: Icon = Search,
    // Taken out so it is not written to the DOM as an unknown attribute.
    isDisabled: _isDisabled,
    ...groupProps
}: TagSelectValueProps) => {
    const { selectedKeys } = useContext(TagSelectContext);
    const hasTags = selectedKeys.length > 0;

    return (
        <AriaGroup
            {...groupProps}
            className={({ isFocusWithin, isDisabled, isInvalid }) =>
                cx(
                    "transition",
                    fieldBox({ isActive: isFocusWithin, isDisabled, isInvalid }),
                    sizes[size].root,
                    iconTint,
                    // Tags are taller than a line of small text, so the small field gives up some padding to keep its height steady.
                    size === "sm" && hasTags && "py-1.5",
                )
            }
        >
            {({ isDisabled }) => (
                <>
                    {Icon && <Icon data-icon className="pointer-events-none" />}
                    <FocusScope contain={false} autoFocus={false} restoreFocus={false}>
                        <TagRow
                            size={size}
                            isDisabled={isDisabled}
                            isShortcutVisible={isShortcutVisible}
                            shortcutClassName={shortcutClassName}
                            placeholder={placeholder}
                        />
                    </FocusScope>
                </>
            )}
        </AriaGroup>
    );
};

/** A search field for choosing several options, each shown as a removable tag inside the field. */
const TagSelect = Object.assign(TagSelectBase, { Item: SelectItem });

export { TagSelect };
