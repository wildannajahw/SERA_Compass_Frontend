# Select

Picks one option from a list, rendered in a popover (React Aria Select).

- `label`, `placeholder`, `hint`, `items` (`{ id, label, supportingText?, icon?, avatarUrl? }`), and a render function child returning `Select.Item`.
- `isLoading` swaps the chevron for a spinner while options load (also on ComboBox).
- `selectedKey` / `onSelectionChange` for controlled use. `ComboBox` adds typing to filter; `MultiSelect` and `NativeSelect` cover the other cases.
