"use client";

import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useControlledState } from "@react-stately/utils";
import { ArrowDown, ArrowUp, ChevronRight, ChevronsUpDown, Columns3, EllipsisVertical, EyeOff, Pin, Undo2 } from "@/components/ui/icons";
import { Button as AriaButton } from "react-aria-components";
import { Button } from "@/components/ui/base/buttons/button";
import { Checkbox } from "@/components/ui/base/checkbox/checkbox";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";
import { useRemScale } from "@/hooks/use-rem-scale";
import { cx } from "@/utils/cx";

export type DataGridPin = "left" | "right";

export interface DataGridEditorOption {
    id: string;
    label: string;
}

export interface DataGridColumn<T> {
    /** Identifies the column in widths, pinning, hiding, sorting and `onCellEdit`. Also the default key read from the row. */
    id: string;
    /** The column heading. */
    header: string;
    /** Renders the cell. Default: the value from `getValue` as text. */
    cell?: (row: T) => ReactNode;
    /** The raw value, used for the default cell text and as the starting value when editing. Default `row[id]`. */
    getValue?: (row: T) => unknown;
    /** Starting width in pixels. Default 160. Columns that were not resized share any spare width. On a laptop it shrinks with the rest of the app. */
    width?: number;
    /** Narrowest the column can be resized to. Default 72. */
    minWidth?: number;
    /** Widest the column can be resized to. Default 640. */
    maxWidth?: number;
    /** `end` right-aligns the heading and cells; use it for numbers and amounts. */
    align?: "start" | "end";
    /** Pins the column to an edge on first render, so it stays visible while the rest scrolls sideways. */
    pin?: DataGridPin;
    /** Marks the cell that names the row (e.g. the invoice number) for screen readers. */
    isRowHeader?: boolean;
    /** Shows sort controls. Sorting itself is yours: handle `onSortChange` and pass sorted `rows`. */
    allowsSorting?: boolean;
    /** Default true. */
    allowsResizing?: boolean;
    /** Default true. Set false for columns people must always see. */
    allowsHiding?: boolean;
    /** Default true. */
    allowsPinning?: boolean;
    /** Makes the cells editable in place: a text field, a number field, or a list of options. */
    editor?: "text" | "number" | { options: DataGridEditorOption[] };
    /** Return false for rows whose cell in this column must stay read-only. */
    isEditable?: (row: T) => boolean;
    /** Return a message to reject an edit (shown under the cell), or nothing to accept it. */
    validate?: (value: string, row: T) => string | null | undefined;
}

export interface DataGridSortDescriptor {
    column: string;
    direction: "ascending" | "descending";
}

export interface DataGridPinnedColumns {
    left?: string[];
    right?: string[];
}

export interface DataGridCellEdit<T> {
    rowId: string;
    columnId: string;
    /** The new value as text (an option's `id` for option editors). */
    value: string;
    row: T;
}

export interface DataGridProps<T> {
    /** Names the grid for screen readers, e.g. "Invoices". */
    "aria-label": string;
    /** The columns, in display order. */
    columns: DataGridColumn<T>[];
    /** The rows to show. Pass them already sorted and filtered. */
    rows: T[];
    /** A stable id for each row. Default `row.id`. */
    getRowId?: (row: T) => string;
    /** Row density: `sm` 40px rows, `md` (default) 52px rows. */
    size?: "sm" | "md";
    /** A fixed height (e.g. 480 or "60vh"; a number is pixels and shrinks with the app on a laptop). The header stays in place, the body scrolls, and only the rows in view are rendered, so long lists stay fast. */
    height?: number | string;
    /** Ids of hidden columns (controlled). */
    hiddenColumns?: string[];
    /** Ids of columns hidden on first render (uncontrolled). */
    defaultHiddenColumns?: string[];
    /** Called with the new list of hidden column ids when a column is shown or hidden. */
    onHiddenColumnsChange?: (ids: string[]) => void;
    /** Pinned column ids per edge (controlled). */
    pinnedColumns?: DataGridPinnedColumns;
    /** Pinned columns on first render (uncontrolled). Default: each column's `pin`. */
    defaultPinnedColumns?: DataGridPinnedColumns;
    /** Called with the new pinned columns when a column is pinned or unpinned. */
    onPinnedColumnsChange?: (pinned: DataGridPinnedColumns) => void;
    /** Widths in pixels by column id (controlled). Save these to remember a person's layout. They are full-size pixels: on a laptop the columns are drawn smaller, but the saved numbers stay the same. */
    columnWidths?: Record<string, number>;
    /** Widths on first render (uncontrolled). */
    defaultColumnWidths?: Record<string, number>;
    /** Called with the new widths when a column is resized or reset. */
    onColumnWidthsChange?: (widths: Record<string, number>) => void;
    /** The current sort, shown in the header. */
    sortDescriptor?: DataGridSortDescriptor;
    /** Called when a sortable heading is pressed. Sort your data and pass the new `rows` and `sortDescriptor`. */
    onSortChange?: (sort: DataGridSortDescriptor) => void;
    /** `multiple` adds a checkbox column with select all. Default `none`. */
    selectionMode?: "none" | "multiple";
    /** Selected row ids (controlled). */
    selectedKeys?: Iterable<string>;
    /** Selected row ids on first render (uncontrolled). */
    defaultSelectedKeys?: Iterable<string>;
    /** Called with the selected row ids when the selection changes. */
    onSelectionChange?: (keys: Set<string>) => void;
    /** Adds an expand button to each row and renders this under an expanded row. */
    renderExpandedRow?: (row: T) => ReactNode;
    /** Expanded row ids (controlled). */
    expandedKeys?: Iterable<string>;
    /** Expanded row ids on first render (uncontrolled). */
    defaultExpandedKeys?: Iterable<string>;
    /** Called with the expanded row ids when a row is expanded or collapsed. */
    onExpandedChange?: (keys: Set<string>) => void;
    /** Called when an edit is accepted. Update your data here; the grid shows whatever `rows` says. */
    onCellEdit?: (edit: DataGridCellEdit<T>) => void;
    /** Shown instead of rows when `rows` is empty, e.g. an EmptyState. */
    emptyState?: ReactNode;
    className?: string;
}

