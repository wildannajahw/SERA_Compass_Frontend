import type { CSSProperties, HTMLAttributes, ReactElement, ReactNode } from "react";
import { cloneElement, createContext, isValidElement, useContext, useMemo } from "react";

/** One numbered page in the generated list. */
type PageEntry = {
    /** Marks the entry as a page number. */
    type: "page";
    /** The page number. */
    value: number;
    /** True when this is the page being viewed. */
    isCurrent: boolean;
};

/** A gap in the generated list that stands for the pages left out. */
type GapEntry = {
    /** Marks the entry as a gap. */
    type: "ellipsis";
    /** A number that is unique among the entries of one list. */
    key: number;
};

type PaginationEntry = PageEntry | GapEntry;

interface PaginationState {
    /** The page numbers and gaps to draw, in order. */
    pages: PaginationEntry[];
    /** The page being viewed. */
    currentPage: number;
    /** How many pages there are. */
    total: number;
    /** Asks the owner to move to another page. */
    onPageChange: (page: number) => void;
}

const PaginationStateContext = createContext<PaginationState | undefined>(undefined);

const usePaginationState = (part: string): PaginationState => {
    const state = useContext(PaginationStateContext);
    if (!state) {
        throw new Error(`<Pagination.${part}> must be rendered inside <Pagination.Root>.`);
    }
    return state;
};

const pageRun = (first: number, last: number, current: number): PageEntry[] => {
    const run: PageEntry[] = [];
    for (let value = first; value <= last; value++) {
        run.push({ type: "page", value, isCurrent: value === current });
    }
    return run;
};

/**
 * Works out which page numbers to show. Short lists are shown in full. Longer ones keep the first
 * page, the last page and a run of pages around the current one, with a gap wherever pages are skipped.
 */
const buildEntries = (current: number, total: number, siblings: number): PaginationEntry[] => {
    const maxSlots = siblings * 2 + 5;
    if (total <= maxSlots) return pageRun(1, total, current);

    const nearStart = current - siblings <= 2;
    const nearEnd = current + siblings >= total - 1;
    const edgeLength = siblings * 2 + 3;

    let first = Math.max(current - siblings, 1);
    let last = Math.min(current + siblings, total);
    if (nearStart) {
        first = 1;
        last = edgeLength;
    } else if (nearEnd) {
        first = total - edgeLength + 1;
        last = total;
    }

    const entries: PaginationEntry[] = [];
    if (first > 1) {
        entries.push(...pageRun(1, 1, current), { type: "ellipsis", key: first - 1 });
    }
    entries.push(...pageRun(first, last, current));
    if (last < total) {
        entries.push({ type: "ellipsis", key: last + 1 }, ...pageRun(total, total, current));
    }
    return entries;
};

/** Joins a class name from the part with the one already on a cloned child. */
const joinClassNames = (...names: Array<string | undefined>) => names.filter(Boolean).join(" ") || undefined;

type CloneableProps = HTMLAttributes<HTMLElement> & { disabled?: boolean; isDisabled?: boolean };

/** Copies `child` with extra props, merging `style` and `className` with the child's own. */
const cloneWith = (child: ReactElement, extra: CloneableProps, style: CSSProperties | undefined, className: string | undefined) => {
    const own = child.props as HTMLAttributes<HTMLElement>;
    return cloneElement(child, {
        ...extra,
        style: { ...own.style, ...style },
        className: joinClassNames(className, own.className),
    } as HTMLAttributes<HTMLElement>);
};

export interface PaginationRootProps {
    /** How many page numbers to keep on each side of the current page. */
    siblingCount?: number;
    /** The page being viewed, starting at 1. */
    page: number;
    /** How many pages there are. */
    total: number;
    /** The parts to draw, such as `Pagination.PrevTrigger`, `Pagination.Context` and `Pagination.NextTrigger`. */
    children: ReactNode;
    /** Inline styles for the `nav` element. */
    style?: CSSProperties;
    /** Classes for the `nav` element. */
    className?: string;
    /** Called with the new page number when the person picks another page. */
    onPageChange?: (page: number) => void;
}

const PaginationRoot = ({ total, siblingCount = 1, page, onPageChange, children, style, className }: PaginationRootProps) => {
    const pages = useMemo(() => buildEntries(page, total, siblingCount), [page, total, siblingCount]);

    const state: PaginationState = {
        pages,
        currentPage: page,
        total,
        onPageChange: (next) => onPageChange?.(next),
    };

    return (
        <PaginationStateContext.Provider value={state}>
            <nav aria-label="Pagination Navigation" style={style} className={className}>
                {children}
            </nav>
        </PaginationStateContext.Provider>
    );
};

interface StepRenderProps {
    isDisabled: boolean;
    onClick: () => void;
}

