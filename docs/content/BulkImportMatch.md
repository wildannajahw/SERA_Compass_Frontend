# BulkImport: match columns

Step two. Each column in the file is matched to one of your fields, by name where possible.

- Columns are matched automatically against each field's `label`, `id` and `aliases`. People fix the rest with the "Import as" list, or choose "Don't import".
- A field can come from only one column. Required fields without a column block the next step and are named in an alert.
- `initialFile` (`{ name, text }`) opens here directly, for a file picked on an earlier screen.
