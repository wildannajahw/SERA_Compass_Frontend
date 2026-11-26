# CommandPalette

Search-driven navigation and actions, opened with ⌘K / Ctrl+K.

- `CommandPalette` (`isOpen`, `onOpenChange`, `groups` as `{ title, items: [{ id, label, icon, shortcut, keywords, onAction }] }`, `placeholder`, `emptyState`).
- `useCommandPaletteShortcut(() => setOpen(true))` wires the shortcut. Type to filter; arrow keys move; Enter runs; Esc closes.
- Put navigation first, then common create actions, then settings.
