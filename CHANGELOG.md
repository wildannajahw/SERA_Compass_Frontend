# Changelog

All notable changes to Compass: the app and the design system it is built from. Versions 2.0.0 and earlier are from when this repository was only the design system, published as Compass UI. The app starts its own numbering at 0.1.0. Versions follow [semantic versioning](https://semver.org): see `CONTRIBUTING.md` for what counts as a patch, minor or major change.

## Unreleased

This repository is now Compass, an issue tracker, with the design system inside it. The issue tracker's screens and page templates were then removed again (see "Removed"), leaving the components and the pages that document them.

### Added
- A `commit-msg` hook checking the commit subject against the house format, `ver:<x.y.z> ticket:<id> msg:<what changed>`, through `scripts/check-commit-message.mjs`. `ver` is a semantic version, `ticket` is an issue key with no spaces (`none` where there is no ticket) and `msg` runs to the end of the line; the body is not checked. Merge, revert and fixup/squash subjects are left alone, because git writes them and they cannot be reformatted. A rejected message prints the subject it got, the shape it wanted and two examples. Commits before this one predate the format and do not match it.
- Git hooks through Husky, installed on `npm install` by the `prepare` script. `pre-commit` runs `npm run lint` and `npm run test:lint-rule` (about three seconds); the rule tests run with the lint because a broken `feature-boundaries.js` reports nothing and would pass bad imports through silently. `pre-push` runs `npm run typecheck`, which is slower and regenerates the component-page data through `pretypecheck`, so it runs once per push rather than on every commit. Both are a convenience rather than a gate: `git commit --no-verify` skips them and they only exist for whoever has run `npm install`.
- An architecture for the app layer, documented in `docs/architecture.md` and enforced by the `compass/feature-boundaries` ESLint rule. A feature is a vertical slice under `src/features/<feature>/` whose `index.ts` is its public API; inside a slice, dependencies point inward through `presentation`, `application` and `domain`, with `infrastructure` implementing the ports `application` declares. `domain/` is plain TypeScript, `presentation/` is the only layer that imports `@/components/ui`, and `infrastructure/` is the only place `@/lib/http` and `fetch` may appear. The rule also keeps the component library app-agnostic: nothing in `src/components/ui/` may import a feature, a route or TanStack Query or Router, and nothing outside the library may deep-import it (`@/components/ui/icons` excepted). A feature only has the layers it has earned, so a presentation-only feature such as `component-docs` passes as it stands. `src/lib/http.ts` holds the base URL, JSON encoding and `HttpError`. `node scripts/new-feature.mjs <name> --layers …` scaffolds a feature with the layers it needs and no others. Edges between features are declared in the `features` option in `eslint.config.js`, so the dependency graph is readable in one place.
- `AppleSignInProvider` and `AppleSignInButton`: the Sign in with Apple button, drawn by Apple's own Sign in with Apple JS from Apple's servers. It exists because Apple's artwork cannot ship here (see the SocialButton note under Changed), so this redistributes nothing. Put the provider once around the app with a Services ID and a registered https return URL; `SocialButton social="apple"` then becomes Apple's real button, and outside a provider it stays the stand-in. Apple owns how it looks: two colors, three labels and its own corner radius. `size` matches `SocialButton`'s heights, and because Apple takes px while Compass sizes in rem, the button measures its own box and redraws at that many px whenever it changes, so it stays level with the other buttons when the root font shrinks on a laptop. Apple clamps to 130-375px wide and 30-64px tall, so keep a sign-in column at or under 375px. `color="auto"` follows the surface: Apple's white button on a light page, black on a dark one. Apple's script draws into the id `appleid-signin` and no other, so a page can hold one; a second renders nothing. Its card is marked `external`, so it is left out of the screenshot tests.
- The app keeps its large-screen layout on laptops: between 1024px and 1679px wide, `src/styles/index.css` shrinks the root font size in step with the window (from 16px at 1680px down to 12.19px, 76.2%, at 1280px and below). Every Compass size is in rem, so text, padding, icons, the sidebar and board columns shrink together; all four board columns and the whole sidebar fit from 1280×720 up. Phones and screens 1680px and wider are unchanged.
- Sign-in for the app at `/login`: a product picture on wide screens and a sign-in card with email, password, "Remember me" and a "Sign in as Dana Whitfield" shortcut. A wrong email or password shows an error alert, keeps the email and clears the password. Every page now needs a session: without one it goes to `/login?redirect=…` and comes back after signing in. The sidebar's account card shows the signed-in person and signs out. Sign-in is a stand-in in `src/api/db.ts` (`DEMO_PASSWORD`), with `sessionQuery`, `useCurrentUser`, `useSignIn` and `useSignOut` in `src/api/queries.ts`.
- `SidebarNavigationSimple`: `account` fills the account card with the signed-in person, and `onSignOut` is called from its "Sign out" item.
- `NavAccountCard` and `NavAccountMenu`: `onSignOut`, called when "Sign out" is pressed.
- `Avatar`: `isColorful` gives initials a soft background color picked from `alt` (or `initials`), so the same person always gets the same color. Off by default. `IssueCard`'s `assignee` takes `isColorful` too. The app's board and sign-in page use it.
- The Compass app in `src/`: a client-rendered app on Vite, TanStack Router and TanStack Query. A project board with drag and drop and filters kept in the URL, and an issue view that opens over the board at its own URL, with the title, description, status, priority, assignee and estimate editable in place. Changes are optimistic and roll back with a toast if saving fails. Data is a stand-in server in `src/api/db.ts`, saved to the browser's localStorage. Run it with `npm run dev`.
- `Board`: columns of cards that people drag to change an item's stage and order, for tasks, tickets, deals or orders. Cards show a title, labels, a reference, an assignee and optional extra content, or anything you pass to `renderItem`. Columns show their count, can have a work-in-progress `limit` that warns with "Over limit", an "Add item" button and an empty state that accepts drops. `items` / `defaultItems` / `onItemsChange` hold the order, and `onItemMove` reports each move with the neighbouring items for saving a rank. Dragging works with a mouse, touch and the keyboard (Enter on a card's "Move" button, arrow keys to a position, Tab to another column, Enter to drop, Escape to cancel) and is announced to screen readers. `isReadOnly`, `isLoading`, `size` and `maxColumnHeight` are supported. A Compass original, built on React Aria's drag and drop.
- `IssueCard`: a summary of one issue, task or ticket, for boards, backlogs and lists of related issues. It shows the `type` (task, bug, story, epic or subtask) and `priority` as an icon with the word, the `reference`, `title`, `parent`, `status`, `labels`, `dueDate` (with `isOverdue`), subtask progress, comment and attachment counts, an `estimate` and the `assignee`. `href` or `onPress` makes the title a link or button and the whole card its click target, with one focus ring around the card. `variant="plain"` drops the frame so it fits inside a `Board` card through `renderItem`. A Compass original.
- `InlineEdit`: a value that reads as plain text and turns into a field when pressed, for editing a title, a description or a single detail in place. Enter saves and Escape cancels; leaving the field saves; `isMultiline` edits in a text area that grows, where Ctrl or Cmd + Enter saves. `validate` and `isRequired` refuse a value and keep the field open with a message. `onChange` can return a promise: the field shows "Saving…" until it settles and stays open with the error if it fails. `value` / `defaultValue` / `onChange` and `isEditing` / `onEditingChange` control it; `size` (`lg` for titles), `hint`, `errorMessage`, `placeholder`, `maxLength`, `renderValue`, `isLabelHidden`, `isActionsHidden`, `isReadOnly` and `isDisabled` are supported. Focus returns to the value after saving or cancelling from the keyboard. A Compass original.
- `UserPicker`: picks one or more people from a searchable list that shows their pictures, for an assignee, a reviewer or a set of watchers. `selectionMode` is `single` (picks and closes, with an "Unassigned" option to clear) or `multiple` (stays open, shows stacked pictures and "+2"). `variant` is `field`, `plain` for detail panels, or `avatar` for cards and table rows. `currentUserId` lists that person first and marks them "You". Search matches names and descriptions, and `onSearchChange` with `isLoading` supports loading people from a server. `value` / `defaultValue` / `onChange` hold the picked `id`s; `label`, `isLabelHidden`, `hint`, `placeholder`, `allowsEmpty`, `maxAvatars`, `size`, `isReadOnly` and `isDisabled` are supported. A Compass original, built on React Aria.
- `RichTextEditor`: a text editor with formatting, for descriptions, comments and notes. A toolbar with undo and redo, heading and subheading, bold, italic, underline, strikethrough, code, bulleted, numbered and check lists, quote, code block and link; `tools` picks which of them are available, and `isToolbarHidden` hides the toolbar. The usual keyboard shortcuts work, and so do typing shortcuts such as "- " for a list and "## " for a heading. `value` / `defaultValue` / `onChange` hold the content as an HTML string. `isReadOnly` shows saved content as formatted text with the same styles and drops anything outside the allowed formats. `label`, `isLabelHidden`, `placeholder`, `hint`, `errorMessage`, `size`, `minHeight`, `maxHeight`, `isDisabled` and `autoFocus` are supported. A Compass original, built on Tiptap.
- `RichTextEditor` mentions: set `mentions` to the people who can be mentioned and typing "@" opens a list of them, filtered by name; the arrow keys move, Enter or Tab picks and Escape closes. The toolbar gains a "Mention someone" button. A mention is saved as `<span data-type="mention" data-id="…" data-label="…">@Name</span>` and shown as a tinted name. `onMentionSearchChange` supports loading people from a server, and `getMentionedIds(html)` returns the `id`s mentioned in saved content, for notifications.
- `IssueDetailTemplate`: a page for one issue, task or ticket. An editable title and description, subtasks and comments with mentions on the left; status, assignee, reporter, watchers, story points, priority and labels on the right. Built from `InlineEdit`, `RichTextEditor`, `UserPicker`, `IssueCard`, `ActivityFeed` and `Select`.

