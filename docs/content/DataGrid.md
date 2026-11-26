# DataGrid

A data table for back-office lists: resizable, pinnable and hideable columns, editing in place, expandable rows and virtualized scrolling. For short, simple tables use Table.

- Describe the table with `columns` (`{ id, header, width?, pin?, align?, cell?, editor?, … }`) and pass `rows`. Sorting and filtering stay yours: pass sorted rows and handle `onSortChange`.
- **Resize:** drag a heading's edge, double-click it to reset, or press Shift+Left/Right on the heading. **Pin and hide:** from the menu on each heading (Alt+Down), or with `DataGridColumnsButton` in a toolbar. Save `columnWidths`, `pinnedColumns` and `hiddenColumns` to remember a person's layout.
- **Edit in place:** give a column an `editor` (`"text"`, `"number"` or `{ options }`) and handle `onCellEdit`. Enter, F2, typing or a double-click starts an edit; Enter saves and moves down, Tab saves and moves across, Escape cancels. `validate` returns a message to refuse a value.
- **Expand:** `renderExpandedRow` adds an expand button and shows your content under the row; a DescriptionList fits well.
- **Long lists:** set `height` and only the rows in view are rendered (see DataGrid: long lists).
- **Keyboard:** the grid is one tab stop. Arrow keys move between cells, Home and End along a row (with Ctrl, to the first or last row), Page Up and Page Down by a screen, Space selects or expands. Lays out left to right only for now.
