import { useId, useMemo, useRef } from "react";
import type { ReactNode } from "react";
import { useControlledState } from "@react-stately/utils";
import { GripVertical, Plus, TriangleExclamationPoint } from "@/components/ui/icons";
import { Button as AriaButton, DropIndicator, GridList, GridListItem, useDragAndDrop } from "react-aria-components";
import type { DropItem, DropTarget, Key } from "react-aria-components";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import type { BadgeColors } from "@/components/ui/base/badges/badge-types";
import { Badge, BadgeWithIcon } from "@/components/ui/base/badges/badges";
import { ButtonUtility } from "@/components/ui/base/buttons/button-utility";
import { cx } from "@/utils/cx";
import { focusRing } from "./focus";
import { Skeleton, SkeletonRegion } from "./skeleton";

export interface BoardColumn {
    id: string;
    /** The column heading, e.g. "In progress". It is also the accessible name of the column's list. */
    title: string;
    /** The most items the column should hold (a work-in-progress limit). Going over shows an "Over limit" warning; it does not block the move. */
    limit?: number;
}

export interface BoardLabel {
    label: string;
    /** Groups labels by color. Default `gray`. The word carries the meaning, never the color alone. */
    color?: BadgeColors;
}

export interface BoardAssignee {
    name: string;
    avatarUrl?: string;
    /** Shown when there is no photo. Defaults to the first letters of the name. */
    initials?: string;
}

export interface BoardItem {
    id: string;
    /** The `id` of the column the item is in. */
    columnId: string;
    /** The card's main line. Also what a screen reader announces when the card is dragged. */
    title: string;
    /** A short identifier shown under the title, e.g. "CMP-142". */
    reference?: string;
    /** One or two supporting lines under the title. */
    description?: ReactNode;
    /** Labels shown above the title, such as a type or priority. */
    labels?: BoardLabel[];
    /** Who is working on it. Their picture is shown in the card's corner. */
    assignee?: BoardAssignee;
    /** Extra content in the card's bottom row, such as a due date or a comment count. */
    meta?: ReactNode;
}

export interface BoardMove {
    /** The items that moved, in order. */
    itemIds: string[];
    /** The column the first item came from. */
    fromColumnId: string;
    /** The column the items are in now. */
    toColumnId: string;
    /** The position of the first moved item in its new column, from 0. */
    index: number;
    /** The item now directly above the moved ones, if any. With `nextItemId`, enough to work out a rank to save. */
    previousItemId?: string;
    /** The item now directly below the moved ones, if any. */
    nextItemId?: string;
}

export interface BoardProps<T extends BoardItem = BoardItem> {
    /** The columns, left to right. */
    columns: BoardColumn[];
    /** Every item on the board (controlled). The order within a column is the order of its items in this array. */
    items?: T[];
    /** The items the board starts with, when it keeps the order itself. */
    defaultItems?: T[];
    /** Called with the whole reordered array after a move. Use it to keep `items` in your own state. */
    onItemsChange?: (items: T[]) => void;
    /** Called once per move with what moved and where, for saving the change. */
    onItemMove?: (move: BoardMove) => void;
    /** Called when a card is pressed or Enter is pressed on it, usually to open the item. */
    onItemPress?: (item: T) => void;
    /** Adds an "Add item" button to each column heading and is called with that column's `id`. */
    onAddItemPress?: (columnId: string) => void;
    /** Replaces the content of a card. The card's frame, focus ring and drag handle stay. */
    renderItem?: (item: T) => ReactNode;
    /** `md` (default) for a full page, `sm` for narrower columns and tighter cards. */
    size?: "sm" | "md";
    /** The tallest a column's list can grow, in pixels, before it scrolls. Without it columns grow with their content. */
    maxColumnHeight?: number;
    /** Turns off dragging. Cards can still be pressed. */
    isReadOnly?: boolean;
    /** Shows placeholder columns while the board loads. */
    isLoading?: boolean;
    /** Shown in a column with no items. Default "No items". */
    emptyState?: ReactNode;
    /** Accessible name for the board. Default "Board". */
    "aria-label"?: string;
    className?: string;
}

