# Board

Columns of cards that people drag to change an item's stage and order: a kanban board for tasks, tickets, deals or orders. For a sortable table of the same records, use DataGrid instead.

- `columns`: each has an `id`, a `title` and optionally a `limit`. A column over its limit shows "Over limit" with a warning icon; the move is still allowed.
- `items`: each has an `id`, the `columnId` it is in and a `title`, and optionally a `reference` ("CMP-142"), a `description`, `labels` (`{ label, color? }`), an `assignee` (`{ name, avatarUrl?, initials? }`) and `meta` for a due date or a count. The order within a column is the order of its items in the array.
- `items` / `defaultItems` / `onItemsChange` hold the order. `onItemMove` is called once per move with `itemIds`, `fromColumnId`, `toColumnId`, `index`, `previousItemId` and `nextItemId`: use the two neighbours to work out a rank to save, so a move updates one record.
- The board moves the card straight away. If saving fails, set `items` back to the previous array and tell the person with an Alert or a Toast.
- `onItemPress` opens an item (press or Enter). `onAddItemPress` adds an "Add item" button to each column heading and is called with the column's `id`.
- `renderItem` replaces the content of a card when the built-in layout doesn't fit. The frame, focus ring and "Move" button stay.
- Label `color` groups labels; it never carries meaning on its own, so the label's word must say what it is.
- `size` `sm` gives narrower columns and tighter cards. `maxColumnHeight` makes long columns scroll on their own; the board itself scrolls sideways when the columns don't fit.
- `isReadOnly` turns off dragging and keeps cards pressable. `isLoading` shows placeholder columns. `emptyState` is the text in an empty column, which still accepts drops.
- Keyboard: Tab moves between columns, the up and down arrows between cards, and the right arrow to a card's "Move" button. Enter on that button starts a move, the up and down arrows step through the places it can go in the column, Tab and Shift+Tab go to the other columns, Enter drops and Escape cancels. Screen readers announce each step.
- A card can't be dropped onto another board: moves stay within the board they started in.
