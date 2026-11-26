# Breadcrumbs

Where the user is in a nested hierarchy. The last crumb is the current page and isn't a link.

- `Breadcrumbs` (`items` as `{ label, href? }`, `homeHref` for a home icon, `divider` `chevron` or `slash`, `size` `sm` or `md`).
- Long trails collapse: past `maxVisibleItems` (default 4) the middle crumbs become a "…" button that expands them.
- Use from the second level down; PageHeader takes `breadcrumbs` directly.