const UTIL_SELECT = "__select";
const UTIL_EXPAND = "__expand";
const DEFAULT_WIDTH = 160;
const DEFAULT_MIN = 72;
const DEFAULT_MAX = 640;
const OVERSCAN = 6;
const ESTIMATED_PANEL = 160;

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

interface LaidOutColumn<T> {
    id: string;
    /** Undefined for the checkbox and expand columns. */
    column?: DataGridColumn<T>;
    width: number;
    pin?: DataGridPin;
    /** Distance from the pinned edge, for sticky positioning. */
    offset: number;
    /** Left edge within the row. */
    x: number;
    /** The pinned column next to the scrolling area, which draws the dividing line. */
    isPinEdge?: boolean;
}

const cellText = (value: unknown) => (value === null || value === undefined ? "" : String(value));

/**
 * A data table for back-office lists: resizable, pinnable and hideable columns, in-place editing, expandable rows and
 * virtualized scrolling. For simple, short tables use `Table`.
 *
 * Keyboard: arrow keys move between cells; Home and End jump along a row (with Ctrl, to the first or last row);
 * Enter or F2 edits a cell, Enter saves and Escape cancels; Space selects or expands a row. On a column heading,
 * Enter sorts, Alt+Down opens the column menu and Shift+Left/Right resizes.
 */
