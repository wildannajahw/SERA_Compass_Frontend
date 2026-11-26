# Alert

An inline message about the state of a page or section. It stays until resolved or dismissed; for transient feedback use a Toast.

- `color`: `brand` (neutral information, default), `gray` (low-priority notes), `accent` (highlights that aren't status), `success`, `warning`, `error`. Status colors always show their own icon, so color is never the only signal; `icon` replaces the icon on `gray`, `brand` and `accent` only.
- `variant`: `card` (white, default), `subtle` (tinted), `banner` (full-width strip at the top of a page).
- `title` (short), `children` (what to do), `actions` (buttons or links), `onDismiss`. Errors use `role="alert"` so screen readers announce them.