### Changed
- `npm run build` now copies `src/fonts/OFL.txt` into `dist` beside the Geist and Geist Mono files it emits. Both fonts are under the SIL Open Font License 1.1, which asks that the licence travel with the font files wherever they go; the build emitted the two `.woff2` files and nothing else, so anything deployed or handed over as a `dist` bundle carried the fonts without it. `scripts/copy-font-license.mjs` finds whichever directories hold font files and puts a copy in each, so it keeps working if the asset layout changes.
- The component docs are part of the app: `/components` lists the foundations and every component, `/components/<name>` is one component (playground, code, props table, guidance, examples) and `/foundations/<name>` one foundation, with `?q=` filtering the list. They are public pages, outside the signed-in shell, so a link works for anyone the app is deployed to, and every page renders from its own address in a production build; "Components" at the foot of the app's sidebar opens them. The pages are in `src/features/component-docs/` and the routes in `src/routes/_docs.*`. `npm run docs:data` writes what they read, and `dev`, `build` and `typecheck` run it first. `npm run build` now also writes `dist/404.html` and `dist/_redirects`, so a static host serves those addresses without its own rewrite rule. The index lists each component as a card with its summary; it no longer shows a screenshot of it, which came from the visual tests' baselines.
- `SocialButton` shows each provider's own mark for Google, Facebook, X, Figma and Dribbble, taken unchanged from the brand kit that provider publishes for this use. Marks with fixed colors are files in `src/components/ui/base/buttons/social-logos/`; one-color marks are inlined. A mark whose colors its provider fixes is drawn as an image so nothing recolors it, which is why Google's G stays full color in `variant="gray"`; X, Figma's mono-line mark and the one-color Facebook and Dribbble marks follow `currentColor` and still tint. Apple keeps the neutral initial on purpose: the license on Apple's own download covers mock-ups of software for Apple's operating systems and forbids embedding, extracting, modifying or redistributing the artwork, none of which a web component library can honor, so `social="apple"` hands off to `AppleSignInButton` inside an `AppleSignInProvider`, and is the stand-in without one. The `SocialButton` API is unchanged.
- `SocialButton` draws Dribbble's mark in one color rather than full color, so `variant="gray"` tints it like the other one-color marks; its `color` variant draws it near-black, the color Dribbble's own kit uses.
- `SocialButton`'s Facebook surface is `#0866FF`, Meta's current brand blue, with `#0757D9` on hover; it was `#1877F2`, which no longer matches the logo Meta ships.
- The logo exports (`GoogleLogo`, `FacebookLogo`, `TwitterLogo`, `FigmaLogo`, `FigmaLogoOutlined`, `AppleLogo`, `DribbleLogo`) now take `SocialMarkProps` — `className` and `colorful` — instead of every SVG attribute, because some of them render an image rather than an inline `<svg>`. `SocialButton` passes only those two.
- `.svg` files can be imported for their URL, like `.png`: `src/assets.d.ts` declares them and `scripts/build-preview.mjs` inlines them for the test previews.
- `DataGrid`, `CalendarView`, the charts, `RichTextEditor` and `BulkImport` shrink with the app on laptops like every other component. Their pixel props (`width`, `minWidth`, `maxWidth`, a numeric `height`, `columnWidths`, `timelineHeight`, chart `height`, `minHeight`, `maxHeight`) still mean pixels at full size and are drawn smaller when the app is scaled down; saved `columnWidths` stay in full-size pixels. Row and header heights, the hour height and the compact-layout width scale the same way. `Kbd` and a few 10px labels use rem sizes. New hook `useRemScale` (`src/hooks/use-rem-scale.ts`) gives the current scale to code that sizes things in pixels.
- The app's signed-in pages moved under a pathless layout route, `src/routes/_app.tsx`, which holds the sidebar. URLs are unchanged. `CURRENT_USER_ID` is gone from `src/api/db.ts`: screens read the signed-in person with `useCurrentUser()`.
- Every component that was copied from Untitled UI React is rewritten as Compass's own code on React Aria Components: everything in `base/`, `application/`, `foundations/` and `shared-assets/`, plus `src/utils/` and `src/hooks/` (about 130 files). Names, props and defaults are unchanged, and each component was checked against a picture of how it looked before. No Untitled UI component code or npm package remains. The theme in `src/styles/` is still based on Untitled UI's theme structure, so `LICENSE-untitled-ui.txt` stays for it.
- New artwork: the four illustrations (box, cloud, credit card, documents), the background patterns, the rating star and laurel, and the verified tick and online dot on avatars are redrawn. Illustrations now share one size per step (152×120, 172×136, 220×174), so layouts around them can shift by a few pixels. The `square` pattern is upright and `grid-check` is a shaded checkerboard that follows dark mode.
- `BadgeWithFlag` shows a flag emoji built from the country code instead of loading an image from untitledui.com. Where the system has no flag emoji (Windows), it shows the two letters.
- Sample people and workspaces in the ready-made menus, account cards and examples now use Compass's sample data (Dana Whitfield, Ravi Menon, Lea Okafor, "Compass app"). `NavAccountCard`'s default `selectedAccountId` is now `"ravi"`.

