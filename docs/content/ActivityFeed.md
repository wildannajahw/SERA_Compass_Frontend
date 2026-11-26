# ActivityFeed

A history of what happened and who did it: changes, comments, audit events.

- `items` (newest first): `{ id, actor: { name, avatarUrl?, initials? } or icon (system events), action, target?, timestamp, dateTime?, content?, group?, isUnread? }`.
- `action` starts with a verb ("commented on", "changed the status of"); `timestamp` is what people read ("2 hours ago"), `dateTime` the ISO date for the tooltip.
- `content` holds a comment (`ActivityComment`), an attachment, or a Badge with the new status. Consecutive items with the same `group` ("Today") share a heading.
- `variant` `timeline` (joined by a line) or `list`; `size` `sm` for side panels; `isLoading` shows placeholder rows; `emptyState` when there are no items.