const initialsOf = (name: string) =>
    name
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

/** Moves `ids` into `columnId`, before or after `targetId`, or to the end of the column when there is no target. Returns null when nothing would change. */
const moveItems = <T extends BoardItem>(items: T[], ids: string[], columnId: string, targetId?: string, position?: "before" | "after"): T[] | null => {
    const moving = new Set(ids);
    if (targetId !== undefined && moving.has(targetId)) return null;
    const moved = items.filter((i) => moving.has(i.id)).map((i) => (i.columnId === columnId ? i : { ...i, columnId }));
    if (moved.length === 0) return null;
    const rest = items.filter((i) => !moving.has(i.id));
    let at: number;
    if (targetId !== undefined) {
        at = rest.findIndex((i) => i.id === targetId);
        if (at === -1) return null;
        if (position === "after") at += 1;
    } else {
        at = rest.reduce((last, i, n) => (i.columnId === columnId ? n + 1 : last), rest.length);
    }
    const next = [...rest.slice(0, at), ...moved, ...rest.slice(at)];
    return next.every((i, n) => i === items[n]) ? null : next;
};

interface ColumnProps<T extends BoardItem> {
    column: BoardColumn;
    items: T[];
    dragType: string;
    sm: boolean;
    onDrop: (ids: string[], columnId: string, targetId?: string, position?: "before" | "after") => void;
    board: Pick<BoardProps<T>, "onItemPress" | "onAddItemPress" | "renderItem" | "maxColumnHeight" | "isReadOnly" | "emptyState">;
}