export const DataGrid = <T extends object>({
    "aria-label": ariaLabel,
    columns,
    rows,
    getRowId = (row) => String((row as { id?: unknown }).id),
    size = "md",
    height,
    hiddenColumns: hiddenProp,
    defaultHiddenColumns,
    onHiddenColumnsChange,
    pinnedColumns: pinnedProp,
    defaultPinnedColumns,
    onPinnedColumnsChange,
    columnWidths: widthsProp,
    defaultColumnWidths,
    onColumnWidthsChange,
    sortDescriptor,
    onSortChange,
    selectionMode = "none",
    selectedKeys: selectedProp,
    defaultSelectedKeys,
    onSelectionChange,
    renderExpandedRow,
    expandedKeys: expandedProp,
    defaultExpandedKeys,
    onExpandedChange,
    onCellEdit,
    emptyState,
    className,
}: DataGridProps<T>) => {
    const sm = size === "sm";
    // Sizes below are in pixels at full size. On a laptop the app draws everything smaller (src/styles/index.css),
    // so they are multiplied by the current scale to shrink with the text. Saved column widths stay in full-size pixels.
    const scale = useRemScale();
    const rowHeight = Math.round((sm ? 40 : 52) * scale);
    const headerHeight = Math.round((sm ? 36 : 44) * scale);
    const isVirtualized = height !== undefined;

    /* ---------- state ---------- */
    const [hidden, setHidden] = useControlledState(hiddenProp, defaultHiddenColumns ?? [], onHiddenColumnsChange);
    const [pinned, setPinned] = useControlledState(
        pinnedProp,
        defaultPinnedColumns ?? {
            left: columns.filter((c) => c.pin === "left").map((c) => c.id),
            right: columns.filter((c) => c.pin === "right").map((c) => c.id),
        },
        onPinnedColumnsChange,
    );
    const [widths, setWidths] = useControlledState(widthsProp, defaultColumnWidths ?? {}, onColumnWidthsChange);
    const selectedSet = useMemo(() => (selectedProp ? new Set(selectedProp) : undefined), [selectedProp]);
    const [initialSelected] = useState(() => new Set(defaultSelectedKeys ?? []));
    const [selected, setSelected] = useControlledState(selectedSet, initialSelected, onSelectionChange);
    const expandedSet = useMemo(() => (expandedProp ? new Set(expandedProp) : undefined), [expandedProp]);
    const [initialExpanded] = useState(() => new Set(defaultExpandedKeys ?? []));
    const [expanded, setExpanded] = useControlledState(expandedSet, initialExpanded, onExpandedChange);

    const [focus, setFocus] = useState({ row: -1, col: 0 });
    const [editing, setEditing] = useState<{ rowId: string; columnId: string; initial?: string } | null>(null);
    const [menuColumn, setMenuColumn] = useState<string | null>(null);
    const [scrollTop, setScrollTop] = useState(0);
    const [viewport, setViewport] = useState({ width: 0, height: 0 });
    const [panelHeights, setPanelHeights] = useState<Record<string, number>>({});
    const [announcement, setAnnouncement] = useState("");

    const scroller = useRef<HTMLDivElement>(null);
    const pendingFocus = useRef(false);

    useLayoutEffect(() => {
        const el = scroller.current;
        if (!el) return;
        const measure = () => setViewport((v) => (v.width === el.clientWidth && v.height === el.clientHeight ? v : { width: el.clientWidth, height: el.clientHeight }));
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    /* ---------- column layout ---------- */
    const hasExpander = !!renderExpandedRow;
    const hasSelection = selectionMode === "multiple";

    const layout = useMemo(() => {
        const visible = columns.filter((c) => !hidden.includes(c.id));
        const pinOf = (c: DataGridColumn<T>): DataGridPin | undefined => (pinned.left?.includes(c.id) ? "left" : pinned.right?.includes(c.id) ? "right" : undefined);
        const left = visible.filter((c) => pinOf(c) === "left");
        const right = visible.filter((c) => pinOf(c) === "right");
        const middle = visible.filter((c) => !pinOf(c));

        const out: LaidOutColumn<T>[] = [];
        if (hasSelection) out.push({ id: UTIL_SELECT, width: Math.round((sm ? 40 : 48) * scale), pin: "left", offset: 0, x: 0 });
        if (hasExpander) out.push({ id: UTIL_EXPAND, width: Math.round((sm ? 36 : 44) * scale), pin: "left", offset: 0, x: 0 });
        const base = (c: DataGridColumn<T>) => Math.round(clamp(widths[c.id] ?? c.width ?? DEFAULT_WIDTH, c.minWidth ?? DEFAULT_MIN, c.maxWidth ?? DEFAULT_MAX) * scale);
        for (const c of left) out.push({ id: c.id, column: c, width: base(c), pin: "left", offset: 0, x: 0 });
        for (const c of middle) out.push({ id: c.id, column: c, width: base(c), offset: 0, x: 0 });
        for (const c of right) out.push({ id: c.id, column: c, width: base(c), pin: "right", offset: 0, x: 0 });

        // Share spare width between the scrolling columns nobody has resized.
        const total = out.reduce((sum, c) => sum + c.width, 0);
        const spare = viewport.width - total;
        const growable = out.filter((c) => c.column && !c.pin && widths[c.id] === undefined);
        if (spare > 0 && growable.length > 0) {
            const growTotal = growable.reduce((sum, c) => sum + c.width, 0);
            let given = 0;
            growable.forEach((c, i) => {
                const extra = i === growable.length - 1 ? spare - given : Math.floor((spare * c.width) / growTotal);
                c.width += extra;
                given += extra;
            });
        }

        let x = 0;
        for (const c of out) {
            c.x = x;
            x += c.width;
        }
        let offset = 0;
        const lefts = out.filter((c) => c.pin === "left");
        lefts.forEach((c, i) => {
            c.offset = offset;
            offset += c.width;
            c.isPinEdge = i === lefts.length - 1 && lefts.some((l) => l.column);
        });
        const leftWidth = offset;
        offset = 0;
        const rights = out.filter((c) => c.pin === "right").reverse();
        rights.forEach((c, i) => {
            c.offset = offset;
            offset += c.width;
            c.isPinEdge = i === rights.length - 1;
        });
        return { cols: out, total: x, leftWidth, rightWidth: offset };
    }, [columns, hidden, pinned, widths, viewport.width, hasSelection, hasExpander, sm, scale]);

    const { cols } = layout;
    const colCount = cols.length;

    /* ---------- vertical layout (virtualization) ---------- */
    const rowIds = useMemo(() => rows.map(getRowId), [rows, getRowId]);
    const hasExpanded = hasExpander && expanded.size > 0;

    const tops = useMemo(() => {
        if (!isVirtualized || !hasExpanded) return null;
        const t = new Float64Array(rows.length + 1);
        for (let i = 0; i < rows.length; i++) {
            const id = rowIds[i];
            t[i + 1] = t[i] + rowHeight + (expanded.has(id) ? (panelHeights[id] ?? ESTIMATED_PANEL) : 0);
        }
        return t;
    }, [isVirtualized, hasExpanded, rows.length, rowIds, expanded, panelHeights, rowHeight]);

    const topOf = useCallback((i: number) => (tops ? tops[i] : i * rowHeight), [tops, rowHeight]);
    const totalHeight = topOf(rows.length);

    const indexAt = useCallback(
        (y: number) => {
            if (!tops) return clamp(Math.floor(y / rowHeight), 0, Math.max(0, rows.length - 1));
            let lo = 0;
            let hi = rows.length - 1;
            while (lo < hi) {
                const mid = (lo + hi + 1) >> 1;
                if (tops[mid] <= y) lo = mid;
                else hi = mid - 1;
            }
            return lo;
        },
        [tops, rowHeight, rows.length],
    );

    const bodyViewport = Math.max(0, viewport.height - headerHeight);
    const first = isVirtualized ? Math.max(0, indexAt(scrollTop) - OVERSCAN) : 0;
    const last = isVirtualized ? Math.min(rows.length, indexAt(scrollTop + bodyViewport) + 1 + OVERSCAN) : rows.length;

    const onPanelHeight = useCallback((id: string, h: number) => {
        setPanelHeights((prev) => (prev[id] === h ? prev : { ...prev, [id]: h }));
    }, []);

    /* ---------- focus ---------- */
    const focusRow = clamp(focus.row, -1, rows.length - 1);
    const focusCol = clamp(focus.col, 0, Math.max(0, colCount - 1));
    // The grid is one tab stop. If the focused row is scrolled out of the rendered window, the heading takes it.
    const tabRow = focusRow >= first && focusRow < last ? focusRow : -1;

    const moveTo = useCallback(
        (row: number, col: number) => {
            const r = clamp(row, -1, rows.length - 1);
            const c = clamp(col, 0, colCount - 1);
            const el = scroller.current;
            if (el) {
                if (isVirtualized && r >= 0) {
                    const top = topOf(r);
                    const visibleHeight = el.clientHeight - headerHeight;
                    let next = el.scrollTop;
                    if (top < next) next = top;
                    else if (top + rowHeight > next + visibleHeight) next = top + rowHeight - visibleHeight;
                    if (next !== el.scrollTop) {
                        el.scrollTop = next;
                        setScrollTop(next);
                    }
                }
                const target = cols[c];
                if (target && !target.pin) {
                    const min = target.x - layout.leftWidth;
                    const max = target.x + target.width - (el.clientWidth - layout.rightWidth);
                    if (el.scrollLeft > min) el.scrollLeft = min;
                    else if (el.scrollLeft < max) el.scrollLeft = max;
                }
            }
            pendingFocus.current = true;
            setFocus({ row: r, col: c });
        },
        [rows.length, colCount, isVirtualized, topOf, headerHeight, rowHeight, cols, layout.leftWidth, layout.rightWidth],
    );

    useEffect(() => {
        if (!pendingFocus.current) return;
        pendingFocus.current = false;
        scroller.current?.querySelector<HTMLElement>(`[data-r="${focusRow}"][data-c="${focusCol}"]`)?.focus({ preventScroll: isVirtualized });
    });

    /* ---------- actions ---------- */
    const toggleSelected = (id: string) => {
        const next = new Set(selected);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setSelected(next);
    };
    const allSelected = rows.length > 0 && rowIds.every((id) => selected.has(id));
    const someSelected = !allSelected && rowIds.some((id) => selected.has(id));
    const toggleAll = () => setSelected(allSelected ? new Set() : new Set(rowIds));

    const toggleExpanded = (id: string) => {
        const next = new Set(expanded);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setExpanded(next);
    };

    const sortBy = (column: DataGridColumn<T>, direction?: "ascending" | "descending") => {
        if (!column.allowsSorting) return;
        const next = direction ?? (sortDescriptor?.column === column.id && sortDescriptor.direction === "ascending" ? "descending" : "ascending");
        onSortChange?.({ column: column.id, direction: next });
    };

    /** `width` is on screen; it is saved in full-size pixels. */
    const resize = (column: DataGridColumn<T>, width: number) => {
        const next = Math.round(clamp(width / scale, column.minWidth ?? DEFAULT_MIN, column.maxWidth ?? DEFAULT_MAX));
        if (widths[column.id] !== next) setWidths({ ...widths, [column.id]: next });
    };

    const pin = (id: string, edge: DataGridPin | null) => {
        const left = (pinned.left ?? []).filter((c) => c !== id);
        const right = (pinned.right ?? []).filter((c) => c !== id);
        if (edge === "left") left.push(id);
        if (edge === "right") right.unshift(id);
        setPinned({ left, right });
    };

    const canEdit = (column: DataGridColumn<T> | undefined, row: T) => !!column?.editor && !!onCellEdit && (column.isEditable?.(row) ?? true);

    const startEdit = (rowIndex: number, col: LaidOutColumn<T>, initial?: string) => {
        if (!col.column || !canEdit(col.column, rows[rowIndex])) return false;
        setEditing({ rowId: rowIds[rowIndex], columnId: col.id, initial });
        return true;
    };

    const finishEdit = (commit: { value: string } | null, then?: { row: number; col: number }) => {
        if (editing && commit) {
            const index = rowIds.indexOf(editing.rowId);
            const column = columns.find((c) => c.id === editing.columnId);
            if (index >= 0 && column && cellText((column.getValue ?? ((r: T) => (r as Record<string, unknown>)[column.id]))(rows[index])) !== commit.value) {
                onCellEdit?.({ rowId: editing.rowId, columnId: editing.columnId, value: commit.value, row: rows[index] });
                setAnnouncement(`${column.header} saved.`);
            }
        }
        setEditing(null);
        if (then) moveTo(then.row, then.col);
        else pendingFocus.current = true;
    };

    /* ---------- keyboard ---------- */
    const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
        const target = e.target as HTMLElement;
        const cell = target.closest<HTMLElement>("[data-c]");
        if (!cell || editing) return;
        // Focus is on a control inside the cell: leave its keys alone, except Escape, which returns to the cell.
        if (target !== cell) {
            if (e.key === "Escape") {
                e.preventDefault();
                cell.focus();
            }
            return;
        }
        const r = Number(cell.dataset.r);
        const c = Number(cell.dataset.c);
        const col = cols[c];
        const page = Math.max(1, Math.floor(bodyViewport / rowHeight) - 1) || 10;
        const done = () => e.preventDefault();

        if (r === -1 && col?.column) {
            if (e.shiftKey && (e.key === "ArrowLeft" || e.key === "ArrowRight") && col.column.allowsResizing !== false) {
                const step = (e.key === "ArrowRight" ? 16 : -16) * (col.pin === "right" ? -1 : 1);
                resize(col.column, col.width + step * scale);
                return done();
            }
            if (e.altKey && e.key === "ArrowDown") {
                setMenuColumn(col.id);
                return done();
            }
            if (e.key === "Enter" && col.column.allowsSorting) {
                sortBy(col.column);
                return done();
            }
        }

        switch (e.key) {
            case "ArrowRight":
                moveTo(r, c + 1);
                return done();
            case "ArrowLeft":
                moveTo(r, c - 1);
                return done();
            case "ArrowDown":
                moveTo(r + 1, c);
                return done();
            case "ArrowUp":
                moveTo(r - 1, c);
                return done();
            case "Home":
                moveTo(e.ctrlKey || e.metaKey ? 0 : r, 0);
                return done();
            case "End":
                moveTo(e.ctrlKey || e.metaKey ? rows.length - 1 : r, colCount - 1);
                return done();
            case "PageDown":
                moveTo(Math.max(r, 0) + page, c);
                return done();
            case "PageUp":
                moveTo(Math.max(r - page, 0), c);
                return done();
        }

        if (col?.id === UTIL_SELECT && (e.key === " " || e.key === "Enter")) {
            if (r === -1) toggleAll();
            else toggleSelected(rowIds[r]);
            return done();
        }
        if (r < 0) return;
        if (col?.id === UTIL_EXPAND && (e.key === " " || e.key === "Enter")) {
            toggleExpanded(rowIds[r]);
            return done();
        }
        if (e.key === "Enter" || e.key === "F2") {
            if (startEdit(r, col)) return done();
            const inner = cell.querySelector<HTMLElement>("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]");
            if (inner) {
                inner.focus();
                return done();
            }
            return;
        }
        // Typing on an editable text cell starts editing with that character.
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== " " && col?.column && typeof col.column.editor === "string") {
            if (startEdit(r, col, e.key)) done();
        }
    };

    /* ---------- pointer resize ---------- */
    const onResizeStart = (e: ReactPointerEvent<HTMLDivElement>, col: LaidOutColumn<T>) => {
        if (!col.column) return;
        e.preventDefault();
        e.stopPropagation();
        const handle = e.currentTarget;
        const column = col.column;
        const startX = e.clientX;
        const startWidth = col.width;
        const direction = col.pin === "right" ? -1 : 1;
        handle.setPointerCapture(e.pointerId);
        const move = (ev: PointerEvent) => resize(column, startWidth + (ev.clientX - startX) * direction);
        const stop = () => {
            handle.removeEventListener("pointermove", move);
            handle.removeEventListener("pointerup", stop);
            handle.removeEventListener("pointercancel", stop);
        };
        handle.addEventListener("pointermove", move);
        handle.addEventListener("pointerup", stop);
        handle.addEventListener("pointercancel", stop);
    };

    /* ---------- rendering ---------- */
    const cellStyle = (col: LaidOutColumn<T>): CSSProperties => ({
        width: col.width,
        ...(col.pin === "left" ? { left: col.offset } : col.pin === "right" ? { right: col.offset } : null),
    });
    const pad = sm ? "px-3" : "px-4";
    const focusCell = "outline-focus-ring focus-visible:outline-2 focus-visible:-outline-offset-2";
    const pinClass = (col: LaidOutColumn<T>) =>
        cx(col.pin && "sticky z-1", col.isPinEdge && (col.pin === "left" ? "border-r border-secondary" : "border-l border-secondary"));

    const headerCells = cols.map((col, c) => {
        const tabIndex = tabRow === -1 && focusCol === c ? 0 : -1;
        const common = {
            key: col.id,
            "data-r": -1,
            "data-c": c,
            "aria-colindex": c + 1,
            tabIndex,
            style: cellStyle(col),
            onFocus: () => setFocus((f) => (f.row === -1 && f.col === c ? f : { row: -1, col: c })),
        };
        if (col.id === UTIL_SELECT) {
            return (
                <div {...common} role="columnheader" className={cx("flex shrink-0 items-center justify-center bg-secondary", focusCell, pinClass(col))}>
                    <Checkbox aria-label="Select all rows" size="sm" excludeFromTabOrder isSelected={allSelected} isIndeterminate={someSelected} onChange={toggleAll} />
                </div>
            );
        }
        if (col.id === UTIL_EXPAND || !col.column) {
            return (
                <div {...common} role="columnheader" className={cx("shrink-0 bg-secondary", focusCell, pinClass(col))}>
                    <span className="sr-only">Details</span>
                </div>
            );
        }
        const column = col.column;
        const sorted = sortDescriptor?.column === column.id ? sortDescriptor.direction : undefined;
        const end = column.align === "end";
        const canPin = column.allowsPinning !== false;
        const canHide = column.allowsHiding !== false;
        const hasMenu = canPin || canHide || column.allowsSorting || widths[column.id] !== undefined;
        return (
            <div
                {...common}
                role="columnheader"
                aria-sort={column.allowsSorting ? (sorted ?? "none") : undefined}
                className={cx("group/head relative flex shrink-0 items-center gap-1 bg-secondary", pad, end && "flex-row-reverse", focusCell, pinClass(col))}
            >
                {column.allowsSorting ? (
                    <AriaButton
                        excludeFromTabOrder
                        onPress={() => sortBy(column)}
                        className={cx("flex min-w-0 cursor-pointer items-center gap-1 rounded text-xs font-semibold text-quaternary outline-focus-ring", end && "flex-row-reverse")}
                    >
                        <span className="truncate">{column.header}</span>
                        {sorted ? (
                            <ArrowDown aria-hidden="true" className={cx("size-3 shrink-0 stroke-[3px] text-fg-quaternary", sorted === "ascending" && "rotate-180")} />
                        ) : (
                            <ChevronsUpDown aria-hidden="true" className="size-3 shrink-0 stroke-[3px] text-fg-quaternary" />
                        )}
                    </AriaButton>
                ) : (
                    <span className="truncate text-xs font-semibold text-quaternary">{column.header}</span>
                )}

                {hasMenu && (
                    <Dropdown.Root isOpen={menuColumn === column.id} onOpenChange={(open) => setMenuColumn(open ? column.id : null)}>
                        <AriaButton
                            excludeFromTabOrder
                            aria-label={`${column.header} column options`}
                            className={cx(
                                // Laid over the end of the heading so it doesn't take width from the label.
                                "absolute top-1/2 flex -translate-y-1/2 cursor-pointer rounded bg-secondary p-0.5 text-fg-quaternary opacity-0 outline-focus-ring transition duration-fast group-focus-within/head:opacity-100 group-hover/head:opacity-100 hover:text-fg-quaternary_hover focus-visible:outline-2 pointer-coarse:opacity-100",
                                end ? "left-2" : "right-2",
                                menuColumn === column.id && "opacity-100",
                            )}
                        >
                            <EllipsisVertical aria-hidden="true" className="size-4" />
                        </AriaButton>
                        <Dropdown.Popover className="w-52">
                            <Dropdown.Menu
                                onAction={(key) => {
                                    if (key === "asc") sortBy(column, "ascending");
                                    if (key === "desc") sortBy(column, "descending");
                                    if (key === "pin-left") pin(column.id, "left");
                                    if (key === "pin-right") pin(column.id, "right");
                                    if (key === "unpin") pin(column.id, null);
                                    if (key === "hide") {
                                        setHidden([...hidden, column.id]);
                                        setAnnouncement(`${column.header} column hidden.`);
                                    }
                                    if (key === "reset") {
                                        const { [column.id]: _removed, ...rest } = widths;
                                        setWidths(rest);
                                    }
                                }}
                            >
                                {column.allowsSorting && <Dropdown.Item id="asc" icon={ArrowUp} label="Sort ascending" />}
                                {column.allowsSorting && <Dropdown.Item id="desc" icon={ArrowDown} label="Sort descending" />}
                                {column.allowsSorting && (canPin || canHide) && <Dropdown.Separator />}
                                {canPin && col.pin !== "left" && <Dropdown.Item id="pin-left" icon={Pin} label="Pin to left" />}
                                {canPin && col.pin !== "right" && <Dropdown.Item id="pin-right" icon={Pin} label="Pin to right" />}
                                {canPin && col.pin && <Dropdown.Item id="unpin" icon={Undo2} label="Unpin" />}
                                {canHide && <Dropdown.Item id="hide" icon={EyeOff} label="Hide column" />}
                                {widths[column.id] !== undefined && <Dropdown.Item id="reset" icon={Undo2} label="Reset width" />}
                            </Dropdown.Menu>
                        </Dropdown.Popover>
                    </Dropdown.Root>
                )}

                {column.allowsResizing !== false && (
                    <div
                        role="separator"
                        aria-orientation="vertical"
                        aria-label={`Resize ${column.header} column`}
                        aria-valuenow={Math.round(col.width / scale)}
                        aria-valuemin={column.minWidth ?? DEFAULT_MIN}
                        aria-valuemax={column.maxWidth ?? DEFAULT_MAX}
                        onPointerDown={(e) => onResizeStart(e, col)}
                        onDoubleClick={() => {
                            const { [column.id]: _removed, ...rest } = widths;
                            setWidths(rest);
                        }}
                        className={cx(
                            "group/resize absolute inset-y-0 z-1 flex w-3 cursor-col-resize touch-none justify-center",
                            col.pin === "right" ? "-left-1.5" : "-right-1.5",
                        )}
                    >
                        <span className="h-full w-0.5 bg-transparent transition duration-fast group-hover/resize:bg-brand-solid group-active/resize:bg-brand-solid" />
                    </div>
                )}
            </div>
        );
    });

    const renderRow = (row: T, r: number) => {
        const id = rowIds[r];
        const isSelected = selected.has(id);
        const isExpanded = hasExpander && expanded.has(id);
        return (
            <div key={id} role="rowgroup" className="contents">
                <div
                    role="row"
                    aria-rowindex={r + 2}
                    aria-selected={hasSelection ? isSelected : undefined}
                    aria-expanded={hasExpander ? isExpanded : undefined}
                    className={cx("group/row flex min-w-full border-b border-secondary transition-colors duration-fast hover:bg-secondary", isSelected ? "bg-secondary" : "bg-primary")}
                    style={{ width: layout.total, height: rowHeight }}
                >
                    {cols.map((col, c) => {
                        const tabIndex = tabRow === r && focusCol === c ? 0 : -1;
                        const common = {
                            key: col.id,
                            "data-r": r,
                            "data-c": c,
                            "aria-colindex": c + 1,
                            tabIndex,
                            style: cellStyle(col),
                            onFocus: () => setFocus((f) => (f.row === r && f.col === c ? f : { row: r, col: c })),
                        };
                        if (col.id === UTIL_SELECT) {
                            return (
                                <div {...common} role="gridcell" className={cx("flex shrink-0 items-center justify-center bg-inherit", focusCell, pinClass(col))}>
                                    <Checkbox aria-label="Select row" size="sm" excludeFromTabOrder isSelected={isSelected} onChange={() => toggleSelected(id)} />
                                </div>
                            );
                        }
                        if (col.id === UTIL_EXPAND || !col.column) {
                            return (
                                <div {...common} role="gridcell" className={cx("flex shrink-0 items-center justify-center bg-inherit", focusCell, pinClass(col))}>
                                    <AriaButton
                                        excludeFromTabOrder
                                        aria-label={isExpanded ? "Hide details" : "Show details"}
                                        aria-expanded={isExpanded}
                                        onPress={() => toggleExpanded(id)}
                                        className="flex cursor-pointer rounded p-1 text-fg-quaternary outline-focus-ring hover:bg-primary_hover hover:text-fg-quaternary_hover focus-visible:outline-2"
                                    >
                                        <ChevronRight aria-hidden="true" className={cx("size-4 transition-transform duration-fast", isExpanded && "rotate-90")} />
                                    </AriaButton>
                                </div>
                            );
                        }
                        const column = col.column;
                        const value = (column.getValue ?? ((x: T) => (x as Record<string, unknown>)[column.id]))(row);
                        const editable = canEdit(column, row);
                        const isEditing = editing?.rowId === id && editing.columnId === column.id;
                        const end = column.align === "end";
                        return (
                            <div
                                {...common}
                                role={column.isRowHeader ? "rowheader" : "gridcell"}
                                aria-readonly={onCellEdit ? !editable : undefined}
                                onDoubleClick={editable && !isEditing ? () => startEdit(r, col) : undefined}
                                className={cx(
                                    "relative flex shrink-0 items-center bg-inherit text-sm",
                                    pad,
                                    end && "justify-end text-right tabular-nums",
                                    column.isRowHeader ? "font-medium text-primary" : "text-tertiary",
                                    editable && !isEditing && "cursor-text hover:ring-1 hover:ring-primary hover:ring-inset",
                                    focusCell,
                                    pinClass(col),
                                    isEditing && "z-2",
                                )}
                            >
                                {isEditing ? (
                                    <CellEditor
                                        column={column}
                                        row={row}
                                        value={cellText(value)}
                                        initial={editing.initial}
                                        align={end ? "end" : "start"}
                                        onCommit={(v, direction) => {
                                            const then =
                                                direction === "down"
                                                    ? { row: Math.min(r + 1, rows.length - 1), col: c }
                                                    : direction === "next"
                                                      ? { row: r, col: Math.min(c + 1, colCount - 1) }
                                                      : direction === "previous"
                                                        ? { row: r, col: Math.max(c - 1, 0) }
                                                        : undefined;
                                            finishEdit({ value: v }, then);
                                        }}
                                        onCancel={() => finishEdit(null)}
                                    />
                                ) : (
                                    <span className="min-w-0 truncate">{column.cell ? column.cell(row) : cellText(value)}</span>
                                )}
                            </div>
                        );
                    })}
                </div>
                {isExpanded && (
                    <ExpandedPanel id={id} rowIndex={r} colCount={colCount} width={viewport.width || undefined} onHeight={isVirtualized ? onPanelHeight : undefined}>
                        {renderExpandedRow?.(row)}
                    </ExpandedPanel>
                )}
            </div>
        );
    };

    const body: ReactNode[] = [];
    for (let r = first; r < last; r++) body.push(renderRow(rows[r], r));

    return (
        <div className={cx("relative isolate overflow-hidden rounded-xl bg-primary shadow-xs ring-1 ring-secondary", className)}>
            <div
                ref={scroller}
                role="grid"
                aria-label={ariaLabel}
                aria-rowcount={rows.length + 1}
                aria-colcount={colCount}
                aria-multiselectable={hasSelection || undefined}
                onKeyDown={onKeyDown}
                onScroll={isVirtualized ? (e) => setScrollTop(e.currentTarget.scrollTop) : undefined}
                className="overflow-auto"
                style={isVirtualized ? { height: typeof height === "number" ? Math.round(height * scale) : height } : undefined}
            >
                <div role="rowgroup" className={cx("z-3 min-w-full", isVirtualized && "sticky top-0")} style={{ width: layout.total }}>
                    <div role="row" aria-rowindex={1} className="flex min-w-full border-b border-secondary bg-secondary" style={{ width: layout.total, height: headerHeight }}>
                        {headerCells}
                    </div>
                </div>
                {rows.length === 0 ? (
                    <div role="row" className="sticky left-0 flex items-center justify-center px-6 py-10 text-sm text-tertiary" style={{ width: viewport.width || undefined }}>
                        <div role="gridcell" aria-colspan={colCount}>
                            {emptyState ?? "Nothing to show."}
                        </div>
                    </div>
                ) : (
                    <>
                        {isVirtualized && first > 0 && <div aria-hidden="true" style={{ height: topOf(first) }} />}
                        {body}
                        {isVirtualized && last < rows.length && <div aria-hidden="true" style={{ height: totalHeight - topOf(last) }} />}
                    </>
                )}
            </div>
            <div aria-live="polite" className="sr-only">
                {announcement}
            </div>
        </div>
    );
};

