import { type ImgHTMLAttributes, type PropsWithChildren, type RefAttributes, createContext, useContext, useState } from "react";
import {
    Tag as AriaTag,
    TagGroup as AriaTagGroup,
    type TagGroupProps as AriaTagGroupProps,
    TagList as AriaTagList,
    type TagProps as AriaTagProps,
} from "react-aria-components";
import { Dot } from "@/components/ui/foundations/dot-icon";
import { User } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { TagCheckbox } from "./base-components/tag-checkbox";
import { TagCloseX } from "./base-components/tag-close-x";

type TagSize = "sm" | "md" | "lg";
type TagSelectionMode = "none" | "single" | "multiple";

/** The small round picture at the start of a tag. Shows a person icon when there is no image or it fails to load. */
export const TagAvatar = ({
    src,
    alt,
    contrastBorder = true,
    className,
}: ImgHTMLAttributes<HTMLImageElement> & {
    /** Adds a faint dark outline so a pale image does not blend into the tag. */
    contrastBorder?: boolean;
}) => {
    const [hasLoadError, setHasLoadError] = useState(false);
    const showsImage = Boolean(src) && !hasLoadError;

    return (
        <div
            className={cx(
                "relative inline-flex size-4 shrink-0 items-center justify-center overflow-hidden rounded-full bg-tertiary",
                contrastBorder && "outline-[0.5px] -outline-offset-[0.5px] outline-black/16",
                className,
            )}
        >
            {showsImage ? (
                <img data-avatar-img src={src} alt={alt} onError={() => setHasLoadError(true)} className="size-full object-cover" />
            ) : (
                <User className="size-3 stroke-[2.25px] text-fg-quaternary" />
            )}
        </div>
    );
};

export interface TagItem {
    /** Identifies the tag. It is handed to `onClose` and is the key used for selection. */
    id: string;
    /** The text on the tag. */
    label: string;
    /** A number shown in a small counter at the end of the tag. */
    count?: number;
    /** The URL of a picture to show before the label. When set, the dot is not shown. */
    avatarSrc?: string;
    /** Adds a faint dark outline to the avatar so a pale image does not blend into the tag. */
    isAvatarBorderVisible?: boolean;
    /** Shows a small colored dot before the label. Has no effect when `avatarSrc` is set. */
    isDotVisible?: boolean;
    /** Additional classes for the dot, mostly to give it another color. */
    dotClassName?: string;
    /** Marks the tag as unavailable: it cannot be selected or removed. */
    isDisabled?: boolean;
    /** Called with the tag's `id` when its close button is pressed. Setting it is what makes the close button appear. */
    onClose?: (id: string) => void;
}

/** What a tag needs to know from the group around it. */
const GroupSettings = createContext<{ selectionMode: TagSelectionMode; size: TagSize }>({ selectionMode: "none", size: "sm" });

interface TagGroupProps extends AriaTagGroupProps, RefAttributes<HTMLDivElement> {
    /** The name of the group for screen readers, set as `aria-label`. */
    label: string;
    /** The size of every tag in the group: padding, text size and spacing. */
    size?: "sm" | "md" | "lg";
}

export const TagGroup = ({ label, selectionMode = "none", size = "sm", children, ...rest }: TagGroupProps) => (
    <GroupSettings.Provider value={{ selectionMode, size }}>
        {/* A single-select group always keeps one tag selected. */}
        <AriaTagGroup aria-label={label} selectionMode={selectionMode} disallowEmptySelection={selectionMode === "single"} {...rest}>
            {children}
        </AriaTagGroup>
    </GroupSettings.Provider>
);

export const TagList = AriaTagList;

/**
 * Measurements per size. A tag's side padding shrinks when something other than text sits at that edge:
 * `startInset` for a checkbox, dot or avatar, `endInset` for a counter or close button.
 */
const metrics: Record<
    TagSize,
    { body: string; gap: string; counter: string; startInset: { checkbox: string; dot: string; avatar: string }; endInset: { counter: string; close: string } }
> = {
    sm: {
        body: "px-2 py-0.75 text-xs font-medium",
        gap: "gap-1",
        counter: "px-1 text-xs font-medium",
        startInset: { checkbox: "pl-1.25", dot: "pl-1.5", avatar: "pl-1" },
        endInset: { counter: "pr-1", close: "pr-1" },
    },
    md: {
        body: "px-2.25 py-0.5 text-sm font-medium",
        gap: "gap-1.25",
        counter: "px-1.25 text-xs font-medium",
        startInset: { checkbox: "pl-1", dot: "pl-1.75", avatar: "pl-1.25" },
        endInset: { counter: "pr-0.75", close: "pr-1" },
    },
    lg: {
        body: "px-2.5 py-1 text-sm font-medium",
        gap: "gap-1.5",
        counter: "px-1.5 text-sm font-medium",
        startInset: { checkbox: "pl-1.25", dot: "pl-2.25", avatar: "pl-1.75" },
        endInset: { counter: "pr-1", close: "pr-1" },
    },
};

interface TagProps extends AriaTagProps, RefAttributes<object>, Omit<TagItem, "label" | "id"> {}

export const Tag = ({
    id,
    avatarSrc,
    isAvatarBorderVisible = true,
    isDotVisible,
    dotClassName,
    isDisabled,
    count,
    className,
    children,
    onClose,
}: PropsWithChildren<TagProps>) => {
    const { selectionMode, size } = useContext(GroupSettings);
    const metric = metrics[size];
    const isSelectable = selectionMode !== "none";
    const hasCounter = typeof count === "number";

    // The first match decides the padding at the start of the tag.
    const startInset = isSelectable
        ? metric.startInset.checkbox
        : isDotVisible
          ? metric.startInset.dot
          : avatarSrc
            ? metric.startInset.avatar
            : undefined;

    let marker = null;
    if (avatarSrc) marker = <TagAvatar src={avatarSrc} alt="Avatar" contrastBorder={isAvatarBorderVisible} />;
    else if (isDotVisible) marker = <Dot size="sm" className={cx("text-fg-success-secondary", dotClassName)} />;

    return (
        <AriaTag
            id={id}
            isDisabled={isDisabled}
            textValue={typeof children === "string" ? children : undefined}
            className={(renderProps) => {
                const isRemovable = Boolean(onClose) || renderProps.allowsRemoving;

                return cx(
                    "flex cursor-default items-center gap-0.75 rounded-md bg-primary text-secondary ring-1 ring-primary ring-inset",
                    "outline-focus-ring transition duration-50 ease-linear focus-visible:outline-2 focus-visible:outline-offset-2",
                    metric.body,
                    startInset,
                    hasCounter ? metric.endInset.counter : isRemovable && metric.endInset.close,
                    isDisabled && "cursor-not-allowed",
                    typeof className === "function" ? className(renderProps) : className,
                );
            }}
        >
            {({ isSelected, isDisabled: isTagDisabled, allowsRemoving }) => (
                <>
                    <div className={cx("flex items-center", metric.gap)}>
                        {isSelectable && <TagCheckbox size={size} isSelected={isSelected} isDisabled={isTagDisabled} />}
                        {marker}
                        {children}
                        {hasCounter && <span className={cx("flex items-center justify-center rounded-[3px] bg-tertiary text-center", metric.counter)}>{count}</span>}
                    </div>

                    {(onClose || allowsRemoving) && (
                        <TagCloseX size={size} excludeFromTabOrder={allowsRemoving} onPress={() => id && onClose?.(id.toString())} />
                    )}
                </>
            )}
        </AriaTag>
    );
};