const Column = <T extends BoardItem>({ column, items, dragType, sm, onDrop, board }: ColumnProps<T>) => {
    const { onItemPress, onAddItemPress, renderItem, maxColumnHeight, isReadOnly, emptyState } = board;
    const headingId = useId();
    const over = column.limit !== undefined && items.length > column.limit;

    const readIds = async (dropped: DropItem[]) => {
        const ids = await Promise.all(dropped.map((d) => (d.kind === "text" && d.types.has(dragType) ? d.getText(dragType) : null)));
        return ids.filter((id): id is string => id !== null);
    };
    const place = (ids: string[], target: DropTarget) => {
        if (target.type !== "item" || target.dropPosition === "on") return;
        onDrop(ids, column.id, String(target.key), target.dropPosition);
    };

    const { dragAndDropHooks } = useDragAndDrop({
        isDisabled: isReadOnly,
        getItems: (keys: Set<Key>) =>
            [...keys].map((key) => ({ [dragType]: String(key), "text/plain": items.find((i) => i.id === key)?.title ?? "" })),
        acceptedDragTypes: [dragType],
        getDropOperation: () => "move",
        onReorder: (e) => place([...e.keys].map(String), e.target),
        onInsert: async (e) => place(await readIds(e.items), e.target),
        onRootDrop: async (e) => onDrop(await readIds(e.items), column.id),
        renderDropIndicator: (target) => (
            <DropIndicator target={target} className={({ isDropTarget }) => cx("-my-1.25 h-0.5 rounded-full", isDropTarget ? "bg-brand-solid" : "bg-transparent")} />
        ),
    });

    return (
        <section aria-labelledby={headingId} data-column={column.id} className={cx("flex shrink-0 flex-col rounded-xl bg-secondary", sm ? "w-64" : "w-72")}>
            <header className={cx("flex items-center gap-2", sm ? "min-h-10 px-3 pt-2" : "min-h-12 px-4 pt-3")}>
                <h3 id={headingId} className="truncate text-sm font-semibold text-primary">
                    {column.title}
                </h3>
                <span className="text-sm text-tertiary">
                    {column.limit === undefined ? items.length : `${items.length} of ${column.limit}`}
                    <span className="sr-only"> {items.length === 1 ? "item" : "items"}</span>
                </span>
                {over && (
                    <BadgeWithIcon size="sm" color="warning" iconLeading={TriangleExclamationPoint}>
                        Over limit
                    </BadgeWithIcon>
                )}
                {onAddItemPress && (
                    <ButtonUtility size="xs" variant="tertiary" icon={Plus} tooltip={`Add item to ${column.title}`} className="ml-auto" onClick={() => onAddItemPress(column.id)} />
                )}
            </header>
            <GridList
                // A label of its own, not aria-labelledby: the "Drop on …" target React Aria adds is named after this element.
                aria-label={column.title}
                items={items}
                dragAndDropHooks={dragAndDropHooks}
                onAction={onItemPress ? (key) => items.filter((i) => i.id === key).forEach(onItemPress) : undefined}
                renderEmptyState={({ isDropTarget }) => (
                    <p
                        className={cx(
                            "rounded-lg border border-dashed px-3 py-6 text-center text-sm transition duration-base",
                            isDropTarget ? "border-brand bg-brand-primary text-brand-secondary" : "border-primary text-tertiary",
                        )}
                    >
                        {emptyState}
                    </p>
                )}
                style={maxColumnHeight ? { maxHeight: maxColumnHeight } : undefined}
                className={({ isDropTarget }) =>
                    cx(
                        "flex min-h-16 flex-col gap-2 overflow-y-auto rounded-xl outline-focus-ring transition duration-base",
                        sm ? "p-2" : "p-3",
                        isDropTarget && items.length > 0 && "outline-2 -outline-offset-2",
                    )
                }
            >
                {(item) => (
                    <GridListItem
                        id={item.id}
                        textValue={item.title}
                        className={({ isDragging, isHovered }) =>
                            cx(
                                "group/card relative rounded-lg bg-primary shadow-xs ring-1 ring-secondary transition duration-base ring-inset",
                                focusRing,
                                sm ? "p-3" : "p-3.5",
                                onItemPress && "cursor-pointer",
                                isHovered && onItemPress && "shadow-md",
                                isDragging && "opacity-50",
                            )
                        }
                    >
                        {({ allowsDragging }) => (
                            <>
                                {allowsDragging && !isReadOnly && (
                                    <AriaButton
                                        slot="drag"
                                        aria-label={`Move ${item.title}`}
                                        className={cx(
                                            "absolute top-1.5 right-1.5 flex size-6 cursor-grab items-center justify-center rounded-md bg-primary text-fg-quaternary opacity-0 transition duration-base group-hover/card:opacity-100 hover:bg-primary_hover hover:text-fg-quaternary_hover focus-visible:opacity-100",
                                            focusRing,
                                        )}
                                    >
                                        <GripVertical className="size-4" aria-hidden="true" />
                                    </AriaButton>
                                )}
                                {renderItem ? renderItem(item) : <CardContent item={item} />}
                            </>
                        )}
                    </GridListItem>
                )}
            </GridList>
        </section>
    );
};

const CardContent = ({ item }: { item: BoardItem }) => {
    const hasFooter = item.reference || item.meta || item.assignee;
    return (
        <div className="flex flex-col gap-2">
            {item.labels && item.labels.length > 0 && (
                <div className="flex flex-wrap gap-1 pr-6">
                    {item.labels.map((l) => (
                        <Badge key={l.label} size="sm" color={l.color ?? "gray"}>
                            {l.label}
                        </Badge>
                    ))}
                </div>
            )}
            <div>
                <p className="text-sm font-medium text-primary">{item.title}</p>
                {item.description && <p className="mt-1 line-clamp-2 text-sm text-tertiary">{item.description}</p>}
            </div>
            {hasFooter && (
                <div className="flex items-center gap-2 text-xs text-tertiary">
                    {item.reference && <span className="font-medium">{item.reference}</span>}
                    {item.meta}
                    {item.assignee && (
                        <span className="ml-auto flex shrink-0" title={item.assignee.name}>
                            <Avatar size="xs" src={item.assignee.avatarUrl} alt={item.assignee.name} initials={item.assignee.initials ?? initialsOf(item.assignee.name)} />
                            <span className="sr-only">Assigned to {item.assignee.name}</span>
                        </span>
                    )}
                </div>
            )}
        </div>
    );
};

