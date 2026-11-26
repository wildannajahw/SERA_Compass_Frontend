import type { ComponentPropsWithRef, HTMLAttributes, ReactNode, Ref, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { createContext, isValidElement, useContext } from "react";
import type {
    CellProps as AriaCellProps,
    ColumnProps as AriaColumnProps,
    RowProps as AriaRowProps,
    TableHeaderProps as AriaTableHeaderProps,
    TableProps as AriaTableProps,
} from "react-aria-components";
import {
    Cell as AriaCell,
    Collection as AriaCollection,
    Column as AriaColumn,
    Group as AriaGroup,
    Row as AriaRow,
    Table as AriaTable,
    TableBody as AriaTableBody,
    TableHeader as AriaTableHeader,
    useTableOptions,
} from "react-aria-components";
import { Badge } from "@/components/ui/base/badges/badges";
import { Checkbox } from "@/components/ui/base/checkbox/checkbox";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";
import { Tooltip, TooltipTrigger } from "@/components/ui/base/tooltip/tooltip";
import { ArrowDown, ChevronsUpDown, CircleQuestionMark, Copy, Pencil, Trash } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

type Density = "sm" | "md";

/** Every measurement that changes with the table's density, in one place. */
const DENSITY = {
    sm: {
        cardHeader: "py-4 md:px-5",
        headerRow: "h-9",
        selectColumn: "w-9 md:pl-5",
        selectCell: "md:pl-5",
        head: "px-5",
        row: "h-14",
        cell: "px-5 py-3",
    },
    md: {
        cardHeader: "py-5 md:px-6",
        headerRow: "h-11",
        selectColumn: "w-11 md:pl-6",
        selectCell: "md:pl-6",
        head: "px-6",
        row: "h-18",
        cell: "px-6 py-4",
    },
} satisfies Record<Density, Record<string, string>>;

/** The density set by the nearest `TableCard.Root` or `Table`. Empty when neither is present. */
const DensityContext = createContext<Density | null>(null);

const useDensity = (override?: Density): Density => {
    const inherited = useContext(DensityContext);
    return override ?? inherited ?? "md";
};

/** Runs a React Aria class name (a string or a function of render state) and returns the string. */
const resolveClassName = <State,>(className: string | ((state: State) => string) | undefined, state: State) =>
    typeof className === "function" ? className(state) : className;

/** A hairline along the bottom of each cell, drawn as a pseudo-element so it adds no height. */
const headRule =
    "[&>tr>th]:after:pointer-events-none [&>tr>th]:after:absolute [&>tr>th]:after:inset-x-0 [&>tr>th]:after:bottom-0 [&>tr>th]:after:h-px [&>tr>th]:after:bg-border-secondary [&>tr>th]:focus-visible:after:bg-transparent";
const rowRule =
    "[&>td]:after:absolute [&>td]:after:inset-x-0 [&>td]:after:bottom-0 [&>td]:after:h-px [&>td]:after:w-full [&>td]:after:bg-border-secondary last:[&>td]:after:hidden [&>td]:focus-visible:after:opacity-0 focus-visible:[&>td]:after:opacity-0";

/** Focus outline drawn just inside the element, for rows and cells that cannot show one outside. */
const insetFocus = "outline-focus-ring focus-visible:outline-2 focus-visible:-outline-offset-2";

const ROW_ACTIONS = [
    { label: "Edit", icon: Pencil },
    { label: "Copy link", icon: Copy },
    { label: "Delete", icon: Trash },
];

export const TableRowActionsDropdown = () => (
    <Dropdown.Root>
        <Dropdown.DotsButton />
        <Dropdown.Popover className="w-min">
            <Dropdown.Menu>
                {ROW_ACTIONS.map((action) => (
                    <Dropdown.Item key={action.label} icon={action.icon}>
                        <span className="pr-4">{action.label}</span>
                    </Dropdown.Item>
                ))}
            </Dropdown.Menu>
        </Dropdown.Popover>
    </Dropdown.Root>
);

const TableCardRoot = ({
    children,
    className,
    size = "md",
    ...divProps
}: HTMLAttributes<HTMLDivElement> & {
    /** How compact the card is. The header, rows and cells inside all follow it. */
    size?: "sm" | "md";
}) => (
    <DensityContext.Provider value={size}>
        <div {...divProps} className={cx("overflow-hidden rounded-xl bg-primary shadow-xs ring-1 ring-secondary", className)}>
            {children}
        </div>
    </DensityContext.Provider>
);

interface TableCardHeaderProps {
    /** The heading of the card. */
    title: string;
    /** Shown beside the title. Plain text is wrapped in a small gray badge; an element is used as it is. */
    badge?: ReactNode;
    /** A line of supporting text under the title. */
    description?: string;
    /** Content placed at the far side of the header, such as buttons or a search field. */
    contentTrailing?: ReactNode;
    /** Extra classes for the header. */
    className?: string;
}

const TableCardHeader = ({ title, badge, description, contentTrailing, className }: TableCardHeaderProps) => {
    const density = useDensity();

    let badgeNode: ReactNode = null;
    if (badge) {
        badgeNode = isValidElement(badge) ? (
            badge
        ) : (
            <Badge color="gray" size="sm" variant="modern">
                {badge}
            </Badge>
        );
    }

    return (
        <div
            className={cx(
                "relative flex flex-col items-start gap-4 border-b border-secondary bg-primary px-4 md:flex-row",
                DENSITY[density].cardHeader,
                className,
            )}
        >
            <div className="flex flex-1 flex-col gap-0.5">
                <div className="flex items-center gap-2">
                    <h2 className="text-md font-semibold text-primary">{title}</h2>
                    {badgeNode}
                </div>
                {description && <p className="text-sm text-tertiary">{description}</p>}
            </div>
            {contentTrailing}
        </div>
    );
};

interface TableRootProps extends AriaTableProps, Omit<ComponentPropsWithRef<"table">, "className" | "slot" | "style"> {
    /** How compact the header, rows and cells are. Inside a `TableCard.Root`, the card's size is used instead. */
    size?: "sm" | "md";
}

const TableRoot = ({ className, size = "md", ...tableProps }: TableRootProps) => {
    const fromCard = useContext(DensityContext);

    return (
        <DensityContext.Provider value={fromCard ?? size}>
            <div className="overflow-x-auto">
                <AriaTable {...tableProps} className={(state) => cx("w-full overflow-x-hidden", resolveClassName(className, state))} />
            </div>
        </DensityContext.Provider>
    );
};
TableRoot.displayName = "Table";

interface TableHeaderProps<T extends object>
    extends AriaTableHeaderProps<T>, Omit<ComponentPropsWithRef<"thead">, "children" | "className" | "slot" | "style"> {
    /** Draws a hairline under the header row. */
    bordered?: boolean;
    /** The height of the header row. Defaults to the size of the table. */
    size?: "sm" | "md";
}

const TableHeader = <T extends object>({ columns, children, bordered = true, className, size, ...headerProps }: TableHeaderProps<T>) => {
    const density = DENSITY[useDensity(size)];
    const { selectionBehavior, selectionMode } = useTableOptions();

    return (
        <AriaTableHeader
            {...headerProps}
            className={(state) => cx("relative bg-secondary", density.headerRow, bordered && headRule, resolveClassName(className, state))}
        >
            {selectionBehavior === "toggle" && (
                <AriaColumn className={cx("relative py-2 pr-0 pl-4", density.selectColumn)}>
                    {selectionMode === "multiple" && (
                        <div className="flex items-start">
                            <Checkbox slot="selection" size="md" />
                        </div>
                    )}
                </AriaColumn>
            )}
            <AriaCollection items={columns}>{children}</AriaCollection>
        </AriaTableHeader>
    );
};
TableHeader.displayName = "TableHeader";

/** The arrow beside a sortable heading: one arrow for the active direction, a double chevron when unsorted. */
const SortMark = ({ direction }: { direction?: "ascending" | "descending" }) =>
    direction ? (
        <ArrowDown className={cx("size-3 stroke-[3px] text-fg-quaternary", direction === "ascending" && "rotate-180")} />
    ) : (
        <ChevronsUpDown size={12} strokeWidth={3} className="text-fg-quaternary" />
    );

interface TableHeadProps extends AriaColumnProps, Omit<ThHTMLAttributes<HTMLTableCellElement>, "children" | "className" | "style" | "id"> {
    /** The heading text. Any children are placed after it. */
    label?: string;
    /** Help text. When set, a help icon appears beside the heading and shows this text in a tooltip. */
    tooltip?: string;
}

const TableHead = ({ className, tooltip, label, children, ...columnProps }: TableHeadProps) => {
    const density = DENSITY[useDensity()];
    const { selectionBehavior } = useTableOptions();

    return (
        <AriaColumn
            {...columnProps}
            className={(state) =>
                cx(
                    "relative p-0 py-2 outline-hidden focus-visible:z-1 focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-bg-primary focus-visible:ring-inset",
                    density.head,
                    selectionBehavior === "toggle" && "nth-2:pl-3",
                    state.allowsSorting && "cursor-pointer",
                    resolveClassName(className, state),
                )
            }
        >
            {(state) => (
                <AriaGroup className="flex items-center gap-1">
                    <div className="flex items-center gap-1">
                        {label && <span className="text-xs font-semibold whitespace-nowrap text-quaternary">{label}</span>}
                        {typeof children === "function" ? children(state) : children}
                    </div>

                    {tooltip && (
                        <Tooltip title={tooltip} placement="top">
                            <TooltipTrigger className="cursor-pointer text-fg-quaternary transition duration-100 ease-linear hover:text-fg-quaternary_hover focus:text-fg-quaternary_hover">
                                <CircleQuestionMark className="size-4" />
                            </TooltipTrigger>
                        </Tooltip>
                    )}

                    {state.allowsSorting && <SortMark direction={state.sortDirection} />}
                </AriaGroup>
            )}
        </AriaColumn>
    );
};
TableHead.displayName = "TableHead";

interface TableRowProps<T extends object>
    extends AriaRowProps<T>, Omit<ComponentPropsWithRef<"tr">, "children" | "className" | "onClick" | "slot" | "style" | "id"> {
    /** Gives selected rows a tinted background. */
    highlightSelectedRow?: boolean;
    /** The height of the row. Defaults to the size of the table. */
    size?: "sm" | "md";
}

const TableRow = <T extends object>({ columns, children, className, highlightSelectedRow = true, size, ...rowProps }: TableRowProps<T>) => {
    const density = DENSITY[useDensity(size)];
    const { selectionBehavior } = useTableOptions();

    return (
        <AriaRow
            {...rowProps}
            className={(state) =>
                cx(
                    "relative transition-colors after:pointer-events-none hover:bg-secondary",
                    insetFocus,
                    density.row,
                    highlightSelectedRow && "selected:bg-secondary",
                    rowRule,
                    resolveClassName(className, state),
                )
            }
        >
            {selectionBehavior === "toggle" && (
                <AriaCell className={cx("relative py-2 pr-0 pl-4", density.selectCell)}>
                    <div className="flex items-end">
                        <Checkbox slot="selection" size="md" />
                    </div>
                </AriaCell>
            )}
            <AriaCollection items={columns}>{children}</AriaCollection>
        </AriaRow>
    );
};
TableRow.displayName = "TableRow";

interface TableCellProps extends AriaCellProps, Omit<TdHTMLAttributes<HTMLTableCellElement>, "children" | "className" | "style" | "id"> {
    /** Gives access to the `td` element. */
    ref?: Ref<HTMLTableCellElement>;
    /** The padding of the cell. Defaults to the size of the table. */
    size?: "sm" | "md";
}

const TableCell = ({ className, children, size, ...cellProps }: TableCellProps) => {
    const density = DENSITY[useDensity(size)];
    const { selectionBehavior } = useTableOptions();

    return (
        <AriaCell
            {...cellProps}
            className={(state) =>
                cx(
                    "relative text-sm text-tertiary focus-visible:z-1",
                    insetFocus,
                    density.cell,
                    selectionBehavior === "toggle" && "nth-2:pl-3",
                    resolveClassName(className, state),
                )
            }
        >
            {children}
        </AriaCell>
    );
};
TableCell.displayName = "TableCell";

const TableCard = {
    Root: TableCardRoot,
    Header: TableCardHeader,
};

const Table = Object.assign(TableRoot, {
    Body: AriaTableBody,
    Cell: TableCell,
    Head: TableHead,
    Header: TableHeader,
    Row: TableRow,
});

export { Table, TableCard };
