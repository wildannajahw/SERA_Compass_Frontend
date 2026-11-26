import type { FC, ReactNode, RefObject } from "react";
import { createContext, isValidElement, useCallback, useState } from "react";
import type { SelectState as AriaSelectState, Key } from "react-aria-components";
import { useResizeObserver } from "@/hooks/use-resize-observer";
import { cx } from "@/utils/cx";
import { isReactComponent } from "@/utils/is-react-component";

type FieldSize = "sm" | "md" | "lg";

export type SelectItemType = {
    /** The key that identifies this option. It must be unique within the list. */
    id: string | number;
    /** The main text of the option. */
    label?: string;
    /** Address of a picture shown as a small avatar before the label. */
    avatarUrl?: string;
    /** Stops the option from being chosen or focused. */
    isDisabled?: boolean;
    /** Quieter text shown after the label, such as a username. */
    supportingText?: string;
    /** Icon shown before the label: a component or a ready-made element. */
    icon?: FC | ReactNode;
};

export interface CommonProps {
    /** Helper text shown under the field. */
    hint?: string;
    /** Message shown under the field while it is invalid, together with the hint. When left out, the hint turns red instead. */
    errorMessage?: ReactNode;
    /** Label shown above the field. */
    label?: string;
    /** Text for the help icon's tooltip beside the label. */
    tooltip?: string;
    /**
     * How large the field is.
     * @default "md"
     */
    size?: "sm" | "md" | "lg";
    /** Text shown while nothing is chosen. */
    placeholder?: string;
    /** Leaves the required mark off the label even when the field is required. */
    isRequiredIndicatorHidden?: boolean;
}

/** Icons marked with `data-icon` are sized by their parent: 16px with a heavier stroke in small fields, 20px otherwise. */
const iconSizing: Record<FieldSize, string> = {
    sm: "*:data-icon:size-4 *:data-icon:stroke-[2.25px]",
    md: "*:data-icon:size-5",
    lg: "*:data-icon:size-5",
};

const fieldPadding: Record<FieldSize, string> = {
    sm: "py-2 pl-3 pr-2.5",
    md: "py-2 px-3",
    lg: "py-2.5 px-3.5",
};

const describeSize = (size: FieldSize) => ({
    root: cx(fieldPadding[size], "gap-2", iconSizing[size]),
    withIcon: "",
    text: size === "sm" ? "text-sm" : "text-md",
    textContainer: "gap-x-1.5",
    shortcut: size === "lg" ? "pr-3" : "pr-2.5",
});

/** Class names for each field size: `root` (padding, gap, icon size), `text`, `textContainer` and `shortcut` (the key hint's inset). */
export const sizes = {
    sm: describeSize("sm"),
    md: describeSize("md"),
    lg: describeSize("lg"),
};

/** Tells the options inside a select which size their field is. */
export const SelectContext = createContext<{ size: "sm" | "md" | "lg" }>({ size: "md" });

/** What the `footer` prop accepts: content, or a function that is given the select's React Aria state and returns content. */
export type SelectFooterContent<M extends "single" | "multiple"> = ReactNode | ((state: AriaSelectState<SelectItemType, M>) => ReactNode);

/**
 * Lists the key of every option that can be chosen, for a "select all" action.
 * Hand the result to `state.setValue()`. React Aria's Select does not act on `selectionManager.selectAll()`
 * (https://github.com/adobe/react-spectrum/issues/10958).
 */
export const getSelectableKeys = (state: AriaSelectState<SelectItemType, "single" | "multiple">): Key[] => {
    const keys: Key[] = [];

    for (const key of state.collection.getKeys()) {
        const node = state.collection.getItem(key);
        if (node?.type === "item" && !state.selectionManager.isDisabled(key)) keys.push(key);
    }

    return keys;
};

/** A small spinning ring shown at the end of a select or combo box while its options load. */
export const FieldSpinner = ({ className }: { className?: string }) => (
    <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden="true"
        className={cx("shrink-0 animate-spin text-fg-quaternary", className)}
    >
        <circle cx={8} cy={8} r={6.5} strokeOpacity={0.25} />
        <circle cx={8} cy={8} r={6.5} pathLength={4} strokeDasharray="1 3" strokeLinecap="round" transform="rotate(-90 8 8)" />
    </svg>
);

/** The box every select-like field shares: surface, corner, shadow and a ring that thickens on focus and turns red when invalid. */
export const fieldBox = ({ isActive, isDisabled, isInvalid }: { isActive?: boolean; isDisabled?: boolean; isInvalid?: boolean }) =>
    cx(
        "relative flex w-full items-center rounded-lg bg-primary shadow-xs outline-hidden duration-100 ease-linear ring-inset",
        isActive ? "ring-2" : "ring-1",
        isInvalid ? (isActive ? "ring-error" : "ring-error_subtle") : isActive ? "ring-brand" : "ring-primary",
        isDisabled && "cursor-not-allowed opacity-50",
    );

/** Colour and shrink rules for `data-icon` children; pair with `sizes[size].root`, which sets their size. */
export const iconTint = "*:data-icon:shrink-0 *:data-icon:text-fg-quaternary";

interface LeadingIconProps {
    /** A component to render as the icon, or an element to show as it is. */
    icon?: FC | ReactNode;
    /** Extra classes, applied only when `icon` is a component. */
    className?: string;
}

/** Shows an icon given either as a component (sized and tinted by its parent) or as a ready-made element. */
export const LeadingIcon = ({ icon: Icon, className }: LeadingIconProps) => {
    if (isReactComponent(Icon)) return <Icon data-icon aria-hidden="true" className={className} />;

    return isValidElement(Icon) ? Icon : null;
};

/** The ⌘K key hint pinned to the end of a search-style field. It fades the text beneath it and is hidden on small screens. */
export const ShortcutHint = ({ size, className, isFlat }: { size: FieldSize; className?: string; isFlat?: boolean }) => (
    <div
        aria-hidden="true"
        className={cx(
            "absolute inset-y-0.5 right-0.5 z-10 hidden items-center rounded-r-[inherit] bg-linear-to-r from-transparent to-bg-primary to-40% pl-8 md:flex",
            sizes[size].shortcut,
            className,
        )}
    >
        <span
            className={cx(
                "pointer-events-none rounded px-1 py-px text-xs font-medium text-quaternary ring-1 ring-secondary select-none ring-inset",
                isFlat && "bg-transparent",
            )}
        >
            ⌘K
        </span>
    </div>
);

/**
 * Tracks the width of a field so its dropdown can be given the same width.
 * Returns the width as a CSS length and a `measure` function to call again on focus or pointer entry,
 * because a resize observer alone can miss the first layout.
 */
export const useMatchedWidth = (fieldRef: RefObject<HTMLElement | null>) => {
    const [width, setWidth] = useState("");

    const measure = useCallback(() => {
        const field = fieldRef.current;
        if (field) setWidth(`${field.getBoundingClientRect().width}px`);
    }, [fieldRef]);

    useResizeObserver({ ref: fieldRef, box: "border-box", onResize: measure });

    return { width, measure };
};
