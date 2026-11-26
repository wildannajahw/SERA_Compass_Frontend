# Skeleton

Placeholder shapes while content loads, so the layout doesn't jump.

- `Skeleton` (`variant` `rounded`, `text`, `circular` or `rectangular`; size via `className`; `animation` `pulse` or `false`), `SkeletonText` (`lines`), `SkeletonAvatar` (`size` like Avatar); wrap a loading region in `SkeletonRegion` (`label`) so screen readers hear "Loading" once.
- Match the real layout; show skeletons for loads over ~300ms, a spinner (LoadingIndicator) for actions inside a button or panel.
