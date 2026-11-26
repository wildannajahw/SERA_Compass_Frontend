# DataGrid: long lists

With `height` set, DataGrid keeps the header in place and renders only the rows in view, so 10,000 rows scroll like 20.

- `height` takes pixels or any CSS length (`480`, `"60vh"`). Rows have a fixed height (`size` `sm` 40px, `md` 52px); expanded rows are measured.
- Screen readers still get the full row count, and keyboard focus scrolls rows into view.
- Load the data yourself: for very large sets, fetch pages as people scroll and append to `rows`.
