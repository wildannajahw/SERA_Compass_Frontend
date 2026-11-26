# RadioCardGroup

One choice shown as large selectable cards: plans, roles, export formats. For short lists of plain labels, use RadioGroup.

- `items` (`{ id, title, description?, icon?, trailing?, isDisabled? }`); `trailing` holds a price or a Badge.
- `value` / `defaultValue` / `onChange`, `name`; `label` and `hint` (or `aria-label`); `isRequired`, `isInvalid` + `errorMessage`, `isDisabled`.
- `orientation` `vertical` (default) or `horizontal` (wraps); `size` `sm` / `md`; `indicator` `radio` (default) or `check`.
- Arrow keys move between cards, like any radio group.
