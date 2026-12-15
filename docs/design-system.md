# Compass design system

The components, Tailwind CSS v4 theme and design tokens that the Compass app is built from. They are part of the app's own source: components in `src/components/ui/`, global styles in `src/styles/`. This page covers how to use and test them; `README.md` covers the app. The live reference is the app's own component pages: `npm run dev`, then http://localhost:5173/components.

## Use it in the app

```tsx
import { Button, toast } from "@/components/ui";
import { Plus } from "@/components/ui/icons";

export function NewIssue() {
  return <Button iconLeading={Plus} onClick={() => toast.success("Issue created.")}>New issue</Button>;
}
```

`@/…` points at `src/`. The app's one stylesheet (`src/styles/index.css`) already brings in Tailwind, the two plugins, the tokens and the theme, and Tailwind scans `src/` for classes. `<Toaster />` is mounted once in the app's root route.

Dark mode: put `data-theme="dark"` (or the `dark-mode` class) on `<html>`.

Only use semantic classes (`bg-primary`, `text-tertiary`, `border-secondary`, `bg-brand-solid`, `bg-error-50`), in the app as well as in components. `npm run lint` enforces this with the `compass/no-raw-colors` rule: it rejects Tailwind's default palette (`bg-blue-600`), hard-coded colors (`bg-[#0075E2]`) and raw palette steps (`bg-palette-brand-600`) anywhere in strings, including `cx()` calls and variant maps. For a real exception, such as a partner's brand color, add `// eslint-disable-next-line compass/no-raw-colors -- reason`.

## Where things are

