import { useId, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useControlledState } from "@react-stately/utils";
import { Check, ChevronDown, Search, User } from "@/components/ui/icons";
import {
    Autocomplete as AriaAutocomplete,
    Button as AriaButton,
    Dialog as AriaDialog,
    DialogTrigger as AriaDialogTrigger,
    Input as AriaInput,
    ListBox as AriaListBox,
    ListBoxItem as AriaListBoxItem,
    Popover as AriaPopover,
    SearchField as AriaSearchField,
    useFilter,
} from "react-aria-components";
import type { Selection } from "react-aria-components";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import { cx } from "@/utils/cx";
import { focusRing } from "./focus";

export interface UserPickerUser {
    id: string;
    name: string;
    avatarUrl?: string;
    /** Shown when there is no photo. Defaults to the first letters of the name. */
    initials?: string;
    /** A second line in the list, such as an email address or a role. Search matches it too. */
    description?: string;
    /** Shows the person in the list but stops them being picked, e.g. someone without access. */
    isDisabled?: boolean;
}

export interface UserPickerProps {
    /** What is being picked, e.g. "Assignee". Shown above the field and used to name it for screen readers. */
    label: string;
    /** Hides the visible label, e.g. in a table row or on a card. The label still names the field for screen readers. */
    isLabelHidden?: boolean;
    /** The people who can be picked. */
    users: UserPickerUser[];
    /** The `id`s of the picked people (controlled). With `selectionMode="single"` it holds one id or none. */
    value?: string[];
    /** The `id`s picked to begin with, when the picker keeps the value itself. */
    defaultValue?: string[];
    /** Called with the `id`s of the picked people when the choice changes. An empty array means no one. */
    onChange?: (value: string[]) => void;
    /** `single` (default) picks one person and closes; `multiple` picks several and stays open. */
    selectionMode?: "single" | "multiple";
    /** How the closed picker looks: `field` (default) is a bordered field with the name; `plain` has no border, for detail panels; `avatar` shows only the pictures, for cards and table rows. */
    variant?: "field" | "plain" | "avatar";
    /** `md` (default) or `sm`. */
    size?: "sm" | "md";
    /** Shown when no one is picked, and as the option that clears a single choice. Default "Unassigned". */
    placeholder?: string;
    /** The `id` of the person using the app. They are listed first and marked "You", so assigning to yourself is one step. */
    currentUserId?: string;
    /** With `selectionMode="single"`, whether the choice can be cleared with the placeholder option. Default true. */
    allowsEmpty?: boolean;
    /** With `selectionMode="multiple"`, the most pictures shown before the rest collapse into "+2". Default 3. */
    maxAvatars?: number;
    /** Called as the person types in the search field, for loading matches from a server. The list still filters what it has. */
    onSearchChange?: (text: string) => void;
    /** Shows "Loading people…" in the list while `users` is being fetched. */
    isLoading?: boolean;
    /** Help text under the field. */
    hint?: ReactNode;
    /** Shows who is picked with no way to change it. */
    isReadOnly?: boolean;
    /** Dims the picker and stops it opening. */
    isDisabled?: boolean;
    className?: string;
}

const NONE = "__none__";

const initialsOf = (name: string) =>
    name
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

// Hidden from screen readers: the name is always next to it or in the label, and the initials would be read as extra letters.
const UserAvatar = ({ user, sm }: { user: UserPickerUser; sm?: boolean }) => (
    <span aria-hidden="true" className="flex shrink-0">
        <Avatar size="xs" src={user.avatarUrl} alt="" initials={user.initials ?? initialsOf(user.name)} className={cx(sm && "size-5")} />
    </span>
);

/** The dashed circle that stands for "no one". */
const EmptyAvatar = ({ sm }: { sm?: boolean }) => (
    <span aria-hidden="true" className={cx("flex shrink-0 items-center justify-center rounded-full border border-dashed border-primary text-fg-quaternary", sm ? "size-5" : "size-6")}>
        <User className={sm ? "size-3" : "size-3.5"} />
    </span>
);