interface StepTriggerProps {
    /** What the trigger shows. Pass a function to draw it yourself from `isDisabled` and `onClick`. */
    children: ReactNode | ((props: StepRenderProps) => ReactNode);
    /** Inline styles for the trigger. */
    style?: CSSProperties;
    /** Classes for the trigger, or a function that returns them from the disabled state. */
    className?: string | ((args: { isDisabled: boolean }) => string);
    /** When true, the single child element becomes the trigger and receives its props, instead of a `button` being added. */
    asChild?: boolean;
    /** Which way the trigger moves. */
    direction: "prev" | "next";
    /** The accessible name. Defaults to "Previous Page" or "Next Page". */
    ariaLabel?: string;
}

const StepTrigger = ({ children, style, className, asChild = false, direction, ariaLabel }: StepTriggerProps) => {
    const { currentPage, total, onPageChange } = usePaginationState(direction === "prev" ? "PrevTrigger" : "NextTrigger");

    const goesBack = direction === "prev";
    const isDisabled = goesBack ? currentPage <= 1 : currentPage >= total;
    const label = ariaLabel || (goesBack ? "Previous Page" : "Next Page");
    const classes = typeof className === "function" ? className({ isDisabled }) : className;

    const step = () => {
        if (!isDisabled) onPageChange(currentPage + (goesBack ? -1 : 1));
    };

    if (typeof children === "function") {
        return <>{children({ isDisabled, onClick: step })}</>;
    }

    if (asChild && isValidElement(children)) {
        return cloneWith(children, { onClick: step, disabled: isDisabled, isDisabled, "aria-label": label }, style, classes);
    }

    return (
        <button aria-label={label} disabled={isDisabled} onClick={step} style={style} className={classes}>
            {children}
        </button>
    );
};

const PaginationPrevTrigger = (props: Omit<StepTriggerProps, "direction">) => <StepTrigger {...props} direction="prev" />;

const PaginationNextTrigger = (props: Omit<StepTriggerProps, "direction">) => <StepTrigger {...props} direction="next" />;

interface PaginationItemRenderProps {
    isSelected: boolean;
    onClick: () => void;
    value: number;
    "aria-current"?: "page";
    "aria-label"?: string;
}

export interface PaginationItemProps {
    /** The page this item goes to. */
    value: number;
    /** Whether this item is the page being viewed. */
    isCurrent: boolean;
    /** What the item shows. Pass a function to draw it yourself from the item's state and handlers. */
    children?: ReactNode | ((props: PaginationItemRenderProps) => ReactNode);
    /** Inline styles for the item. */
    style?: CSSProperties;
    /** Classes for the item, or a function that returns them from the selected state. */
    className?: string | ((args: { isSelected: boolean }) => string);
    /** The accessible name. Defaults to "Page" followed by the number. */
    ariaLabel?: string;
    /** When true, the single child element becomes the item and receives its props, instead of a `button` being added. */
    asChild?: boolean;
}

const PaginationItem = ({ value, isCurrent, children, style, className, ariaLabel, asChild = false }: PaginationItemProps) => {
    const { onPageChange } = usePaginationState("Item");

    const select = () => onPageChange(value);
    const classes = typeof className === "function" ? className({ isSelected: isCurrent }) : className;
    const a11y = {
        "aria-current": isCurrent ? ("page" as const) : undefined,
        "aria-label": ariaLabel || `Page ${value}`,
    };

    if (typeof children === "function") {
        return <>{children({ isSelected: isCurrent, onClick: select, value, ...a11y })}</>;
    }

    if (asChild && isValidElement(children)) {
        return cloneWith(children, { onClick: select, ...a11y }, style, classes);
    }

    return (
        <button role="listitem" onClick={select} style={style} className={classes} {...a11y}>
            {children}
        </button>
    );
};

interface PaginationEllipsisProps {
    /** The gap's number within the generated list, so a list entry can be spread onto the component. */
    key: number;
    /** What to show in place of the skipped pages, such as "…". Hidden from screen readers. */
    children?: ReactNode;
    /** Inline styles for the gap. */
    style?: CSSProperties;
    /** Classes for the gap, or a function that returns them. */
    className?: string | (() => string);
}

const PaginationEllipsis = ({ children, style, className }: PaginationEllipsisProps) => (
    <span aria-hidden="true" style={style} className={typeof className === "function" ? className() : className}>
        {children}
    </span>
);

interface PaginationContextProps {
    /** A function that receives the pagination state (entries, current page, total and the change handler) and returns what to draw. */
    children: (pagination: PaginationState) => ReactNode;
}

const PaginationContext = ({ children }: PaginationContextProps) => <>{children(usePaginationState("Context"))}</>;

export const Pagination = {
    Root: PaginationRoot,
    PrevTrigger: PaginationPrevTrigger,
    NextTrigger: PaginationNextTrigger,
    Item: PaginationItem,
    Ellipsis: PaginationEllipsis,
    Context: PaginationContext,
};
