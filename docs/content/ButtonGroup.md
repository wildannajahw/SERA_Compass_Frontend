# ButtonGroup

A segmented control for switching between a few views or filters.

- `ButtonGroup` with `ButtonGroupItem` children, each with an `id`; selection is managed by React Aria (`selectedKeys`, `onSelectionChange`, `defaultSelectedKeys`).
- `size`: `sm`, `md`, `lg`. Items accept `iconLeading`.
- Use for 2–5 mutually exclusive options; use Tabs to switch whole page sections.
