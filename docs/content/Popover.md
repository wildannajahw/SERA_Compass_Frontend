# Popover

Rich, interactive content anchored to a trigger: quick filters, an inline form, help with a link. For a plain label use Tooltip.

- `Popover` (`trigger` element, `title`, `children`, `placement`, `size` `sm` / `md` / `lg` (240 / 320 / 400px), `isArrowVisible`).
- Open state: `defaultOpen`, or `isOpen` + `onOpenChange` when controlled. Focus moves inside and returns to the trigger on close; Esc closes.
