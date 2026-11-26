# Modal

A dialog for a focused task or a confirmation (React Aria Modal: focus trap, Escape to close).

- `DialogTrigger` > trigger + `ModalOverlay` > `Modal` > `Dialog` > your content. Control with `isOpen` / `onOpenChange` on the overlay.
- Lead with a `FeaturedIcon`, then title, description and buttons; destructive confirmations use `primary-destructive` and name the object being deleted.
