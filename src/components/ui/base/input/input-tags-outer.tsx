import { type KeyboardEvent, type ReactNode, useState } from "react";
import { FieldHelp } from "@/components/ui/base/input/hint-text";
import { InputBase } from "@/components/ui/base/input/input";
import { useTagList } from "@/components/ui/base/input/input-tags";
import { Label } from "@/components/ui/base/input/label";
import { Tag, TagGroup, TagList } from "@/components/ui/base/tags/tags";
import { cx } from "@/utils/cx";

export interface InputTagsOuterProps {
    /** Text of the label above the input. */
    label?: string;
    /** Help text under the input. It gives way to the tags once there are any. */
    hint?: ReactNode;
    /** Error text shown under the hint while the field is invalid. When it is missing, the hint turns red instead. */
    errorMessage?: ReactNode;
    /** Help text shown in a tooltip from a help icon at the end of the input. */
    tooltip?: string;
    /**
     * Height, padding and text size of the input.
     * @default "md"
     */
    size?: "sm" | "md" | "lg";
    /** Text shown while the input is empty. */
    placeholder?: string;
    /** Whether at least one tag is expected; shows the required mark on the label. */
    isRequired?: boolean;
    /** Whether the input and its tags are disabled. */
    isDisabled?: boolean;
    /** Whether the input shows the error look. */
    isInvalid?: boolean;
    /**
     * Whether the same text can be added more than once.
     * @default false
     */
    allowDuplicates?: boolean;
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
    hideRequiredIndicator?: boolean;
}

/** A text field that collects entries as tags listed under the input. Press Enter to add a tag. */
export const InputTagsOuter = ({
    size = "md",
    label,
    hint,
    errorMessage,
    tooltip,
    placeholder,
    isRequired,
    isDisabled,
    isInvalid,
    allowDuplicates = false,
    maxTags,
    value,
    defaultValue,
    onChange,
    onTagAdded,
    onTagRemoved,
    validate,
    className,
    hideRequiredIndicator,
}: InputTagsOuterProps) => {
    const [draft, setDraft] = useState("");
    const { items, add, remove } = useTagList({ value, defaultValue, onChange, onTagAdded, onTagRemoved, validate, maxTags, allowsDuplicates: allowDuplicates });

    const onEntryKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== "Enter") return;
        // Never submit the surrounding form from here: Enter means "add this tag".
        event.preventDefault();
        if (add(draft)) setDraft("");
    };

    return (
        <div className={cx("flex flex-col", size === "sm" ? "gap-1.5" : "gap-2", className)}>
            <div className="flex flex-col gap-1.5">
                {label && <Label isRequired={hideRequiredIndicator ? false : isRequired}>{label}</Label>}

                <InputBase
                    size={size}
                    value={draft}
                    placeholder={placeholder}
                    tooltip={tooltip}
                    isInvalid={isInvalid}
                    isDisabled={isDisabled}
                    onChange={(event) => setDraft(event.currentTarget.value)}
                    onKeyDown={onEntryKeyDown}
                />
            </div>

            {items.length > 0 && (
                <TagGroup label={label || "Tags"} size={size === "lg" ? "md" : size} onRemove={remove}>
                    <TagList items={items} className="flex flex-wrap gap-1.5 focus:outline-hidden">
                        {(item) => (
                            <Tag id={item.id} isDisabled={isDisabled}>
                                {item.label}
                            </Tag>
                        )}
                    </TagList>
                </TagGroup>
            )}

            <FieldHelp hint={items.length === 0 ? hint : undefined} errorMessage={errorMessage} isInvalid={isInvalid} className={size === "sm" ? "text-xs" : undefined} />
        </div>
    );
};