### Fixed
- `Table`: the `size` prop now works when the table is not inside a `TableCard.Root`; it was always ignored.
- `Dropdown.Item` with `isUnstyled` now renders its children; it rendered empty. Items use their label for typeahead without `textValue`.
- `Avatar`: a new `src` is tried again after an earlier image failed to load.
- `RangeCalendar`: `highlightedDates` now marks those days; it was declared but ignored.
- `QRCode` replaces the code when `value`, `size` or `options` change; it added another one each time. `GridCheck` at `size="lg"` no longer crashes.
- `Carousel.Indicator` is named "Go to slide 1" (it read "Go to slide1"), and a render-prop `Carousel.IndicatorGroup` gets the real slide index.
- `useClipboard` reports the copied `id` on the fallback path. `ChartArea` gradients and `LoadingIndicator` gradients no longer clash when two are on one page.
- The component pages document the right types for the props a component inherits from React Aria. `npm run docs:data` parsed every file in one pass, which made react-docgen-typescript resolve each generic interface once and reuse that answer everywhere, so `Input`, `TextArea`, `Slider`, `RadioGroup`, `Select`, `ComboBox`, `TagSelect`, `PaymentInput`, `InputGroup` and `InputNumber` all listed `value`, `defaultValue` and `onChange` as a date, and `validate` took whatever the first component needed. Each file is now parsed on its own over one shared TypeScript program.
- The Select page shows its props again: its playground pointed at a component name that the generated data doesn't have, so the page had no controls and an empty props table.
- The playground gives a text box only to props a text box can fill. Props such as `acceptedFileTypes` (`string[]`) and `initialFile` (an object) matched on the word "string" in their type and got one, and typing in it broke the preview. Arrays and records now get a JSON editor that starts at `[]` or `{}`; other shapes are set in code.
- A playground switch for a prop that defaults to true starts on, and can be switched off. It read as off while the component rendered as on, so the only move available was to turn it on again, which changed nothing: `Avatar` and `AvatarProfilePhoto` `isRounded`, `ComboBox` `isShortcutVisible`, `MultiSelect` `isFooterVisible` and `isSearchVisible`, `Tag` `isAvatarBorderVisible`, `Popover` `isArrowVisible` and `PageHeader` `isDivided`.

