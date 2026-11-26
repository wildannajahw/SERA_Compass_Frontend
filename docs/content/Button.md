# Button

Triggers an action. Built on React Aria's Button, so it handles press, keyboard and focus states.

- `variant` is the look: `primary` (one main action per view), `secondary` (default for everything else), `tertiary` (low emphasis), `link` (inline actions).
- `color` is the meaning, with the same names as the other semantic colors: `brand`, `gray`, `error` for destructive actions (ones that delete or cannot be undone), `success` for confirming or approving, `warning` for actions that need care, and `accent` for highlights that are not status. Every color works with every variant.
- Leave `color` unset for the usual look: `primary` and `link` are brand, `secondary` and `tertiary` are gray. Set `color="brand"` on a secondary or tertiary button for brand-colored text, or `color="gray"` on a primary button for a neutral solid fill.
- Color is never the only signal: keep the label specific ("Approve request", "Delete project"), and add an icon where it helps.
- Combine them: `variant="secondary" color="error"`, `variant="link" color="gray"`.
- `size`: `xs`, `sm`, `md`, `lg`, `xl`. Use `md` by default and `sm` in tables and toolbars.
- `iconLeading` / `iconTrailing`: an icon component from `@/components/ui/icons`, e.g. `iconLeading={Plus}`.
- `isLoading`, `isDisabled`; `href` turns it into a link. `isTextVisibleWhileLoading` keeps the label next to the spinner ("Saving"); `isFlush` removes the space beside the label.
- Labels are verb-first, in sentence case ("Save changes").