/** Columns of cards that people drag to change an item's stage and order: a kanban board for tasks, tickets, deals or orders. */
export const Board = <T extends BoardItem = BoardItem>({
    columns,
    items: itemsProp,
    defaultItems,
    onItemsChange,
    onItemMove,
    onItemPress,
    onAddItemPress,
    renderItem,
    size = "md",
    maxColumnHeight,
    isReadOnly,
    isLoading,
    emptyState = "No items",
    "aria-label": ariaLabel = "Board",
    className,
}: BoardProps<T>) => {
    const sm = size === "sm";
    const [items, setItems] = useControlledState<T[]>(itemsProp, defaultItems ?? [], onItemsChange);
    // Drops resolve asynchronously, so they read the latest items from a ref.
    const latest = useRef(items);
    latest.current = items;
    const dragType = `application/x-compass-board-${useId().replace(/[^a-z0-9]/gi, "").toLowerCase()}`;

    const byColumn = useMemo(() => {
        const map = new Map<string, T[]>(columns.map((c) => [c.id, []]));
        for (const item of items) map.get(item.columnId)?.push(item);
        return map;
    }, [columns, items]);

    const onDrop = (ids: string[], columnId: string, targetId?: string, position?: "before" | "after") => {
        const before = latest.current;
        const next = moveItems(before, ids, columnId, targetId, position);
        if (!next) return;
        latest.current = next;
        setItems(next);
        if (!onItemMove) return;
        const moved = new Set(ids);
        const column = next.filter((i) => i.columnId === columnId);
        const first = column.findIndex((i) => moved.has(i.id));
        const movedIds = column.filter((i) => moved.has(i.id)).map((i) => i.id);
        onItemMove({
            itemIds: movedIds,
            fromColumnId: before.find((i) => i.id === movedIds[0])?.columnId ?? columnId,
            toColumnId: columnId,
            index: first,
            previousItemId: column[first - 1]?.id,
            nextItemId: column[first + movedIds.length]?.id,
        });
    };

    if (isLoading) {
        return (
            <SkeletonRegion label="Loading board" className={cx("flex items-start gap-4 overflow-x-auto", className)}>
                {[3, 2, 1].map((cards, c) => (
                    <div key={c} className={cx("flex shrink-0 flex-col gap-2 rounded-xl bg-secondary", sm ? "w-64 p-2" : "w-72 p-3")}>
                        <Skeleton variant="text" className="my-2 w-24" />
                        {Array.from({ length: cards }, (_, i) => (
                            <div key={i} className="flex flex-col gap-2.5 rounded-lg bg-primary p-3.5 ring-1 ring-secondary ring-inset">
                                <Skeleton variant="text" className="w-4/5" />
                                <Skeleton variant="text" className="w-2/5" />
                            </div>
                        ))}
                    </div>
                ))}
            </SkeletonRegion>
        );
    }

    // relative: absolutely placed parts of cards (screen-reader text) must be clipped by this scroll box, not widen the page.
    return (
        <section aria-label={ariaLabel} data-readonly={isReadOnly || undefined} className={cx("relative flex items-start gap-4 overflow-x-auto pb-1", className)}>
            {columns.map((column) => (
                <Column
                    key={column.id}
                    column={column}
                    items={byColumn.get(column.id) ?? []}
                    dragType={dragType}
                    sm={sm}
                    onDrop={onDrop}
                    board={{ onItemPress, onAddItemPress, renderItem, maxColumnHeight, isReadOnly, emptyState }}
                />
            ))}
        </section>
    );
};
