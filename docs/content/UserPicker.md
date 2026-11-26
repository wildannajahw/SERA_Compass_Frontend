# UserPicker

Picks one or more people from a searchable list, showing their pictures: an assignee, a reviewer, a set of watchers. For options that are not people, use Select, ComboBox or MultiSelect.

- `users`: each has an `id` and a `name`, and optionally an `avatarUrl`, `initials`, a `description` (an email address or a role) and `isDisabled`.
- `value` / `defaultValue` / `onChange` hold the `id`s of the picked people as an array, in both modes. An empty array means no one.
- `selectionMode` `single` (default) picks one person and closes. The list starts with the `placeholder` option ("Unassigned"), which clears the choice; set `allowsEmpty={false}` when someone must always be picked.
- `selectionMode` `multiple` stays open while people are ticked. The closed picker shows up to `maxAvatars` pictures, then "+2", and "3 people" in words.
- `variant` `field` (default) is a bordered field for forms; `plain` has no border and lines up with InlineEdit in a detail panel; `avatar` shows only the pictures, for an IssueCard, a Board card or a table row.
- `label` is required and names the picker for screen readers. Hide it with `isLabelHidden` where space is tight; the `avatar` variant always hides it.
- `currentUserId` lists that person first and marks them "(You)", so assigning to yourself is one step.
- Search matches the name and the `description`. To search a server, load matches in `onSearchChange`, pass them as `users`, and set `isLoading` while they load.
- `isReadOnly` shows who is picked without a way to change it; `isDisabled` dims the picker. `hint` adds help text under the field.
- Keyboard: Enter or Space opens the list with the search field focused. Type to filter, use the up and down arrows to move, Enter to pick and Escape to close. Focus returns to the picker.