- The folder is reorganised as one app project. Components are in `src/components/ui/` (they were in `src/components/` and `src/templates/`), imported with `import { … } from "@/components/ui"`. Global styles are in `src/styles/`, with `tokens.json`; fonts are in `src/fonts/`. The example pages are in `docs/previews/` (they were in `tests/visual/previews/`). `@/…` is the only import alias and points at `src/`.
- The version restarts at 0.1.0, for the app. It was 2.0.0, the design system's version.
- The project is renamed from Compass UI to Compass. The package is now `compass` and private; it was `@your-org/compass-ui`. The design system's README is now `docs/design-system.md`, and `README.md` describes the app.
- `npm run build` now builds the app into `dist/`. `npm run lint` and `npm run typecheck` cover the app as well as the design system.
- New dependencies for the app: `@tanstack/react-router`, `@tanstack/react-query`, `zod` and `fractional-indexing`, with `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite` and `@tanstack/router-plugin` for the build.
- The docs site's code samples import from `@/components/ui`, which is how the app imports components.
- New dependencies for `RichTextEditor`: `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extensions`, `@tiptap/extension-list`, `@tiptap/extension-mention` and `@tiptap/suggestion`. They are only loaded by apps that import `RichTextEditor`.
- Icons now come from one local module, `@/components/ui/icons`: Lucide icons (`lucide-react`) re-exported under Lucide's own names, plus Compass's own file-type icons (`FileIcon`, a page with a label such as PDF or CSV, drawn with semantic color tokens). `@untitledui/icons` and `@untitledui/file-icons` are removed. Icon shapes changed slightly as a result, and icon names follow Lucide (`Search`, `X`, `Pencil`, `Trash`; they were `SearchLg`, `XClose`, `Edit03`, `Trash01`). To use a new icon, add it to `src/components/ui/icons/index.ts`. `RichTextEditor` uses Lucide's numbered-list and quote icons in place of hand-drawn ones, and `IssueCard` shows a bug icon for the bug type. In the docs previews the icons global is `window.CompassIcons` (it was `window.UntitledIcons`).

