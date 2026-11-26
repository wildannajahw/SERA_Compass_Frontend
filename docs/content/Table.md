# Table

Sortable, selectable records (React Aria Table).

- Wrap in `TableCard.Root` with a `TableCard.Header` (`title`, `badge`, `description`, `contentTrailing`).
- `Table` (`aria-label`, `selectionMode`, `sortDescriptor`, `onSortChange`) > `Table.Header` > `Table.Head` (`id`, `label`, `allowsSorting`, `isRowHeader`) and `Table.Body` (`items`) > `Table.Row` > `Table.Cell`.
- Put the identifying column first, status as a Badge, actions last; pair long tables with Pagination.
- For resizable or pinned columns, editing in place, expandable rows or thousands of rows, use DataGrid.
