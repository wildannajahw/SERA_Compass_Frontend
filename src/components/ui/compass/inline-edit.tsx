import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { useControlledState } from "@react-stately/utils";
import { Check, Pencil, X } from "@/components/ui/icons";
import { useFocusWithin } from "react-aria";
import { Button as AriaButton } from "react-aria-components";
import { ButtonUtility } from "@/components/ui/base/buttons/button-utility";
import { cx } from "@/utils/cx";
import { focusRing } from "./focus";

export interface InlineEditProps {
    /** What the value is, e.g. "Title". Shown above the field, and used to name the edit button and the input for screen readers. */
    label: string;
    /** Hides the visible label, for a value that is its own heading (an issue title). The label still names the field for screen readers. */
    isLabelHidden?: boolean;
    /** The saved value (controlled). */
    value?: string;
    /** The value the field starts with, when it keeps the value itself. */
    defaultValue?: string;
    /** Called with the new value when it is saved. Return a promise to keep the field open with "Saving…" until it settles; if it rejects, the field stays open and shows the error's message. */
    onChange?: (value: string) => void | Promise<unknown>;
    /** Shown in place of an empty value. Default "Add" plus the label, e.g. "Add description". */
    placeholder?: string;
    /** Edits in a text area that grows with its content. Enter adds a line; Ctrl or Cmd + Enter saves. */
    isMultiline?: boolean;
    /** The text size: `sm`, `md` (default), or `lg` for a page or panel title. */
    size?: "sm" | "md" | "lg";
    /** Help text under the field while editing. */
    hint?: ReactNode;
    /** An error to show under the field, e.g. from a failed save. */
    errorMessage?: ReactNode;
    /** Checks a value before it is saved. Return a message to refuse it and keep the field open, or nothing to accept it. */
    validate?: (value: string) => string | null | undefined;
    /** Refuses an empty value. */
    isRequired?: boolean;
    /** The most characters the value can have. */
    maxLength?: number;
    /** Whether the field is open for editing (controlled). */
    isEditing?: boolean;
    /** Called when editing starts or ends. */
    onEditingChange?: (isEditing: boolean) => void;
    /** Shows the value as plain text, with no way to edit it. */
    isReadOnly?: boolean;
    /** Shows the value dimmed and turns off editing. */
    isDisabled?: boolean;
    /** Hides the Save and Cancel buttons. Enter, Escape and leaving the field still work. */
    isActionsHidden?: boolean;
    /** Draws the saved value in another way, e.g. as formatted text or a link. Editing still uses the plain string. */
    renderValue?: (value: string) => ReactNode;
    className?: string;
}

const TEXT = { sm: "text-sm", md: "text-md", lg: "text-xl font-semibold" };
// The value and the input share this box, so the text does not move when editing starts.
const BOX = "w-full rounded-md px-2 py-1 text-left";