| Path | What it is |
|---|---|
| `src/components/ui/` | Components (`base`, `application`, `foundations`, `shared-assets`, `compass`) and page templates (`templates`). `index.ts` lists everything that can be imported. |
| `src/styles/` | `index.css` (the app's stylesheet), `compass-variables.css` (token values for light and dark) and `compass-theme.css` (Tailwind v4 theme), both generated from `tokens.json`, the source of truth for color, type, spacing, radius, elevation, motion, layout and z-index. |
| `src/fonts/` | Geist and Geist Mono (SIL Open Font License). |
| `src/hooks/`, `src/utils/` | Shared hooks and helpers (`cx`). |
| `eslint-rules/` | The `compass/no-raw-colors` rule. |
| `docs/` | The component page: the site (`app.tsx`, `playground.tsx`, `registry.tsx`, `foundations.tsx`), the guidance for each component (`content/<Name>.md`) and one example page per component (`previews/<Name>.html`). |
| `scripts/` | Builds the component page and the preview bundles, and serves them locally. |
| `tests/` | Lint-rule tests and Playwright tests (`tests/visual/`: behavior tests, screenshot tests and their baseline images). |

## Issue tracker components

Built for the Compass app, and usable anywhere:

| Component | Use it for |
|---|---|
| `Board` | Kanban columns of cards that people drag to change stage and order. |
| `IssueCard` | A summary of one issue, on a board, in a backlog or in a list. |
| `InlineEdit` | Editing a title or a single detail in place. |
| `UserPicker` | Picking an assignee, a reviewer or watchers. |
| `RichTextEditor` (+ `getMentionedIds`) | Descriptions and comments, with mentions; `isReadOnly` shows saved content. |
| `IssueDetailTemplate` | A reference layout for an issue page. |

## Back-office components

For admin and operations screens:

| Component | Use it for |
|---|---|
| `DataGrid` (+ `DataGridColumnsButton`) | Long or wide lists: resizable, pinnable and hideable columns, editing in place, expandable rows, and virtualized scrolling when you set `height`. Sorting and filtering stay yours: pass sorted `rows` and handle `onSortChange`. |
| `Table` | Short, simple tables. |
| `DescriptionList` | A record's fields, read-only, on a detail page or in an expanded row. |
| `PermissionMatrix` | Which role can do what. |
| `BulkImport` | Importing many records from a CSV file. Parsing and checks run in the browser; `onImport` gets the valid rows. |
| `FilterBar` with `onDateRangeChange`, or `DateRangeFilter` | Date filters with quick ranges ("Last 30 days", "This quarter"). |

```tsx
<DataGrid
  aria-label="Invoices"
  height={480}
  rows={invoices}
  selectionMode="multiple"
  columns={[
    { id: "id", header: "Invoice", pin: "left", isRowHeader: true, allowsHiding: false },
    { id: "customer", header: "Customer", editor: "text", validate: (v) => (v.trim() ? null : "Enter a customer name.") },
    { id: "amount", header: "Amount", align: "end", pin: "right", editor: "number" },
  ]}
  onCellEdit={({ rowId, columnId, value }) => saveInvoice(rowId, { [columnId]: value })}
  renderExpandedRow={(row) => <DescriptionList size="sm" layout="stacked" columns={3} items={detailsFor(row)} />}
/>
```

To remember a person's layout, save `columnWidths`, `pinnedColumns` and `hiddenColumns` from their `on…Change` callbacks and pass them back in. `DataGrid` lays out left to right only for now.

## Component docs

The component pages are part of the app: run `npm run dev` and open http://localhost:5173/components. They need no session, so the components can be shown to anyone the app is deployed to, and "Components" at the foot of the app's sidebar opens them. Each component page has:

- a **playground**: the live component with a control for every prop that can be set from a form. Lists such as `items`, `rows` or `columns` are edited as JSON; function and element props are set in code and listed in the table;
- the **code** for the props you've set, ready to copy;
- a **props table** read from the TypeScript source (names, types, defaults and the JSDoc descriptions);
- **how to use it** (from `docs/content/<Name>.md`) and the **examples** (the same files the visual tests use).

To add a page: add `docs/previews/<Name>.html` and `docs/content/<Name>.md`, then an entry in `src/features/component-docs/registry.tsx` with the component, where its props are declared, and its starting props.

### Addresses

`/components` lists the foundations and every component, `/components/<name>` is one component and `/foundations/<name>` one foundation; `?q=` filters the list. The name is the id in kebab case, from `slug()` in `src/features/component-docs/paths.ts`, so `RichTextEditor` is at `/components/rich-text-editor`.

The pages live in `src/features/component-docs/`: `registry.tsx` (which components have a page, and their starting props), `playground.tsx` (the prop controls and the code), `foundations.tsx` (the token pages), `pages.tsx` (index, component page, not found) and `shell.tsx` (the list on the left, search, breadcrumb and the light/dark switch). The routes are `src/routes/_docs.*`.

### What they read

`npm run docs:data` writes `src/features/component-docs/.generated/data.json`: the props of every component (read from the TypeScript source with `react-docgen-typescript`), the guidance in `docs/content/` and the examples in `docs/previews/`. `npm run dev`, `npm run build` and `npm run typecheck` run it first, so it is never stale; the file is generated, and not in git.

### Hosting

It is one client-rendered app, so a host asked for `/components/button` has no such file. `npm run build` writes `dist/404.html` and `dist/_redirects` after the build (`scripts/spa-fallback.mjs`), which covers GitHub Pages, S3, Netlify and Cloudflare Pages; on nginx or Apache, point unknown paths at `index.html` (`try_files $uri /index.html;`).

## Scripts

| Command | What it does |
|---|---|
| `npm run typecheck` | TypeScript, strict. |
| `npm run lint` | ESLint with the Compass color rule, over all of `src/`. |
| `npm run test:lint-rule` | Unit tests for the color rule. |
| `npm run docs:data` | Rereads the props, guidance and examples the component pages show. `dev`, `build` and `typecheck` run it first. |
| `npm run test:visual` | Renders every component in light and dark mode and compares screenshots, then runs the behavior tests. |
| `npm run test:behavior` | Only the behavior tests (`tests/visual/interactions.spec.ts`): keyboard, editing, pinning, virtualization, import. |
| `npm run test:visual:update` | Accepts the current rendering as the new baseline. |

## Visual tests

Screenshots depend on the browser build and fonts, so baselines must be made in the same environment CI uses. The first time, and whenever a visual change is intended:

```bash
docker run --rm -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.64.1-noble \
  sh -c "npm ci && npm run test:visual:update"
```

Commit the PNGs in `tests/visual/__screenshots__/`. CI then fails any pull request whose rendering differs, and uploads a report showing the before, after and diff. To run locally against an installed Chrome instead of Playwright's download: `CHROME_PATH=/usr/bin/google-chrome npm run test:visual`.

Behavior tests live in `tests/visual/interactions.spec.ts` and use the same preview pages. They don't depend on fonts, so they run anywhere: `CHROME_PATH=/usr/bin/google-chrome npm run test:behavior`.

To add a component to the visual tests, add `docs/previews/<Name>.html` (copy an existing one; the first line sets the card's width and height). Add `external` to that first line for a card another company's script draws, such as `AppleSignInButton`: the component page still shows it, but it is left out of the screenshot tests, because what it renders depends on reaching that company rather than on our code.

## Using it outside this project

The design system is part of the Compass app and is not built or published as a package: the package build and the iOS and Android token export were removed when the project was reorganised. `src/styles/tokens.json` is still the source of truth for the theme, so both can be added back if another app needs them. Record every change to a component or token in `CHANGELOG.md`.

## Not included yet

- **Figma library:** build it from `src/styles/tokens.json` with a Figma variables import plugin, keeping the same token names, then publish it as a team library.
- **SVG logo:** the logo ships as PNG. Replace `src/components/ui/foundations/logo/*.png` with SVGs from the original vector file when you have it.
- **Partner logos:** sign-in, app-store and payment components use neutral placeholders. Add official marks from each provider's brand kit.

## License

The components in `src/components/ui/` are Compass's own code, written on React Aria Components. The theme in `src/styles/` (`compass-theme.css`, `compass-variables.css` and the structure of `tokens.json`) is still based on Untitled UI React's open-source theme, so its MIT notice is kept in `LICENSE-untitled-ui.txt`; the colors, fonts and elevation values are Compass's. Icons are Lucide (`lucide-react`, ISC), imported through `src/components/ui/icons`, plus Compass's own file-type icons. Fonts: Geist (SIL OFL, `fonts/OFL.txt`).
