import { type Key, type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { Group, Input as NativeInput } from "react-aria-components";
import { FieldHelp } from "@/components/ui/base/input/hint-text";
import { Label } from "@/components/ui/base/input/label";
import { Tag, TagGroup, TagList } from "@/components/ui/base/tags/tags";
import { Tooltip, TooltipTrigger } from "@/components/ui/base/tooltip/tooltip";
import { CircleQuestionMark, Info } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

type FieldSize = "sm" | "md" | "lg";

interface TagListOptions {
    value?: string[];
    defaultValue?: string[];
    onChange?: (tags: string[]) => void;
    onTagAdded?: (tag: string) => void;
    onTagRemoved?: (tag: string) => void;
    validate?: (value: string) => boolean;
    allowsDuplicates: boolean;
    maxTags?: number;
}

/**
 * The list of tags behind a tag field, controlled or not. Used by `InputTags` and `InputTagsOuter`.
 *
 * Each item gets an id made of the text and how many times that text came before it
 * ("0:react", "1:react"), so ids stay the same between renders even with duplicates.
 */
export const useTagList = ({ value, defaultValue, onChange, onTagAdded, onTagRemoved, validate, allowsDuplicates, maxTags }: TagListOptions) => {
    const [ownTags, setOwnTags] = useState<string[]>(defaultValue ?? []);
    const tags = value ?? ownTags;

    const occurrences = new Map<string, number>();
    const items = tags.map((label) => {
        const before = occurrences.get(label) ?? 0;
        occurrences.set(label, before + 1);
        return { id: `${before}:${label}`, label };
    });

    const replaceWith = (next: string[]) => {
        if (value === undefined) setOwnTags(next);
        onChange?.(next);
    };

    /** Adds the text as a tag if it passes every check. Returns whether it was added. */
    const add = (text: string) => {
        const tag = text.trim();
        const isRejected =
            tag === "" || (!allowsDuplicates && tags.includes(tag)) || Boolean(maxTags && tags.length >= maxTags) || Boolean(validate && !validate(tag));
        if (isRejected) return false;

        replaceWith([...tags, tag]);
        onTagAdded?.(tag);
        return true;
    };

    /** Removes all the given items in one update. Returns how many tags are left, or `null` when nothing matched. */
    const remove = (keys: Set<Key>) => {
        const isLeaving = (id: string) => keys.has(id);
        const leaving = items.filter((item) => isLeaving(item.id));
        if (leaving.length === 0) return null;

        const staying = items.filter((item) => !isLeaving(item.id));
        replaceWith(staying.map((item) => item.label));
        for (const item of leaving) onTagRemoved?.(item.label);
        return staying.length;
    };

    return { tags, items, add, remove };
};

export interface InputTagsProps {
    /** Text of the label above the field. */
    label?: string;
    /** Help text under the field. */
    hint?: ReactNode;
    /** Error text shown under the hint while the field is invalid. When it is missing, the hint turns red instead. */
    errorMessage?: ReactNode;
    /** Help text shown in a tooltip from a help icon at the end of the field. */
    tooltip?: string;
    /**
     * Height, padding and text size of the field.
     * @default "md"
     */
    size?: FieldSize;
    /** Text shown while there are no tags. */
    placeholder?: string;
    /** Whether at least one tag is expected; shows the required mark on the label. */
    isRequired?: boolean;
    /** Whether the field and its tags are disabled. */
    isDisabled?: boolean;
    /** Whether the field shows the error look. */
    isInvalid?: boolean;
    /**
     * Whether the same text can be added more than once.
     * @default false
     */
    allowsDuplicates?: boolean;
    /** The most tags the field accepts. Further entries are ignored. */
    maxTags?: number;
    /** The tags, when the parent controls them. */
    value?: string[];
    /** The starting tags, when the field keeps its own state. */
    defaultValue?: string[];
    /** Called with the full list whenever a tag is added or removed. */
    onChange?: (tags: string[]) => void;
    /** Called with the text of a tag that was just added. */
    onTagAdded?: (tag: string) => void;
    /** Called with the text of a tag that was just removed. */
    onTagRemoved?: (tag: string) => void;
    /**
     * Checks an entry before it becomes a tag.
     * Return `true` to accept it, `false` to ignore it.
     */
    validate?: (value: string) => boolean;
    /** Extra classes for the outermost element. */
    className?: string;
    /** Hides the required mark on the label even when the field is required. */
    isRequiredIndicatorHidden?: boolean;
}

/** Box padding per size; the left padding tightens once tags are shown, and the right widens for a trailing icon. */
const PADDING: Record<FieldSize, { empty: string; filled: string; trailingRoom: string; trailing: string }> = {
    sm: { empty: "gap-2 px-3 py-2 text-sm", filled: "py-1.5 pl-2", trailingRoom: "pr-9", trailing: "right-3" },
    md: { empty: "gap-2 px-3 py-2 text-md", filled: "pl-2", trailingRoom: "pr-9", trailing: "right-3" },
    lg: { empty: "gap-2 px-3.5 py-2.5 text-md", filled: "pl-2.5", trailingRoom: "pr-9.5", trailing: "right-3.5" },
};

const ADORNMENT_ICON = "size-4 stroke-[2.25px]";

/** A text field that turns each entry into a tag inside the box. Press Enter to add; tags can be removed with their button or the keyboard. */
export const InputTags = ({
    size = "md",
    label,
    hint,
    errorMessage,
    tooltip,
    placeholder,
    isRequired,
    isDisabled,
    isInvalid,
    allowsDuplicates = false,
    maxTags,
    value,
    defaultValue,
    onChange,
    onTagAdded,
    onTagRemoved,
    validate,
    className,
    isRequiredIndicatorHidden,
}: InputTagsProps) => {
    const entryRef = useRef<HTMLInputElement>(null);
    const tagsRef = useRef<HTMLDivElement>(null);
    const [draft, setDraft] = useState("");
    const { items, add, remove } = useTagList({ value, defaultValue, onChange, onTagAdded, onTagRemoved, validate, allowsDuplicates, maxTags });

    const hasTags = items.length > 0;
    const padding = PADDING[size];

    const lastTagElement = () => {
        const rows = tagsRef.current?.querySelectorAll<HTMLElement>('[role="row"]');
        return rows?.length ? rows[rows.length - 1] : undefined;
    };

    const onEntryKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        const { selectionStart, selectionEnd } = event.currentTarget;
        const caretIsAtStart = selectionStart === 0 && selectionEnd === 0;

        if (event.key === "Enter") {
            // Never submit the surrounding form from here: Enter means "add this tag".
            event.preventDefault();
            if (add(draft)) setDraft("");
        } else if (event.key === "ArrowLeft" ? caretIsAtStart : event.key === "Backspace" && caretIsAtStart && draft === "") {
            lastTagElement()?.focus();
        }
    };

    /** Arrow right on the last tag steps back into the text entry. */
    const onTagsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== "ArrowRight") return;
        const last = lastTagElement();
        if (last && (last === document.activeElement || last.contains(document.activeElement))) entryRef.current?.focus();
    };

    const onRemove = (keys: Set<Key>) => {
        // With no tag left to receive focus, hand it back to the text entry once the list has gone.
        if (remove(keys) === 0) setTimeout(() => entryRef.current?.focus(), 0);
    };

    return (
        <div className={cx("flex flex-col gap-1.5", className)}>
            {label && <Label isRequired={isRequiredIndicatorHidden ? false : isRequired}>{label}</Label>}

            <Group
                isDisabled={isDisabled}
                isInvalid={isInvalid}
                className={(state) =>
                    cx(
                        "group/input relative flex w-full items-center rounded-lg bg-primary shadow-xs ring-1 ring-primary outline-hidden transition duration-100 ease-linear ring-inset",
                        state.isDisabled && "cursor-not-allowed opacity-50",
                        state.isInvalid
                            ? state.isFocusWithin
                                ? "ring-2 ring-error"
                                : "ring-error_subtle"
                            : state.isFocusWithin && !state.isDisabled && "ring-2 ring-brand",
                        padding.empty,
                        hasTags && padding.filled,
                        (tooltip || isInvalid) && padding.trailingRoom,
                    )
                }
            >
                <div className={cx("relative flex w-full flex-1 flex-row flex-wrap items-center justify-start", size === "sm" ? "gap-1.5" : "gap-2")}>
                    {hasTags && (
                        <div ref={tagsRef} onKeyDown={onTagsKeyDown} className="contents">
                            <TagGroup label={label || "Tags"} size={size === "lg" ? "md" : size} onRemove={onRemove} className="contents">
                                <TagList items={items} className="flex flex-wrap gap-1.5 focus:outline-hidden">
                                    {(item) => (
                                        <Tag
                                            id={item.id}
                                            isDisabled={Boolean(isDisabled)}
                                            className="focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-[-2px] focus-visible:outline-hidden"
                                        >
                                            {item.label}
                                        </Tag>
                                    )}
                                </TagList>
                            </TagGroup>
                        </div>
                    )}

                    <div className="relative flex min-w-[20%] flex-1 flex-row items-center">
                        <NativeInput
                            ref={entryRef}
                            type="text"
                            value={draft}
                            disabled={Boolean(isDisabled)}
                            placeholder={hasTags ? undefined : placeholder}
                            onChange={(event) => setDraft(event.target.value)}
                            onKeyDown={onEntryKeyDown}
                            className="w-full flex-[1_0_0] appearance-none bg-transparent text-ellipsis text-primary caret-alpha-black/90 outline-hidden placeholder:text-placeholder focus:outline-hidden disabled:cursor-not-allowed"
                        />
                    </div>
                </div>

                {tooltip && (
                    <Tooltip title={tooltip} placement="top">
                        <TooltipTrigger
                            className={cx(
                                "absolute cursor-pointer text-fg-quaternary transition duration-100 ease-linear group-invalid/input:hidden hover:text-fg-quaternary_hover focus:text-fg-quaternary_hover",
                                padding.trailing,
                            )}
                        >
                            <CircleQuestionMark className={ADORNMENT_ICON} />
                        </TooltipTrigger>
                    </Tooltip>
                )}

                {/* Always rendered; CSS reveals it when the box is invalid. */}
                <Info className={cx("pointer-events-none absolute hidden text-fg-error-secondary group-invalid/input:block", ADORNMENT_ICON, padding.trailing)} />
            </Group>

            <FieldHelp hint={hint} errorMessage={errorMessage} isInvalid={isInvalid} className={size === "sm" ? "text-xs" : undefined} />
        </div>
    );
};