/** A value that reads as plain text and turns into a field when pressed, so people can edit it in place: a title, a description, a single detail. */
export const InlineEdit = ({
    label,
    isLabelHidden,
    value: valueProp,
    defaultValue,
    onChange,
    placeholder,
    isMultiline,
    size = "md",
    hint,
    errorMessage,
    validate,
    isRequired,
    maxLength,
    isEditing: isEditingProp,
    onEditingChange,
    isReadOnly,
    isDisabled,
    isActionsHidden,
    renderValue,
    className,
}: InlineEditProps) => {
    const [value, setValue] = useControlledState(valueProp, defaultValue ?? "");
    const [isEditing, setEditing] = useControlledState(isEditingProp, false, onEditingChange);
    const [draft, setDraft] = useState(value);
    const [error, setError] = useState<ReactNode>(null);
    const [isSaving, setSaving] = useState(false);
    const id = useId();
    const readRef = useRef<HTMLButtonElement>(null);
    const fieldRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
    // Set when editing ends on purpose, so the blur that follows does not save again.
    const closing = useRef(false);
    const returnFocus = useRef(false);
    const mounted = useRef(false);
    const empty = placeholder ?? `Add ${label.toLowerCase()}`;
    const shownError = error ?? errorMessage;

    useEffect(() => {
        if (!mounted.current) {
            mounted.current = true;
            return;
        }
        if (isEditing) {
            fieldRef.current?.focus();
            fieldRef.current?.select();
        } else if (returnFocus.current) {
            readRef.current?.focus();
        }
        returnFocus.current = false;
    }, [isEditing]);

    const start = () => {
        closing.current = false;
        setDraft(value);
        setError(null);
        setEditing(true);
    };
    const close = (keepFocus: boolean) => {
        closing.current = true;
        returnFocus.current = keepFocus;
        setError(null);
        setEditing(false);
    };
    const save = async (keepFocus: boolean) => {
        if (isSaving) return;
        const next = isMultiline ? draft.replace(/\s+$/, "") : draft.trim();
        if (next === value) return close(keepFocus);
        const problem = isRequired && !next ? `${label} can't be empty.` : validate?.(next);
        if (problem) {
            setError(problem);
            if (keepFocus) fieldRef.current?.focus();
            return;
        }
        try {
            const result = onChange?.(next);
            if (result instanceof Promise) {
                setSaving(true);
                await result;
            }
        } catch (e) {
            setSaving(false);
            setError(e instanceof Error && e.message ? e.message : "Couldn't save. Try again.");
            return;
        }
        setSaving(false);
        setValue(next);
        close(keepFocus);
    };

    const onKeyDown = (e: KeyboardEvent) => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === "Escape") {
            // Escape belongs to the field: it must not also close a modal or panel around it.
            e.stopPropagation();
            if (!isSaving) close(true);
        } else if (e.key === "Enter" && (!isMultiline || e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            void save(true);
        }
    };

    const { focusWithinProps } = useFocusWithin({
        onBlurWithin: () => {
            if (isEditing && !closing.current) void save(false);
        },
    });

    const labelEl = (
        <span id={`${id}-label`} className={isLabelHidden ? "sr-only" : "mb-1 block px-2 text-sm font-medium text-secondary"}>
            {label}
        </span>
    );
    const shown = value ? (renderValue ? renderValue(value) : value) : <span className="text-placeholder">{empty}</span>;

    if (!isEditing || isReadOnly || isDisabled) {
        return (
            <div data-inline-edit className={cx("min-w-0", TEXT[size], className)}>
                {labelEl}
                {isReadOnly ? (
                    <div aria-labelledby={`${id}-label`} role="group" className={cx(BOX, "break-words whitespace-pre-wrap text-primary")}>
                        {shown}
                    </div>
                ) : (
                    <AriaButton
                        ref={readRef}
                        isDisabled={isDisabled}
                        onPress={start}
                        className={cx(
                            BOX,
                            "group/read relative block cursor-text break-words whitespace-pre-wrap text-primary transition duration-base hover:bg-primary_hover disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent",
                            focusRing,
                        )}
                    >
                        <span className="sr-only">Edit {label}: </span>
                        {shown}
                        <Pencil
                            aria-hidden="true"
                            className="absolute top-1/2 right-2 size-4 -translate-y-1/2 rounded-xs bg-primary_hover text-fg-quaternary opacity-0 transition duration-base group-hover/read:opacity-100 group-focus-visible/read:opacity-100 group-disabled/read:hidden"
                        />
                    </AriaButton>
                )}
            </div>
        );
    }

    const Field = isMultiline ? "textarea" : "input";
    const describedBy = [shownError ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
    return (
        <div data-inline-edit data-editing className={cx("min-w-0", TEXT[size], className)}>
            {labelEl}
            <div {...focusWithinProps} className="relative">
                <Field
                    ref={fieldRef}
                    value={draft}
                    onChange={(e) => {
                        setDraft(e.target.value);
                        if (error) setError(null);
                    }}
                    onKeyDown={onKeyDown}
                    readOnly={isSaving}
                    maxLength={maxLength}
                    placeholder={empty}
                    rows={isMultiline ? Math.max(3, draft.split("\n").length) : undefined}
                    aria-labelledby={`${id}-label`}
                    aria-describedby={describedBy}
                    aria-invalid={shownError ? true : undefined}
                    aria-busy={isSaving || undefined}
                    className={cx(
                        BOX,
                        // The ring replaces the outline here, as on Input.
                        "block bg-primary text-primary shadow-xs ring-1 outline-hidden transition-shadow duration-fast ring-inset placeholder:text-placeholder focus:ring-2",
                        shownError ? "ring-error_subtle focus:ring-error" : "ring-primary focus:ring-brand",
                        isMultiline && "field-sizing-content resize-none",
                    )}
                />
                {(shownError || hint || isSaving) && (
                    <div className={cx("mt-1 px-2 text-sm font-normal", !isActionsHidden && "pr-20")}>
                        {isSaving ? (
                            <p role="status" className="text-tertiary">
                                Saving…
                            </p>
                        ) : shownError ? (
                            <p id={`${id}-error`} role="alert" className="text-error-primary">
                                {shownError}
                            </p>
                        ) : (
                            <p id={`${id}-hint`} className="text-tertiary">
                                {hint}
                            </p>
                        )}
                    </div>
                )}
                {!isActionsHidden && (
                    <div className="absolute top-full right-0 z-10 mt-1 flex gap-1">
                        <ButtonUtility size="sm" variant="secondary" icon={Check} tooltip="Save" isDisabled={isSaving} onClick={() => void save(true)} />
                        <ButtonUtility size="sm" variant="secondary" icon={X} tooltip="Cancel" isDisabled={isSaving} onClick={() => close(true)} />
                    </div>
                )}
            </div>
        </div>
    );
};
