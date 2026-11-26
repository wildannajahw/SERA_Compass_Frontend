# Card

The standard container: `bg-primary`, a hairline ring, `rounded-xl`, `shadow-xs`.

- `Card.Root`: `variant` `outlined` (default), `elevated` or `plain`; `padding` `none`, `sm`, `md` (default), `lg`; `isInteractive` adds a hover lift for clickable cards.
- Inside: `Card.Header` (`title`, `description`, `icon`, `actions`) + `Card.Content` + `Card.Footer` (buttons, primary last). Header, Content and Footer follow the Root's padding.
- Don't nest cards; use a Divider or a `bg-secondary` area inside instead.
