# Accordion

Sections that expand and collapse: FAQs, advanced settings, grouped details (React Aria Disclosure).

- `Accordion` (`items` as `{ id, title, content, description?, isDisabled? }`, `variant` `divided` or `card`, `size` `sm` / `md` / `lg`, `chevronPosition` `end` or `start`).
- Open state: `defaultExpandedKeys`, or `expandedKeys` + `onExpandedChange` when controlled; `allowsMultipleExpanded`; `isDisabled` for the whole group.
- Keep titles short and scannable; don't hide information everyone needs.
