# Toast

Short, temporary feedback after an action: "Changes saved", "3 invoices deleted · Undo".

- Render `<Toaster />` once near the app root, then call `toast("…")`, `toast.success`, `toast.error`, `toast.warning`, `toast.info` from anywhere. Options: `description`, `action: { label, onAction }`, `timeout`.
- Toasts close after 5 seconds; error toasts stay until dismissed. Up to 3 show at once (React Aria's toast region, announced to screen readers and reachable with F6).
- Use an Alert instead when the message must stay visible or blocks progress.