/** Picks one or more people from a searchable list, showing their pictures: an assignee, a reviewer, a set of watchers. */
export const UserPicker = ({
    label,
    isLabelHidden,
    users,
    value: valueProp,
    defaultValue,
    onChange,
    selectionMode = "single",
    variant = "field",
    size = "md",
    placeholder = "Unassigned",
    currentUserId,
    allowsEmpty = true,
    maxAvatars = 3,
    onSearchChange,
    isLoading,
    hint,
    isReadOnly,
    isDisabled,
    className,
}: UserPickerProps) => {
    const [value, setValue] = useControlledState<string[]>(valueProp, defaultValue ?? [], onChange);
    const [isOpen, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const { contains } = useFilter({ sensitivity: "base" });
    const id = useId();
    const sm = size === "sm";
    const single = selectionMode === "single";
    const avatarOnly = variant === "avatar";

    // The person using the app comes first; everyone else keeps the order given.
    const sorted = useMemo(() => [...users].sort((a, b) => Number(b.id === currentUserId) - Number(a.id === currentUserId)), [users, currentUserId]);
    const picked = useMemo(() => value.map((v) => users.find((u) => u.id === v)).filter((u): u is UserPickerUser => !!u), [users, value]);
    const names = picked.length === 0 ? placeholder : picked.length === 1 ? picked[0].name : `${picked.length} people`;
    const fullNames = picked.length === 0 ? placeholder : picked.map((u) => u.name).join(", ");

    const setSearchText = (text: string) => {
        setSearch(text);
        onSearchChange?.(text);
    };
    const onOpenChange = (open: boolean) => {
        setOpen(open);
        if (!open && search) setSearchText("");
    };
    const onSelectionChange = (keys: Selection) => {
        if (keys === "all") return;
        const ids = [...keys].map(String).filter((k) => k !== NONE);
        if (single) {
            setValue(ids.slice(-1));
            onOpenChange(false);
        } else {
            // Keep the order people were picked in.
            setValue([...value.filter((v) => ids.includes(v)), ...ids.filter((v) => !value.includes(v))]);
        }
    };

    const shown = picked.slice(0, single ? 1 : maxAvatars);
    const extra = picked.length - shown.length;
    const summary = (
        <>
            {picked.length === 0 ? (
                <EmptyAvatar sm={sm} />
            ) : (
                <span title={avatarOnly ? fullNames : undefined} className="flex shrink-0 -space-x-1">
                    {shown.map((u) => (
                        <span key={u.id} className="flex rounded-full ring-2 ring-bg-primary">
                            <UserAvatar user={u} sm={sm} />
                        </span>
                    ))}
                    {extra > 0 && (
                        <span className={cx("flex items-center justify-center rounded-full bg-tertiary px-1 text-xs font-semibold text-tertiary ring-2 ring-bg-primary", sm ? "h-5 min-w-5" : "h-6 min-w-6")}>
                            +{extra}
                        </span>
                    )}
                </span>
            )}
            {!avatarOnly && <span className={cx("min-w-0 flex-1 truncate", picked.length === 0 ? "text-placeholder" : "font-medium text-primary")}>{names}</span>}
        </>
    );

    const box = cx(
        "flex items-center gap-2 text-left",
        sm ? "text-sm" : "text-md",
        variant === "field" && cx("w-full rounded-lg bg-primary shadow-xs ring-1 ring-primary ring-inset", sm ? "px-3 py-2" : "px-3.5 py-2.5"),
        variant === "plain" && "w-full rounded-md px-2 py-1",
        avatarOnly && "rounded-full p-0.5",
    );

    const labelEl = (
        <span id={`${id}-label`} className={isLabelHidden || avatarOnly ? "sr-only" : cx("mb-1.5 block text-sm font-medium text-secondary", variant === "plain" && "mb-1 px-2")}>
            {label}
        </span>
    );
    const hintEl = hint && !avatarOnly && (
        <p id={`${id}-hint`} className={cx("mt-1.5 text-sm text-tertiary", variant === "plain" && "mt-1 px-2")}>
            {hint}
        </p>
    );

    if (isReadOnly) {
        return (
            <div className={cx("min-w-0", avatarOnly && "inline-block", className)}>
                {labelEl}
                <div role="group" aria-labelledby={`${id}-label`} className={cx(box, variant === "field" && "bg-secondary shadow-none")}>
                    {summary}
                    {avatarOnly && <span className="sr-only">{fullNames}</span>}
                </div>
                {hintEl}
            </div>
        );
    }

    return (
        <div className={cx("min-w-0", avatarOnly && "inline-block", className)}>
            {labelEl}
            <AriaDialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
                <AriaButton
                    isDisabled={isDisabled}
                    aria-label={`${label}: ${fullNames}`}
                    aria-describedby={hintEl ? `${id}-hint` : undefined}
                    className={cx(
                        box,
                        "cursor-pointer transition duration-base disabled:cursor-not-allowed disabled:opacity-50",
                        variant === "field" ? "disabled:bg-secondary" : "hover:bg-primary_hover disabled:hover:bg-transparent",
                        focusRing,
                    )}
                >
                    {summary}
                    {variant === "field" && <ChevronDown aria-hidden="true" className="size-4 shrink-0 stroke-[2.25px] text-fg-quaternary" />}
                </AriaButton>
                <AriaPopover
                    placement="bottom start"
                    offset={4}
                    className={(state) =>
                        cx(
                            "flex max-h-80 w-72 min-w-(--trigger-width) flex-col overflow-hidden rounded-lg bg-primary shadow-lg ring-1 ring-secondary_alt outline-hidden",
                            state.isEntering && "duration-base ease-out animate-in fade-in",
                            state.isExiting && "duration-fast ease-in animate-out fade-out",
                        )
                    }
                >
                    <AriaDialog aria-label={label} className="flex min-h-0 flex-col outline-hidden">
                        <AriaAutocomplete filter={contains} inputValue={search} onInputChange={setSearchText}>
                            <AriaSearchField aria-label="Search people" autoFocus className="border-b border-secondary">
                                <div className="flex items-center gap-2 px-3 py-2.5">
                                    <Search aria-hidden="true" className="size-4 shrink-0 stroke-[2.25px] text-fg-quaternary" />
                                    <AriaInput placeholder="Search people" className="w-full appearance-none bg-transparent text-sm text-primary outline-hidden placeholder:text-placeholder [&::-webkit-search-cancel-button]:hidden" />
                                </div>
                            </AriaSearchField>
                            <AriaListBox
                                aria-label={label}
                                selectionMode={selectionMode}
                                disallowEmptySelection={single}
                                // Escape closes the list. By default it would first clear everyone picked.
                                escapeKeyBehavior="none"
                                selectedKeys={single && allowsEmpty && value.length === 0 ? [NONE] : value}
                                onSelectionChange={onSelectionChange}
                                renderEmptyState={() => <p className="px-3 py-6 text-center text-sm text-tertiary">{isLoading ? "Loading people…" : "No people found"}</p>}
                                className="min-h-0 flex-1 overflow-y-auto py-1 outline-hidden"
                            >
                                {single && allowsEmpty && !isLoading && (
                                    <Option id={NONE} textValue={placeholder}>
                                        <EmptyAvatar />
                                        <span className="truncate text-sm font-medium text-secondary">{placeholder}</span>
                                    </Option>
                                )}
                                {(isLoading ? [] : sorted).map((u) => (
                                    <Option key={u.id} id={u.id} textValue={u.description ? `${u.name} ${u.description}` : u.name} isDisabled={u.isDisabled}>
                                        <UserAvatar user={u} />
                                        <span className="flex min-w-0 flex-col">
                                            <span className="truncate text-sm font-medium text-primary">
                                                {u.name}
                                                {u.id === currentUserId && <span className="font-normal text-tertiary"> (You)</span>}
                                            </span>
                                            {u.description && <span className="truncate text-xs text-tertiary">{u.description}</span>}
                                        </span>
                                    </Option>
                                ))}
                            </AriaListBox>
                        </AriaAutocomplete>
                    </AriaDialog>
                </AriaPopover>
            </AriaDialogTrigger>
            {hintEl}
        </div>
    );
};

const Option = ({ id, textValue, isDisabled, children }: { id: string; textValue: string; isDisabled?: boolean; children: ReactNode }) => (
    <AriaListBoxItem id={id} textValue={textValue} isDisabled={isDisabled} className="px-1.5 py-px outline-hidden">
        {(state) => (
            <div
                className={cx(
                    "flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 select-none",
                    (state.isFocused || state.isHovered || state.isSelected) && "bg-primary_hover",
                    state.isFocusVisible && "ring-2 ring-focus-ring ring-inset",
                    state.isDisabled && "cursor-not-allowed opacity-50",
                )}
            >
                {children}
                {state.isSelected && <Check aria-hidden="true" className="ml-auto size-4 shrink-0 stroke-[2.25px] text-fg-brand-primary" />}
            </div>
        )}
    </AriaListBoxItem>
);
