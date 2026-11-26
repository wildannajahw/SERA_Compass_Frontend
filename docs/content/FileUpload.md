# FileUpload

A drag-and-drop area plus a list of files with upload progress, failure and retry.

- `FileUpload.Root` > `FileUpload.DropZone` (`accept`, `maxSize`, `hint`, `onDropFiles`, `onDropUnacceptedFiles`, `onSizeLimitExceed`) + `FileUpload.List` > `FileUpload.ListItemProgressBar` or `ListItemProgressFill` (`name`, `size` in bytes, `progress`, `isFailed`, `type`, `onDelete`, `onRetry`).
- `FileTrigger` opens the file picker from any button; `InputFile` is a form field with a "Choose file" button (`label`, `hint`, `acceptedFileTypes`, `allowsMultiple`, `isLoading`).
- Say the accepted types and size limit in the hint, before the user picks a file.
