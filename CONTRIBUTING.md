# Contributing to Compass

Compass is a set of components in `src/components/ui/`, with the pages that document them. This guide is about those components.

## Working on the app

- The component pages are in `src/features/component-docs/` and their routes in `src/routes/`. Run them with `npm run dev`; read "How it is put together" in `README.md` first.
- Build screens from Compass components. If the app needs a component that is missing, add it to `src/components/ui/` (below) so it gets docs and tests, then use it.
- Keep shareable state in the URL, server data in TanStack Query, and changes optimistic with a rollback and a toast on failure.
- Don't add a library for something the Compass components already do (dates, drag and drop, command palette, virtualized lists, styling).
- Before opening a pull request: `npm run typecheck`, `npm run lint`, `npm run build`, and try the change in the browser, including with the keyboard.

## Components

The same thing should always look and behave the same way. Before adding anything, check whether an existing component, variant or token already covers the need. Most requests end there.

## Proposing a change

Open an issue titled "Proposal: <name>" with:

1. **The use case:** where it is needed, with a screenshot or link. Two or more product areas needing it is a strong signal; one is usually a local component.
2. **Why existing parts don't fit.**
3. **All states:** default, hover, focus, pressed, disabled, loading, error, empty, and dark mode.
4. **Content:** labels and messages, following the microcopy library in the brand book.

A design system owner replies within a week: accept, adjust, or keep it local to the product.

## Building a component

- Build on **React Aria Components** so keyboard, focus and screen-reader behavior come built in.
- Use **semantic tokens only** (`bg-primary`, `text-secondary`, `border-brand`, `bg-error-50`). The lint rule blocks the rest.
- Use `focusRing` for focus; never remove an outline without a replacement.
- Status always pairs color with an icon **and** a word (success and error are hard to tell apart for color-blind users).
- Motion uses `duration-*` and `ease-*` classes and nothing longer than `duration-slow`.
- Export it from `src/components/ui/index.ts`, write JSDoc for each prop, and add `docs/previews/<Name>.html` showing its variants.
- If it has behavior beyond what React Aria gives it (its own keyboard handling, editing, drag, scrolling), add a test for that behavior to `tests/visual/interactions.spec.ts`.
- Add a card for it to the Compass design system page so designers can see it.
- Add it to the docs: `docs/content/<Name>.md` (one summary sentence, then bullets on how to use it) and an entry in `src/features/component-docs/registry.tsx`. Check its page at http://localhost:5173/components with `npm run dev`.

## Checks every change must pass

Two git hooks run some of these for you, installed by Husky on `npm install`. They are a convenience, not a gate: `--no-verify` skips them, and nothing runs on the server, so the list below is still yours to clear.

| Hook | Runs | Takes |
|---|---|---|
| `pre-commit` | `npm run lint`, `npm run test:lint-rule` | about 3s |
| `commit-msg` | the subject format below | instant |
| `pre-push` | `npm run typecheck` | about 10s |

A commit subject reads:

```text
ver:<x.y.z> ticket:<id> msg:<what changed>
```

for example `ver:0.1.0 ticket:SERA-412 msg:Add a WIP limit warning to Board`. `ver` is a semantic version, `ticket` is an issue key with no spaces — write `none` when the work has no ticket — and `msg` runs to the end of the line. Put the detail in the body, after a blank line, where nothing is checked. Merges, reverts and the fixup commits `git rebase --autosquash` writes are left alone, since git writes those subjects itself.

- `npm run typecheck`, `npm run lint`, `npm run test:lint-rule`, `npm run build`
- `npm run test:visual` (screenshots and behavior tests): if the change is meant to look different, update the baselines (see docs/design-system.md) and say so in the pull request.
- Contrast: new text pairs meet 4.5:1, icons and borders that carry meaning meet 3:1, in both themes.
- Keyboard: everything works with Tab, Enter, Space, arrows and Escape.

## Changing tokens

Every component reads the tokens, so token changes need a design system owner's review.

1. Edit `src/styles/tokens.json` (or the generator that produces it), then regenerate `src/styles/compass-variables.css` and `src/styles/compass-theme.css`.
2. Never rename or delete a token in a minor release; add the new one, mark the old one deprecated in its `usage`, and remove it in the next major.
3. Re-run the contrast check and the visual tests in both themes.

## Versioning

- **Patch (1.1.x):** fixes that don't change how anything looks or is used.
- **Minor (1.x.0):** new components, variants, props or tokens; visual tweaks that are clearly fixes.
- **Major (x.0.0):** renamed or removed tokens, props or components; visual changes to existing components that teams would notice.

Every release gets an entry in `CHANGELOG.md` under Added, Changed, Deprecated, Removed or Fixed.
