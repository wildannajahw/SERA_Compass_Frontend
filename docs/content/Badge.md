# Badge

A short, non-interactive label for status or category.

- `Badge`, `BadgeWithDot`, `BadgeWithIcon` (`iconLeading` / `iconTrailing`), `BadgeWithFlag` (`flag` country code), `BadgeWithImage` (`imgSrc`), `BadgeWithButton` (removable: `onButtonClick`, `buttonLabel`), `BadgeIcon` (icon only, needs an accessible label nearby), and `BadgeGroup` (badge + message).
- `variant`: `pill` (fully rounded), `rounded` (rounded rectangle) or `modern` (white with a border; gray only). `color` is a role, not a hue: `gray`, `brand`, `accent`, `error`, `warning`, `success`. `size`: `sm`, `md`, `lg`.
- Status badges always carry a word (and ideally a dot or icon), never color alone.
- `color="accent"` uses the logo's needle orange: keep it for highlights like "New" or "Beta", never for status.