/* ---------- expanded row ---------- */

const ExpandedPanel = ({
    id,
    rowIndex,
    colCount,
    width,
    onHeight,
    children,
}: {
    id: string;
    rowIndex: number;
    colCount: number;
    width?: number;
    onHeight?: (id: string, height: number) => void;
    children: ReactNode;
}) => {
    const ref = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el || !onHeight) return;
        const report = () => onHeight(id, el.offsetHeight);
        report();
        const observer = new ResizeObserver(report);
        observer.observe(el);
        return () => observer.disconnect();
    }, [id, onHeight]);
    return (
        <div ref={ref} role="row" aria-rowindex={rowIndex + 2} className="border-b border-secondary bg-secondary">
            {/* Stays in view while the columns scroll sideways. */}
            <div role="gridcell" aria-colspan={colCount} className="sticky left-0 px-4 py-4 text-sm text-tertiary md:px-6" style={{ width }}>
                {children}
            </div>
        </div>
    );
};

/* ---------- cell editor ---------- */

const CellEditor = <T extends object>({
    column,
    row,
    value,
    initial,
    align,
    onCommit,
    onCancel,
}: {
    column: DataGridColumn<T>;
    row: T;
    value: string;
    initial?: string;
    align: "start" | "end";
    onCommit: (value: string, then?: "down" | "next" | "previous") => void;
    onCancel: () => void;
}) => {
    const [draft, setDraft] = useState(initial ?? value);
    const [error, setError] = useState<string | null>(null);
    const done = useRef(false);
    const input = useRef<HTMLInputElement>(null);
    const select = useRef<HTMLSelectElement>(null);

    useEffect(() => {
        if (input.current) {
            input.current.focus();
            // Replace on Enter/F2 (select all); continue typing when a character started the edit.
            if (initial === undefined) input.current.select();
        }
        select.current?.focus();
    }, [initial]);

    const check = (v: string) => {
        if (column.editor === "number" && v.trim() !== "" && !Number.isFinite(Number(v))) return "Enter a number.";
        return column.validate?.(v, row) ?? null;
    };
    const commit = (v: string, then?: "down" | "next" | "previous") => {
        if (done.current) return true;
        const problem = check(v);
        if (problem) {
            setError(problem);
            return false;
        }
        done.current = true;
        onCommit(v, then);
        return true;
    };
    const cancel = () => {
        if (done.current) return;
        done.current = true;
        onCancel();
    };

    const shared = "absolute inset-0 size-full bg-primary text-sm text-primary outline-2 -outline-offset-2";
    const ring = error ? "outline-error" : "outline-focus-ring";
    const onKeyDown = (e: ReactKeyboardEvent<HTMLInputElement | HTMLSelectElement>, current: string) => {
        e.stopPropagation();
        if (e.key === "Enter") {
            e.preventDefault();
            commit(current, "down");
        } else if (e.key === "Escape") {
            e.preventDefault();
            cancel();
        } else if (e.key === "Tab") {
            e.preventDefault();
            commit(current, e.shiftKey ? "previous" : "next");
        }
    };

    return (
        <>
            {typeof column.editor === "object" ? (
                <select
                    ref={select}
                    aria-label={column.header}
                    value={draft}
                    onChange={(e) => {
                        setDraft(e.target.value);
                        commit(e.target.value);
                    }}
                    onKeyDown={(e) => onKeyDown(e, draft)}
                    onBlur={() => cancel()}
                    className={cx(shared, ring, "cursor-pointer px-3")}
                >
                    {column.editor.options.map((o) => (
                        <option key={o.id} value={o.id}>
                            {o.label}
                        </option>
                    ))}
                </select>
            ) : (
                <input
                    ref={input}
                    aria-label={column.header}
                    aria-invalid={!!error}
                    inputMode={column.editor === "number" ? "decimal" : undefined}
                    value={draft}
                    onChange={(e) => {
                        setDraft(e.target.value);
                        if (error) setError(check(e.target.value));
                    }}
                    onKeyDown={(e) => onKeyDown(e, draft)}
                    // Leaving the field saves a valid value and drops an invalid one.
                    onBlur={() => {
                        if (!commit(draft)) cancel();
                    }}
                    className={cx(shared, ring, "px-4", align === "end" && "text-right tabular-nums")}
                />
            )}
            {error && (
                <span role="alert" className="absolute top-full left-0 z-3 mt-1 max-w-64 rounded-md bg-error-primary px-2 py-1 text-xs font-medium text-error-primary shadow-md ring-1 ring-error_subtle">
                    {error}
                </span>
            )}
        </>
    );
};