### Removed
- The page templates (`src/components/ui/templates/`) and everything exported from them: `AppShell`, `DashboardTemplate`, `SignInTemplate`, `SignUpTemplate`, `DataTableTemplate`, `FormTemplate`, `IssueDetailTemplate`, `ListDetailTemplate`, `OnboardingTemplate`, `SettingsTemplate`, `SettingsSection`, `PageEmptyState`, `PageLoadingState`, `PageErrorState` and `PageStatesTemplate`. Their docs pages, previews, guidance, screenshot baselines and the `IssueDetailTemplate` behavior test are gone with them, and the component pages no longer have a "Templates" group. The components the templates were built from are unchanged: build a page from those instead.
- The issue tracker's own screens: every route under `src/routes/_app.*` (home, inbox, my issues, the project board, issues, backlog, filters, dashboards, settings, help, new issue), `src/routes/login.tsx`, their features (`src/features/issue-detail.tsx`, `src/features/sign-in.tsx`, `src/features/not-built.tsx`) and the stand-in server behind them (`src/api/`, so `db.ts`, `queries.ts`, `issuesQuery`, `sessionQuery`, `useUpdateIssue` and the rest). What this repository runs is now the component pages: `/` redirects to `/components`, and the docs header has no "Back to the app" button.
- `InputNumber`: the `granularity` prop. It was picked up from React Aria's date field, never read, and had no meaning on a number field; the component pages offered it as a day/hour/minute/second control. Nothing in the app passed it.
- `npm run preview` and the component gallery it served at http://localhost:4173. Use `npm run docs` to browse and try components. The docs are now at http://localhost:4173 itself; the `/docs/` path is gone.
- The separate docs site: `npm run docs`, `npm run build:docs`, `scripts/build-docs.mjs` and the `docs-dist/` build. Its pages are routes of the app now (see "Changed"); `docs/` keeps the guidance in `content/` and the examples in `previews/`, which both the pages and the visual tests read. `scripts/serve.mjs` now serves only the test previews.
- The design system package build (`npm run build:ui`, the `dist/` package, and the `exports`, `main`, `types` and `files` entries in `package.json`) and the iOS and Android token export (`npm run tokens`). The design system is used only by the app in this project.

## 2.0.0 (2026-11-26)

A major release. The older prop names that earlier versions deprecated, and the ones renamed in this release, are removed: see "Removed" below for what to change. The brand color also changes: primary buttons and other solid brand fills are now the logo navy.

### Added
- `CalendarView`: a calendar that lays events out by month, week or day, for schedules, bookings and due dates. A header with the date, week number, Previous/Today/Next, a view picker and optional "Add event" and search buttons. Events take a semantic `color`, can be all-day or span several days, and sit side by side when they overlap. The week and day views are a scrolling timeline of the whole day that opens at the working day, with a line at the current time; the day view has a small calendar and a details panel for the selected event, with its reminder, guests and optional duplicate, delete and edit buttons. In a container under 640px it switches to a compact layout (dots in the month, one day at a time in the week). Full keyboard support (arrow keys between days, Home/End, Page Up/Down, Enter). A Compass original.
- `Button`: a `variant` prop for the look (`primary`, `secondary`, `tertiary`, `link`), and `color` now takes the meaning, using the same names as the other semantic colors: `brand`, `gray`, `accent`, `success`, `warning`, `error`. For example `variant="secondary" color="error"` for a destructive action, or `variant="primary" color="success"` to approve. `accent`, `success` and `warning` are new looks, as are `gray` on a primary button (a neutral solid fill) and `brand` on secondary and tertiary buttons (brand-colored text and border). With `color` unset, `primary` and `link` are brand and `secondary` and `tertiary` are gray, so the default looks are unchanged. The `ButtonVariant` and `ButtonColor` types are exported.
- Docs site: a Foundations section with pages for colors, typography, spacing, radius, elevation, motion and layout. They are drawn from `tokens/tokens.json`, follow the light and dark switch, and each token name can be copied. Foundations appear in the sidebar, on the home page and in search.
- `Button`: `isFlush` and `isTextVisibleWhileLoading`, which follow the `is*` naming for booleans. They replace `noTextPadding` and `showTextWhileLoading`.
- Boolean props that follow the `is*` naming on Compass originals: `Card.Root` `isInteractive`, `DescriptionList` `isDivided`, `FilterBar` `isSearchHidden`, `PageHeader` `isDivided`, `Popover` `isArrowVisible`, `SectionHeader` `isDivided`, and `SectionFooter` `isSticky` and `isDivided`.
- `ButtonUtility`: a `variant` prop (`secondary`, `tertiary`) for the look, replacing `color`, which held looks rather than meanings.
- `Badge`, `BadgeWithDot`, `BadgeWithIcon`, `BadgeWithFlag`, `BadgeWithImage`, `BadgeWithButton` and `BadgeIcon`: a `variant` prop for the look (`pill`, `rounded`, `modern`), replacing `type`. The `BadgeVariant` type is exported.
- `BadgeGroup`: a `variant` prop for the look (`tinted`, `modern`), replacing `theme`. The `BadgeGroupVariant` type is exported.
- `FeaturedIcon`: a `variant` prop for the look (`tinted`, `gradient`, `solid`, `outline`, `modern`, `modern-neue`), replacing `theme`. The `FeaturedIconVariant` type is exported.
- `TabList` (`Tabs.List`): a `variant` prop for the look, replacing `type`, with the same values (`underline`, `line`, `button-brand`, `button-gray`, `button-border`, `button-minimal`).
- A `variant` prop for the look on `LoadingIndicator`, `CreditCard` (both replacing `type`), `AppStoreButton`, `GooglePlayButton`, `GalaxyStoreButton`, `AppGalleryButton`, `CloseButton`, `SocialButton` and `RatingBadge` (replacing `theme`). The values are unchanged.
- Boolean props that follow the `is*` naming on the restyled components:
  - `Avatar` and `AvatarLabelGroup`: `isRounded`, `isBordered`, `isVerified`, `isFocusable`. `AvatarProfilePhoto`: `isVerified`.
  - `Input`, `InputDate`, `InputFile`, `InputGroup`, `InputNumber`, `PaymentInput`, `InputTags`, `TextArea`, `Select`, `ComboBox`, `MultiSelect`: `isRequiredIndicatorHidden`. `InputTags`: `allowsDuplicates`.
  - `ComboBox` and `TagSelect`: `isShortcutVisible`. `MultiSelect`: `isFooterVisible`, `isSearchVisible`.
  - `HeaderNavigationBase`: `isBorderHidden`, `isCentered`. `SidebarNavigationSimple`: `isAccountCardVisible`, `isBorderHidden`. `SidebarNavigationSlim`: `isBorderHidden`, `isRightBorderHidden`.
  - `Tabs.List`: `isFullWidth`. `PaginationDot` and `PaginationLine`: `isFramed`. `PaginationPageDefault`, `PaginationPageMinimalCenter` and `PaginationCardDefault`: `isRounded`.
  - `Tag`: `isDotVisible`, `isAvatarBorderVisible`. `Toggle`: `isSlim`. `Tooltip`: `isArrowVisible`. `Dropdown.Item`: `isUnstyled`. `ChartBar`: `isStacked`. `RangeCalendar`: `isOutOfRangeVisible`, `isPresetsVisibleOnDesktop`. File upload list items: `isFailed`.
