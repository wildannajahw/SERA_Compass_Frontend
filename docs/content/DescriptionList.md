# DescriptionList

Read-only label and value pairs for a record's detail page, side panel or expanded table row. For editable fields use a form.

- `items` (`{ label, value, hint?, copyValue?, action?, span? }`). An empty `value` shows a dash, read as "Not set".
- `layout` `horizontal` (label beside value, one per row) or `stacked` (label above value, in `columns` 1 to 3; `span` widens an item).
- `copyValue` adds a copy button for ids, emails and account numbers. `action` holds one control per row, such as an "Edit" link.
- `isLoading` shows placeholders while the record loads. `size` `sm` for panels and expanded rows.
