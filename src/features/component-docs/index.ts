/**
 * The component pages at `/components` and `/foundations/<name>`.
 *
 * This file is the feature's public API: routes import `@/features/component-docs`
 * and nothing deeper. See docs/architecture.md.
 *
 * The feature is presentation only. It reads generated JSON and renders pages, so it
 * has no domain rules, no ports and no adapters, and therefore none of those layers.
 * `.generated/` sits at the feature root: it is the feature's data, not the layer's.
 */

export { DocsShell, useDocsTheme } from "./presentation/shell";
export { Index, ComponentPage, NotFound, findPage, findFoundation } from "./presentation/pages";
export { FoundationPage } from "./presentation/foundations";
export { INDEX_PATH, pathFor, slug } from "./presentation/paths";
