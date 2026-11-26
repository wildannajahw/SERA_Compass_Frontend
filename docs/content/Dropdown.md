# Dropdown

A menu of actions opened from a button.

- Compose `Dropdown.Root` > a trigger (usually a `Button`) + `Dropdown.Popover` > `Dropdown.Menu` > `Dropdown.Section` / `Dropdown.Item` / `Dropdown.Separator`.
- `Dropdown.Item` takes `icon` and `addon` (e.g. a keyboard shortcut). Use `Dropdown.DotsButton` as a compact "more actions" trigger.
- Keep destructive actions last, after a separator.
