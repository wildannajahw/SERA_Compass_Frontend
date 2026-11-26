import type { ReactNode } from "react";
import { Search, X } from "@/components/ui/icons";
import type { Key } from "react-aria-components";
import { Button as AriaButton } from "react-aria-components";
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/base/button-group/button-group";
import { Input } from "@/components/ui/base/input/input";
import type { DateRangePreset } from "@/components/ui/application/date-picker/date-range-presets";
import { cx } from "@/utils/cx";
import type { DateRange } from "./date-range-filter";
import { DateRangeFilter } from "./date-range-filter";
import { focusRing } from "./focus";

export interface FilterChip {
    /** Identifies the filter in `onRemoveFilter`. */
    id: string;
    /** What is filtered, e.g. "Status". */
    label: string;
    /** The chosen value, e.g. "Overdue". */
    value?: string;
}

export interface FilterView {
    id: string;
    label: string;
    /** Number of results in this view, shown next to the label. */
    count?: number;
}

export interface FilterBarProps {
    /** Search text (controlled). Pair with `onSearchChange`. */
    searchValue?: string;
    /** Search text on first render (uncontrolled). */
    defaultSearchValue?: string;
    /** Called with the search text as it is typed. */
    onSearchChange?: (value: string) => void;
    /** Search field placeholder. Default "Search". */
    searchPlaceholder?: string;
    /** Hides the search field, e.g. when the table has its own. */
    isSearchHidden?: boolean;
    /** Saved views or quick segments ("All", "Unpaid", "Overdue"), shown as a button group. */
    views?: FilterView[];
    /** The selected view's id (controlled). */
    selectedView?: string;
    /** The view selected on first render (uncontrolled). */
    defaultSelectedView?: string;
    /** Called with the id of the view when a different one is selected. */
    onViewChange?: (id: string) => void;
    /** Adds a date filter with quick ranges ("Last 30 days", "This quarter") and a custom calendar. The selected range, or null for all time (controlled). */
    dateRange?: DateRange | null;
    /** The date range on first render (uncontrolled). */
    defaultDateRange?: DateRange | null;
    /** Called with the new range and the preset's id (null for a custom range or all time). Passing this alone is enough to show the date filter. */
    onDateRangeChange?: (range: DateRange | null, presetId: string | null) => void;
    /** The quick ranges to offer. Default `defaultDateRangePresets`. */
    dateRangePresets?: DateRangePreset[];
    /** What the dates mean, e.g. "Issued". Default "Date". */
    dateRangeLabel?: string;
    /** Filters that are applied now, shown as removable chips under the bar. */
    filters?: FilterChip[];
    /** Called with a chip's id when its remove button is pressed. */
    onRemoveFilter?: (id: string) => void;
    /** Shows "Clear all" next to the chips and is called when it is pressed. */
    onClearAll?: () => void;
    /** Buttons on the right, e.g. a "Filters" button that opens a popover, or "Export". */
    actions?: ReactNode;
    /** Result summary under the bar, e.g. "48 invoices". Announced to screen readers when it changes. */
    resultCount?: ReactNode;
    /** `sm` for dense tables and side panels, `md` (default). */
    size?: "sm" | "md";
    className?: string;
}

/** Search, saved views and applied filters above a table or list. Put the filter controls themselves in `actions` (a Popover or Dropdown). */
export const FilterBar = ({
    searchValue,
    defaultSearchValue,
    onSearchChange,
    searchPlaceholder = "Search",
    isSearchHidden,
    views,
    selectedView,
    defaultSelectedView,
    onViewChange,
    dateRange,
    defaultDateRange,
    onDateRangeChange,
    dateRangePresets,
    dateRangeLabel,
    filters,
    onRemoveFilter,
    onClearAll,
    actions,
    resultCount,
    size = "md",
    className,
}: FilterBarProps) => {
    const sm = size === "sm";
    const hasChips = !!filters && filters.length > 0;
    const hasDateFilter = dateRange !== undefined || defaultDateRange !== undefined || !!onDateRangeChange || !!dateRangePresets;
    const viewKeys = selectedView !== undefined ? new Set<Key>([selectedView]) : undefined;
    const defaultViewKeys = defaultSelectedView !== undefined ? new Set<Key>([defaultSelectedView]) : views?.length ? new Set<Key>([views[0].id]) : undefined;

    return (
        <div role="search" className={cx("flex flex-col", sm ? "gap-2" : "gap-3", className)}>
            <div className="flex flex-wrap items-center gap-3">
                {views && views.length > 0 && (
                    <ButtonGroup
                        size={sm ? "sm" : "md"}
                        aria-label="Views"
                        disallowEmptySelection
                        selectedKeys={viewKeys}
                        defaultSelectedKeys={viewKeys ? undefined : defaultViewKeys}
                        onSelectionChange={(keys) => {
                            const first = [...keys][0];
                            if (first !== undefined) onViewChange?.(String(first));
                        }}
                    >
                        {views.map((v) => (
                            <ButtonGroupItem key={v.id} id={v.id}>
                                {v.label}
                                {v.count !== undefined && <span className="ml-1.5 text-quaternary">{v.count.toLocaleString()}</span>}
                            </ButtonGroupItem>
                        ))}
                    </ButtonGroup>
                )}
                {!isSearchHidden && (
                    <div className={cx("min-w-48 flex-1", sm ? "max-w-64" : "max-w-80")}>
                        <Input
                            aria-label={searchPlaceholder}
                            placeholder={searchPlaceholder}
                            icon={Search}
                            size={sm ? "sm" : "md"}
                            type="search"
                            value={searchValue}
                            defaultValue={defaultSearchValue}
                            onChange={onSearchChange}
                        />
                    </div>
                )}
                {hasDateFilter && (
                    <DateRangeFilter
                        value={dateRange}
                        defaultValue={defaultDateRange}
                        onChange={onDateRangeChange}
                        presets={dateRangePresets}
                        label={dateRangeLabel}
                        size={sm ? "sm" : "md"}
                    />
                )}
                {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
            </div>

            {(hasChips || resultCount) && (
                <div className="flex flex-wrap items-center gap-2">
                    {filters?.map((f) => (
                        <span
                            key={f.id}
                            className={cx(
                                "inline-flex items-center gap-1 rounded-md bg-primary pl-2 font-medium text-secondary ring-1 ring-primary ring-inset",
                                sm ? "py-0.5 pr-0.5 text-xs" : "py-1 pr-1 text-sm",
                            )}
                        >
                            <span className="text-tertiary">{f.label}</span>
                            {f.value && <span>{f.value}</span>}
                            {onRemoveFilter && (
                                <AriaButton
                                    aria-label={`Remove filter ${f.label}${f.value ? ` ${f.value}` : ""}`}
                                    onPress={() => onRemoveFilter(f.id)}
                                    className={cx("flex cursor-pointer rounded p-0.5 text-fg-quaternary hover:bg-primary_hover hover:text-fg-quaternary_hover", focusRing)}
                                >
                                    <X className={sm ? "size-3" : "size-3.5"} aria-hidden="true" />
                                </AriaButton>
                            )}
                        </span>
                    ))}
                    {hasChips && onClearAll && (
                        <AriaButton onPress={onClearAll} className={cx("cursor-pointer rounded-md px-1.5 font-semibold text-brand-secondary hover:text-brand-secondary_hover", sm ? "text-xs" : "text-sm", focusRing)}>
                            Clear all
                        </AriaButton>
                    )}
                    {resultCount && (
                        <span aria-live="polite" className={cx("ml-auto text-tertiary", sm ? "text-xs" : "text-sm")}>
                            {resultCount}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
};