- Tokens `bg-success-strong`, `bg-success-strong_hover`, `bg-warning-strong` and `bg-warning-strong_hover`: filled surfaces dark enough for white text at 4.5:1, used by the primary success and warning buttons. `bg-success-solid` and `bg-warning-solid` are unchanged.

### Changed
- Accent palette (`palette-accent-100` to `palette-accent-950`) now follows the orange in the Compass logo: `300` is the logo's amber (`#ffb300`), `400` its mid orange (`#fa8700`) and `600` its red-orange (`#ee3c00`); the darker steps continue that red-orange. Every accent token, tint and component built on the scale shifts with it (accent alerts, badges, buttons, chart colors that use accent). `25` and `50` are unchanged. Text and fill contrast is the same or slightly higher, except white on the dark-mode `bg-accent-solid_hover`, which drops from 4.29:1 to 3.98:1.
- Dark mode: `text-accent-primary` and the `accent-700` tint now use `palette-accent-400` (the logo's mid orange) instead of `palette-accent-300`, so accent text stays orange and is not mistaken for warning yellow. Contrast is 8.05:1 on the page and 6.31:1 on `bg-accent-primary`.
- Brand palette re-centred on the logo navy: `palette-brand-500` is now `#002e79` (it was step 900). Steps 25 to 200 are unchanged, `300` (`#0c97f7`) and `400` (`#0162d4`) are the bright blues, and `600` to `950` are darker navies. The old bright `500` to `800` no longer exist as separate steps.
- Every token that pointed at a brand step now points at the new step closest in lightness, so links, icons, focus rings, tints and brand sections keep roughly their previous look and contrast. Several brand role tints now share a color as a result (`brand-200`/`brand-300`, `brand-400`/`brand-500`, `brand-600`/`brand-700`, `brand-800`/`brand-900` in light).
- The main brand fill `bg-brand-solid` is the navy `palette-brand-500` in the light theme, with `palette-brand-600` on hover (it was bright blue `#0075E2` with `#0e5dbb` on hover). Primary buttons, selected checkboxes, radios and toggles change from bright blue to navy; white text on it is 12.6:1. In the dark theme it is `palette-brand-400` with `palette-brand-300` on hover, because navy is nearly invisible on the dark page.
- `Button` docs: every prop description is rewritten to say what the prop does and when to use it. On the docs page `href` is no longer marked required, and `variant`, `color` and `size` list their current values in order, without the deprecated combined `color` values.
- Docs: the 16 props that had no description now have one (`DataGrid`, `FilterBar`, `RadioCardGroup`, `DateRangeFilter`, `BackgroundPattern`), and `href` is no longer marked required on `ButtonUtility` and `SocialButton`.

### Removed
Every prop below is gone; TypeScript reports each place that still passes one. Use the new name. Behavior and defaults are unchanged.

- Looks, now `variant`:
  - `type` on the badge components (`pill-color` is now `pill`, `color` is `rounded`, `modern` is unchanged), `Tabs.List`, `LoadingIndicator` and `CreditCard` (values unchanged).
  - `theme` on `BadgeGroup` (`light` is now `tinted`), `FeaturedIcon` (`light` is now `tinted`, `dark` is `solid`), the app store buttons, `CloseButton`, `SocialButton` and `RatingBadge` (values unchanged).
  - `color` on `ButtonUtility` (values unchanged).
- `Button`: the combined `color` values and the `ButtonLegacyColor` type. Replace `color="secondary"` with `variant="secondary"` (likewise `tertiary`), `color="primary"` with nothing, `color="link-color"` with `variant="link"`, `color="link-gray"` with `variant="link" color="gray"`, and `color="primary-destructive"` with `variant="primary" color="error"` (likewise for `secondary-`, `tertiary-` and `link-destructive`).
- `Alert`: `tone` and the `AlertTone` type (use `color`; `info` is `brand`).
- `Button`: `noTextPadding` (use `isFlush`) and `showTextWhileLoading` (use `isTextVisibleWhileLoading`).
- `PinInput.Root`: `disabled` and `invalid` (use `isDisabled` and `isInvalid`). `SocialButton`: `disabled` (use `isDisabled`).
- Booleans, now `is*`:
  - `Card.Root` `interactive` (`isInteractive`); `DescriptionList`, `PageHeader`, `SectionHeader` and `SectionFooter` `divider` (`isDivided`); `SectionFooter` `sticky` (`isSticky`); `FilterBar` `hideSearch` (`isSearchHidden`); `Popover` and `Tooltip` `arrow` (`isArrowVisible`).
  - Avatar family and pagination: `rounded` (`isRounded`), `border` (`isBordered`), `verified` (`isVerified`), `focusable` (`isFocusable`), `framed` (`isFramed`).
  - Inputs and selects: `hideRequiredIndicator` (`isRequiredIndicatorHidden`), `allowDuplicates` (`allowsDuplicates`), `shortcut` on `ComboBox` and `TagSelect` (`isShortcutVisible`), `showFooter` (`isFooterVisible`), `showSearch` (`isSearchVisible`).
  - Navigation: `hideBorder` (`isBorderHidden`), `hideRightBorder` (`isRightBorderHidden`), `centered` (`isCentered`), `showAccountCard` (`isAccountCardVisible`), `fullWidth` on `Tabs.List` (`isFullWidth`).
  - Others: `Tag` `dot` (`isDotVisible`) and `avatarContrastBorder` (`isAvatarBorderVisible`), `Toggle` `slim` (`isSlim`), `Dropdown.Item` `unstyled` (`isUnstyled`), `ChartBar` `stacked` (`isStacked`), `RangeCalendar` `showOutOfRangeDates` (`isOutOfRangeVisible`) and `showPresetsOnDesktop` (`isPresetsVisibleOnDesktop`), file upload list items `failed` (`isFailed`).
- Props that never had any effect: `contrastBorder` on `Avatar`, `AvatarLabelGroup` and `AvatarProfilePhoto`, and `avatarRounded` on `SidebarNavigationSimple`. Delete them where they are passed.

## 1.5.2 (2026-11-26)

### Added
- Component docs site (`npm run docs`, then http://localhost:4173/docs/): a page per component with a live playground, a control for every prop that can be set from a form (text, numbers, switches, choices, icons, and JSON for lists such as `items` or `columns`), the code for the current props, a props table read from the TypeScript source, usage guidance and the existing examples. Light and dark, searchable, built with Compass itself. `npm run build:docs` writes the static site to `docs-dist/` for hosting.
- `docs/registry.tsx` (the pages and their starting props) and `docs/content/*.md` (the guidance for each page).

## 1.5.1 (2026-11-26)

### Added
- `npm run preview`: a gallery of every component at http://localhost:4173 for manual testing, with search, a light and dark switch and a "Tested" checklist.

## 1.5.0 (2026-11-26)

Back-office components: a data grid, a record detail view, a permission matrix, CSV import and date range presets. All are Compass originals. Nothing existing changes, and `Table` stays as it is for short, simple tables.

### Added
- `DataGrid`: a data table driven by a `columns` list. Columns can be resized (drag, double-click to reset, or Shift+Left/Right), pinned to the left or right edge, and hidden, from a menu on each heading. Cells can be edited in place with a text, number or option editor and a `validate` check. Rows can expand to show details. With `height`, only the rows in view are rendered, so 10,000+ rows scroll smoothly. Full keyboard support (arrow keys, Home/End, Page Up/Down, Enter or F2 to edit).
- `DataGridColumnsButton`: a toolbar button listing every column with a checkbox, to show and hide columns.
- `DescriptionList`: read-only label and value pairs for record pages and side panels. `horizontal` or `stacked` layout, copy buttons, hints, a per-row action, a dash for empty values and a loading state.
- `PermissionMatrix`: roles across the top, permissions down the side, grouped by area. A group's checkbox grants or removes the whole group. Roles and single permissions can be locked; `isReadOnly` shows ticks instead of checkboxes.
- `BulkImport`: CSV import in three steps (upload, match columns, review). Detects the delimiter, matches columns to fields by name, checks required, number, email, date, unique and custom rules, lists every problem by row, downloads a problem report and a template, and imports the valid rows. `parseCsv` is exported on its own.
- `DateRangeFilter`: one button with quick ranges ("Last 30 days", "This quarter", "Year to date") and a calendar for custom ranges.
- `FilterBar`: `dateRange`, `defaultDateRange`, `onDateRangeChange`, `dateRangePresets` and `dateRangeLabel` add that date filter to the bar.
- `dateRangePresets` and `defaultDateRangePresets`: 14 ready-made ranges, including last 7/30/90 days, this and last quarter, and year to date.
- `DateRangePicker`: `presets` replaces the built-in shortcut list beside the calendar.
- Behavior tests (`npm run test:behavior`, also part of `npm run test:visual`): keyboard, editing, pinning, virtualization, permissions and import are checked in a real browser, not only by screenshot.
- Visual-test previews for all of the above.

### Fixed
- `NativeSelect`: the label and the select shared one id, and a select without a visible label ignored `aria-label`. Screen readers now read the right name.

## 1.4.0 (2026-11-25)

New Compass components for patterns Untitled UI only offers in its paid tier, designed and written from scratch (no Untitled UI PRO code or designs).

### Added
- `FilterBar`: search, saved views with counts, removable filter chips with "Clear all", an actions slot and an announced result count.
- `SectionHeader` and `SectionFooter`: the title row and action row of a section inside a page; the footer can stick to the bottom of a long form.
- `ActivityFeed` and `ActivityComment`: who did what, as a timeline or a list, grouped by day, with unread markers, a loading state and an empty state.
- `RadioCardGroup`: one choice shown as cards (plans, roles, formats), horizontal or vertical, with a radio or check indicator and field validation.
- Visual-test previews for all four.

## 1.3.0 (2026-11-25)

Caught up with Untitled UI's free components as of 18 Nov 2026.

### Added
- RatingStars and RatingBadge; QRCode (new dependency: `qr-code-styling`); CreditCard with a neutral network mark and a `networkLogo` slot.
- `theme="outline"` on the app-store buttons.
- ChartRadar, ChartGauge (activity rings) and `variant="pie"` on ChartDonut.
- `parseDate`, `today` and `getLocalTimeZone` exported for Calendar and DatePicker values.
- Visual-test previews for Calendar, the dropdown variants, Illustrations, Logo, Rating, QRCode, CreditCard, ChartRadar and ChartGauge.

### Fixed
- Calendar and RangeCalendar ignored `value` / `defaultValue` (and didn't call `onChange`) when used outside a DatePicker.

## 1.2.0 (2026-11-25)

Component API review against Primer, Polaris, React Spectrum, Carbon, Atlassian, MUI, Chakra and Tremor. No breaking changes: renamed props keep their old names as deprecated aliases.

### Added
- `errorMessage` on Input, InputGroup, InputNumber, PaymentInput, InputDate, InputTags, TextArea, Select, ComboBox, MultiSelect and TagSelect. It shows under the hint while the field is invalid, so help text stays visible.
- `isLoading` on Select and ComboBox (spinner, `aria-busy`).
- `size="lg"` on TextArea; `color="accent"` on FeaturedIcon and BadgeGroup.
- Alert: `color` (`gray`, `brand`, `accent`, `success`, `warning`, `error`) and `icon` (non-status colors only).
- Card: `variant` (`outlined`, `elevated`, `plain`), `padding` (`none`–`lg`), `Card.Header` `icon`.
- StatCard: `size`, `isLoading`, `change.direction: "flat"`.
- Accordion: `size`, `chevronPosition`, `expandedKeys` / `onExpandedChange`, `isDisabled`, per-item `description` / `isDisabled`.
- Breadcrumbs: `size`, `maxVisibleItems` (collapses the middle into a "…" button).
- Stepper: `size`, per-step `status` (including `error`) and `isDisabled`, `onStepPress`.
- Popover: `size`, `arrow`, `isOpen` / `onOpenChange`.
- Kbd: `size`; new `KbdShortcut` that shows ⌘ or Ctrl for the platform.
- Skeleton: `variant`, `animation`; `SkeletonAvatar` `size`.
- PinInput: `isDisabled`, `isInvalid`.
- JSDoc descriptions on every public prop (752).

### Deprecated
- Alert `tone` (use `color`; `info` becomes `brand`).
- PinInput `disabled` / `invalid` (use `isDisabled` / `isInvalid`).

## 1.1.0 (2026-11-25)

### Added
- Components: Alert, Toast (`toast()`, `toast.success()`, `Toaster`), Card, Breadcrumbs, Skeleton (`SkeletonText`, `SkeletonAvatar`, `SkeletonRegion`), CommandPalette (with `useCommandPaletteShortcut`), Accordion, Stepper, Popover, Divider, Kbd, StatCard, PageHeader.
- Page templates: Dashboard, Settings, List/detail, Data table (filters, bulk actions, undo), Form (validation and error summary), Sign in, Sign up, Onboarding, Page states (empty, loading, error), plus `AppShell`.
- Tokens: `duration-*`, `ease-*`, `bp-*`, layout (`container-max`, `content-readable`, `sidebar-width`, `header-height`, `page-gutter`) and `z-*`, with matching Tailwind classes (`duration-moderate`, `ease-enter`, `max-w-readable`, `z-modal`).
- Chart palette: `chart-1` to `chart-8`, each at least 3:1 against the page in both themes.
- `focusRing`: the one focus style for custom controls.
- Reduced-motion support in the theme.
- Tooling: `compass/no-raw-colors` ESLint rule, Playwright visual tests, iOS and Android token export.

### Changed
- App-store buttons (dark variant) use `bg-primary-solid` instead of a hard-coded color.
- `FormField` accepts validation `rules`.

### Removed
- `focus-shadow` token (replaced by `focusRing`).

## 1.0.0

- Untitled UI React's open-source components with the Compass brand: palettes from the logo, role-named tints (`neutral`, `brand`, `accent`, `error`, `warning`, `success`), WCAG AA text contrast fixes, Geist fonts, elevation shadows, Compass logo, theme switching with `data-theme`.
