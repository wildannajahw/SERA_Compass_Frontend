# FilterBar

Search, saved views and applied filters above a table or list.

- `views` (`{ id, label, count? }`) as a button group, with `selectedView` / `defaultSelectedView` / `onViewChange`.
- Search: `searchValue` / `defaultSearchValue` / `onSearchChange`, `searchPlaceholder`, or `isSearchHidden`.
- Applied filters: `filters` (`{ id, label, value }`) shown as chips, `onRemoveFilter(id)`, and `onClearAll` for "Clear all".
- Date filter: `onDateRangeChange` with `dateRange` or `defaultDateRange` adds quick ranges ("Last 30 days", "This quarter") and a custom calendar; `dateRangeLabel` says what the dates mean ("Issued") and `dateRangePresets` picks the ranges. See DateRangeFilter.
- `actions` on the right: put the filter controls themselves there (a "Filters" button opening a Popover, "Export"). `resultCount` ("48 invoices") is announced when it changes. `size` `sm` or `md`.
