# Compass

Compass is a component library (built for a Jira-style issue tracker: boards, issues, comments) and the pages that document it, both in `src/`. The issue tracker's own screens and page templates were removed; what runs is the component reference at `/components`. Full background: README.md, docs/design-system.md (components, tokens, tests), docs/architecture.md (how the app layer is arranged), CONTRIBUTING.md, CHANGELOG.md, and docs/stack-research.md (why this stack).

## Commands

- `npm ci` — install (once)
- `npm run dev` — the component pages at http://localhost:5173/components (playground with prop controls, code, props table, examples). Use them to review component changes. `npm run docs:data` refreshes what they read; `dev`, `build` and `typecheck` run it for you.
- `npm run typecheck` / `npm run lint` (both cover all of `src/`)
- `npm run build` — builds the component pages into `dist/`.
- `CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run test:behavior` — component behavior tests
- `npm run test:visual` — screenshots + behavior tests. Baselines must come from the Playwright Docker image (see docs/design-system.md); do not update them from a local Chrome.

## Where things are

Everything imports through `@/…`, which is `src/`.

- `src/routes/` — pages, as TanStack Router file routes. `__root.tsx` holds what every page shares; `_docs.tsx` is the shell around the component pages, `index.tsx` redirects to them and `$.tsx` is the 404. `src/routeTree.gen.ts` is generated: never edit it.
- `src/features/` — `not-found.tsx` and the component pages in `component-docs/`.
- `src/components/ui/` — the Compass components. `index.ts` lists everything that can be imported; import from `@/components/ui`.
  - `base`, `application`, `foundations`, `shared-assets` — general-purpose components (buttons, inputs, selects, navigation, tables, charts, artwork). Compass's own code, written on React Aria.
  - `icons` — the one place icons come from (Lucide plus our own file-type icons). Import icons from `@/components/ui/icons`; to use a new one, add it to that module.
  - `compass` — Compass originals (Board, IssueCard, InlineEdit, UserPicker, RichTextEditor, Alert, Card, FilterBar, DataGrid, CalendarView, …).
- `src/styles/` — global styles: `index.css` (the one stylesheet), `compass-variables.css` and `compass-theme.css` (the theme), `tokens.json` (the source of truth for the theme). The theme's token structure is still based on Untitled UI React's theme (MIT): keep `LICENSE-untitled-ui.txt` while that is true.
- `src/fonts/`, `src/hooks/`, `src/utils/` — fonts, shared hooks, and helpers such as `cx`.
- `docs/` — what the component pages read: `content/<Name>.md` (guidance) and `previews/<Name>.html` (one example page per component, also used by the tests). Also `design-system.md` and `stack-research.md`.
- `src/features/component-docs/` — the component pages themselves, at `/components` and `/foundations/<name>`: `registry.tsx` (pages and starting props), `foundations.tsx`, `playground.tsx`, `pages.tsx`, `shell.tsx`, `paths.ts`.
- `tests/visual/` — `interactions.spec.ts` (behavior tests), `components.spec.ts` and `__screenshots__/` (screenshot tests).
- `scripts/` — builds and serves the component page and the test previews. `eslint-rules/` — the color rule.
- `index.html`, `vite.config.ts` — the entry page and build config.

## Rules for the pages

- Build the pages from Compass components. If something is missing, add it to `src/components/ui/` (rules below) instead of writing one-off UI in a route or feature.
- State that should survive a refresh or be shareable (the list filter, for example) goes in the URL: route params, or search params declared with Zod in the route's `validateSearch`. No separate URL-state library.
- Use `@internationalized/date` and `Intl` for dates. Don't add date-fns, dnd-kit, cmdk, another icon package, or another component or styling library: the Compass components already cover them. Don't copy components from Untitled UI, shadcn/ui or other libraries; use them as reference only and write our own.
- It is a client-rendered app. Don't add server rendering or a meta-framework.

## Rules for the app layer

Full reference: `docs/architecture.md`. `npm run lint` enforces most of it through `compass/feature-boundaries`.

- A feature is a vertical slice under `src/features/<feature>/`, with `index.ts` as its public API. Routes and other features import `@/features/<feature>` and nothing deeper.
- Inside a slice, dependencies point inward: `presentation` → `application` → `domain`, with `infrastructure` implementing the ports `application` declares. Nothing points at `infrastructure`.
- `domain/` is plain TypeScript: no React, no TanStack, no React Aria, no `@/components/ui`, no `@/lib/http`, no `@/hooks`.
- `presentation/` is the only layer that imports `@/components/ui`. `infrastructure/` is the only place `@/lib/http` and `fetch` may appear.
- A feature only has the layers it has earned, and never an empty one. Most start as `presentation/` and `index.ts`. `component-docs` is presentation only, and correct as it stands.
- A use case that only forwards to a gateway is deleted. A DTO that is structurally identical to its domain type gets no mapper and no second type.
- Query keys and `queryOptions` live in `application/` and are exported from `index.ts`; no component builds a key. Route loaders read the query cache, so a loader and its screen must land on one entry.
- Nothing in `src/components/ui/` may import `@/features/…`, `@/routes`, `@tanstack/react-query` or `@tanstack/react-router`. Components take what they need as props.
- New feature: `node scripts/new-feature.mjs <name> --layers presentation,…`.

## Rules for components

- Sizes in rem: Tailwind's spacing and text classes (`p-3`, `w-70`, `text-sm`), not `px` values or inline pixel widths. Between 1024px and 1679px wide the app shrinks its root font size (`src/styles/index.css`) so laptops keep the large-screen layout, and only rem sizes shrink with it. Borders, rings and hairlines stay in px.
- Semantic color classes only (`bg-primary`, `text-tertiary`, `border-secondary`, `bg-error-50`), in the pages too. The `compass/no-raw-colors` ESLint rule blocks Tailwind's palette, hex colors and `palette-*`.
- Build new components on React Aria Components where it fits; use `focusRing` for focus; status needs an icon and a word, never color alone.
- Prop conventions: `variant` = look, `color` = meaning, `size` sm/md/lg, `is*` booleans, `iconLeading`/`iconTrailing`, `label` + `hint` + `errorMessage`, `x` / `defaultX` / `onXChange`. Write JSDoc on every prop: the docs read it.
- A new component needs: export in `src/components/ui/index.ts`, a preview in `docs/previews/`, `docs/content/<Name>.md`, an entry in `src/features/component-docs/registry.tsx`, an entry in `CHANGELOG.md`, and a behavior test if it has its own keyboard or pointer handling.
- Microcopy: sentence case, verb-first buttons, no exclamation marks. This applies to the component pages as well.
- Never rename or remove a prop or token without an entry under "Removed" in `CHANGELOG.md`; the component pages must be updated in the same change.
