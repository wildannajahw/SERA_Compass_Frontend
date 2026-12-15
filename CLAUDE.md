# Compass

Compass is an issue tracker (a Jira-style app: boards, issues, comments). It is one project: the app and the components it is built from are both in `src/`. Full background: README.md, docs/design-system.md (components, tokens, tests), CONTRIBUTING.md, CHANGELOG.md, and docs/stack-research.md (why this stack).

## Commands

- `npm ci` — install (once)
- `npm run dev` — the app at http://localhost:5173. Use this to review app changes.
- The component pages are part of the app, at http://localhost:5173/components (playground with prop controls, code, props table, examples). Use them to review component changes. `npm run docs:data` refreshes what they read; `dev`, `build` and `typecheck` run it for you.
- `npm run typecheck` / `npm run lint` (both cover all of `src/`)
- `npm run build` — builds the app into `dist/`.
- `CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run test:behavior` — component behavior tests
- `npm run test:visual` — screenshots + behavior tests. Baselines must come from the Playwright Docker image (see docs/design-system.md); do not update them from a local Chrome.

## Where things are

Everything imports through `@/…`, which is `src/`.

- `src/routes/` — pages, as TanStack Router file routes. `__root.tsx` holds what every page shares; `_app.tsx` is the signed-in shell (sidebar, session check) and `login.tsx` is sign-in. `src/routeTree.gen.ts` is generated: never edit it.
- `src/features/` — building blocks of screens (for example `issue-detail.tsx`).
- `src/api/db.ts` — a stand-in server (in memory, saved to localStorage). `src/api/queries.ts` — the TanStack Query options and mutation hooks. Screens use the hooks, never `db.ts` state directly.
- `src/components/ui/` — the Compass components. `index.ts` lists everything that can be imported; the app imports from `@/components/ui`.
  - `base`, `application`, `foundations`, `shared-assets` — general-purpose components (buttons, inputs, selects, navigation, tables, charts, artwork). Compass's own code, written on React Aria.
  - `icons` — the one place icons come from (Lucide plus our own file-type icons). Import icons from `@/components/ui/icons`; to use a new one, add it to that module.
  - `compass` — Compass originals (Board, IssueCard, InlineEdit, UserPicker, RichTextEditor, Alert, Card, FilterBar, DataGrid, CalendarView, …).
  - `templates` — page templates with sample data.
- `src/styles/` — global styles: `index.css` (the app's one stylesheet), `compass-variables.css` and `compass-theme.css` (the theme), `tokens.json` (the source of truth for the theme). The theme's token structure is still based on Untitled UI React's theme (MIT): keep `LICENSE-untitled-ui.txt` while that is true.
- `src/fonts/`, `src/hooks/`, `src/utils/` — fonts, shared hooks, and helpers such as `cx`.
- `docs/` — what the component pages read: `content/<Name>.md` (guidance) and `previews/<Name>.html` (one example page per component, also used by the tests). Also `design-system.md` and `stack-research.md`.
- `src/features/component-docs/` — the component pages themselves, at `/components` and `/foundations/<name>` (public, outside the signed-in shell): `registry.tsx` (pages and starting props), `foundations.tsx`, `playground.tsx`, `pages.tsx`, `shell.tsx`, `paths.ts`.
- `tests/visual/` — `interactions.spec.ts` (behavior tests), `components.spec.ts` and `__screenshots__/` (screenshot tests).
- `scripts/` — builds and serves the component page and the test previews. `eslint-rules/` — the color rule.
- `index.html`, `vite.config.ts` — the app's entry page and build config.

## Rules for the app

- Build screens from Compass components. If something is missing, add it to `src/components/ui/` (rules below) instead of writing one-off UI in a route or feature.
- State that should survive a refresh or be shareable (filters, sort, the open issue) goes in the URL: route params, or search params declared with Zod in the route's `validateSearch`. No separate URL-state library.
- Server data goes through TanStack Query. A project's issues are one cached list (`issuesQuery`); views derive from it, so an edit shows everywhere. Change issues with `useUpdateIssue().update`, which is optimistic and rolls back on failure; tell the person with a toast when it does.
- Card order is the issue's `rank`, a fractional index. Compare ranks as plain strings (never `localeCompare`) and make new ones with `rankBetween`.
- Use `@internationalized/date` and `Intl` for dates. Don't add date-fns, dnd-kit, cmdk, another icon package, or another component or styling library: the Compass components already cover them. Don't copy components from Untitled UI, shadcn/ui or other libraries; use them as reference only and write our own.
- It is a client-rendered app. Don't add server rendering or a meta-framework.

## Rules for components

- Sizes in rem: Tailwind's spacing and text classes (`p-3`, `w-70`, `text-sm`), not `px` values or inline pixel widths. Between 1024px and 1679px wide the app shrinks its root font size (`src/styles/index.css`) so laptops keep the large-screen layout, and only rem sizes shrink with it. Borders, rings and hairlines stay in px.
- Semantic color classes only (`bg-primary`, `text-tertiary`, `border-secondary`, `bg-error-50`), in the app too. The `compass/no-raw-colors` ESLint rule blocks Tailwind's palette, hex colors and `palette-*`.
- Build new components on React Aria Components where it fits; use `focusRing` for focus; status needs an icon and a word, never color alone.
- Prop conventions: `variant` = look, `color` = meaning, `size` sm/md/lg, `is*` booleans, `iconLeading`/`iconTrailing`, `label` + `hint` + `errorMessage`, `x` / `defaultX` / `onXChange`. Write JSDoc on every prop: the docs read it.
- A new component needs: export in `src/components/ui/index.ts`, a preview in `docs/previews/`, `docs/content/<Name>.md`, an entry in `src/features/component-docs/registry.tsx`, an entry in `CHANGELOG.md`, and a behavior test if it has its own keyboard or pointer handling.
- Microcopy: sentence case, verb-first buttons, no exclamation marks. This applies to the app as well.
- Never rename or remove a prop or token without an entry under "Removed" in `CHANGELOG.md`; the app must be updated in the same change.
