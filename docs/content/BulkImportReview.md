# BulkImport: review problems

Step three. Every problem is listed by row before anything is imported.

- Built-in checks: required values, `type` `number`, `email` and `date` (YYYY-MM-DD), and `isUnique` for repeated values. Add your own with `validate`.
- Rows with problems are skipped; the rest can be imported straight away. The problem report downloads as a CSV with the row number, column, value and what to fix.
- Messages say what to do ("Use the date format YYYY-MM-DD"), following the microcopy rules.
