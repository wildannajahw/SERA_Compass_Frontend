# BulkImport

Import many records from a CSV file in three steps: upload, match columns, review. This page shows the first step.

- `fields` (`{ id, label, isRequired?, type?, isUnique?, aliases?, example?, validate? }`) says what a row can have. `onImport` receives the valid rows keyed by field id; return a promise to show progress.
- The file is read in the browser: comma, semicolon or tab separated, with quoted cells. Limits: `maxSize` (5 MB) and `maxRows` (5,000) by default.
- "Download a template" builds a CSV from your field labels and `example` values.
- `noun` sets the wording: `{ singular: "customer", plural: "customers" }`.