/* ---------- columns button ---------- */

export interface DataGridColumnsButtonProps<T> {
    /** The same columns passed to the DataGrid. */
    columns: DataGridColumn<T>[];
    /** Ids of hidden columns. Share this state with the DataGrid's `hiddenColumns`. */
    hiddenColumns: string[];
    onHiddenColumnsChange: (ids: string[]) => void;
    /** Button text. Default "Columns". */
    label?: string;
    size?: "sm" | "md";
}

/** A toolbar button that lists every column with a checkbox, to show and hide columns (and bring hidden ones back). */
export const DataGridColumnsButton = <T extends object>({ columns, hiddenColumns, onHiddenColumnsChange, label = "Columns", size = "sm" }: DataGridColumnsButtonProps<T>) => {
    const hideable = columns.filter((c) => c.allowsHiding !== false);
    const visible = columns.filter((c) => !hiddenColumns.includes(c.id)).map((c) => c.id);
    return (
        <Dropdown.Root>
            <Button size={size} variant="secondary" iconLeading={Columns3}>
                {label}
                {hiddenColumns.length > 0 && <span className="sr-only">, {hiddenColumns.length} hidden</span>}
            </Button>
            <Dropdown.Popover className="w-56">
                <Dropdown.Menu
                    aria-label="Show columns"
                    selectionMode="multiple"
                    selectedKeys={visible}
                    disabledKeys={columns.filter((c) => c.allowsHiding === false).map((c) => c.id)}
                    onSelectionChange={(keys) => {
                        if (keys === "all") return onHiddenColumnsChange([]);
                        onHiddenColumnsChange(hideable.filter((c) => !keys.has(c.id)).map((c) => c.id));
                    }}
                >
                    {columns.map((c) => (
                        <Dropdown.Item key={c.id} id={c.id} label={c.header} selectionIndicator="checkbox" />
                    ))}
                </Dropdown.Menu>
            </Dropdown.Popover>
        </Dropdown.Root>
    );
};
