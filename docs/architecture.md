# Compass architecture

How the app layer is arranged: what a feature is made of, which direction its parts may depend on each other, and which of those rules a machine checks. The components themselves are covered in `docs/design-system.md`; this page covers the code that uses them. `README.md` covers the repository.

Nothing here applies to `src/components/ui/`. The components are a library with its own rules, and the one rule that joins the two is in "The component library" below.

## Why this exists

The issue tracker that was removed in `92db45e` kept its whole data layer in two global files: `src/api/db.ts` held every type and a localStorage fake backend, and `src/api/queries.ts` held the session, users, projects and issues queries together. Nothing was wrong with any one of those lines. The problem was that there was no answer to "where does this go", so everything went to the same two files, and by the end a change to issues meant reading code about sessions.

These rules exist so the next version of that app has an answer before the first screen is written, rather than three features into it.

## The shape

A feature is a vertical slice. Inside the slice, dependencies point inward.

```text
routes -> features/<feature>/index.ts -> presentation -> application -> domain
                                                              ^
                                                       infrastructure
```

Reading that: a route imports a feature's public API and nothing deeper. Inside, `presentation` may use `application`, which may use `domain`. `infrastructure` implements what `application` asks for, so it points inward too; nothing points at `infrastructure`.

| Folder | What belongs there | What may not |
|---|---|---|
| `domain/` | Models and rules, as plain TypeScript. Readable and testable on its own. | React, TanStack, React Aria, `@/components/ui`, `@/lib/http`, `@/hooks`, and the three layers around it. |
| `application/` | The ports the feature needs, its query keys and its `queryOptions`. A use case only where there is real orchestration or policy. | `@/components/ui`, `presentation/`, and concrete adapters from `infrastructure/`. It may import a port it declares itself. |
| `infrastructure/` | Adapters that implement those ports: HTTP, localStorage, vendor SDKs. Mapping from the wire to domain types. | `@/components/ui`, `presentation/`. |
| `presentation/` | Screens, feature components, React Query hooks, forms, UI state. | `@/lib/http`, and `fetch`. |
| `index.ts` | The feature's public API: what routes and other features may import. | — |

A use case that only forwards a call to a gateway is deleted. Its presence costs a file, a name and a hop, and buys nothing; the hook can call the gateway's `queryOptions` directly.

## Start as small as the feature allows

All four names exist, but a feature only has the layers it has earned, and no feature has an empty one. Add `domain/` when there is a rule the server does not own. Add `application/` when more than one surface reads the same data. Most features start as `presentation/` and `index.ts`, and some never grow past it.

`src/features/component-docs/` is the worked example: `presentation/` and `index.ts`, and nothing else. It reads generated JSON, renders the component pages, and has no domain rules, no ports and no adapters. Giving it a `domain/` folder would mean a file holding a type alias. Its `.generated/` sits at the feature root rather than inside `presentation/`, because the data belongs to the feature rather than to one of its layers.

## The public API

Each feature has an `index.ts`, and that is the only file outside it that anyone may import:

```ts
// src/routes/_docs.components.index.tsx
import { Index } from "@/features/component-docs";
```

Not `@/features/component-docs/pages`. The point is not tidiness: it is that a feature can be rearranged inside without a single import elsewhere changing, and that the list of what a feature offers is one file long and readable in a diff.

Anything another feature or a route legitimately needs goes in `index.ts`, query key spaces included — see "Query keys" below.

## The component library

Compass is 167 files of components and 16 of app. The components are the part that other apps can use, and that only stays true while they know nothing about this one. Two rules hold the boundary, and they run in opposite directions:

- **Nothing in `src/components/ui/` imports the app.** No `@/features/…`, no `@/routes`, no `@tanstack/react-query`, no `@tanstack/react-router`. A component that needs data takes it as a prop. This is true of every one of the 167 files today.
- **Nothing outside the library deep-imports it.** `import { Button } from "@/components/ui"`, never `@/components/ui/base/buttons/button`. `@/components/ui/icons` is the one exception, because icons are deliberately a second entry point.

The first rule is the one that matters most and the easiest to break by accident. `IssueCard` reaching for the current user, or `Board` importing an issues feature's types, is one reasonable-looking commit that ends the library's usefulness everywhere else.

## Query keys

Query keys and `queryOptions` belong to `application/`. A hook in `presentation/` consumes them and owns only the React concerns: suspense, optimistic writes, `onError`. No component builds a key by hand.

This is not a stylistic preference. `src/main.tsx` puts the `QueryClient` in router context and sets `defaultPreloadStaleTime: 0`, so route loaders read the query cache directly. A loader and the screen it loads for must land on the same cache entry, which only holds if one module owns the key.

Key spaces are part of the public API. When a mutation in one feature has to invalidate another's data, the importing feature uses the exported key space through `index.ts`; it does not reach into `application/` and it does not rebuild the key.

## Domain types and the wire

Mapping lives in `infrastructure/`. Adapters return domain types, so no layer above them ever sees a DTO.

Where a domain type is structurally identical to what the wire sends, there is no mapper and no parallel type: the adapter returns the domain type directly. A second type that exists only to be copied field by field into the first is the failure mode this rule is written against.

DTOs stay unexported inside the adapter that parses them. A feature-wide `types.ts` is how they end up imported by a screen.

## Transport

`src/lib/http.ts` owns the base URL (`VITE_API_URL`), JSON encoding and a single `HttpError`. Each feature composes its own paths beneath that base. It is importable only from a feature's `infrastructure/`, and `fetch` is callable only there.

If the data source turns out to be a vendor SDK rather than an HTTP API, the SDK client takes the same position: constructed in `infrastructure/`, never imported above it, and `src/lib/http.ts` does not exist at all.

The browser is the only runtime here. There is no server to hold a secret, so nothing secret may exist in the app.

## One feature using another

A feature imports another feature's public API, never a file inside it. Which features may depend on which is declared in one place, as an option on the lint rule in `eslint.config.js`, so the dependency graph is readable without searching for imports:

```js
"compass/feature-boundaries": ["error", { features: { board: ["issues"] } }]
```

Adding an edge is a deliberate change to that list and should be reviewed as one. Cycles are caught by reading it.

## Shared code

| Path | Who may import it |
|---|---|
| `@/components/ui` | `presentation/` only. |
| `@/components/ui/icons` | `presentation/` only. |
| `@/lib/http` | A feature's `infrastructure/`, and `src/lib/` itself. |
| `@/hooks` | `presentation/` only — a hook is React by definition. |
| `@/utils` | Any layer. `cx` and friends are plain functions. |

## Conventions

- Feature folders are named for what they hold, in the plural where they hold a collection: `issues/`, `projects/`, `component-docs/`.
- Files are kebab-case, one concept per file, matching `src/components/ui/`: `issue-status.ts`, `issue-http-gateway.ts`, `issue-board-screen.tsx`.
- A port is named for what it does and lives in `application/`; its implementation carries the mechanism in its name and lives in `infrastructure/`. So `issue-gateway.ts` and `issue-http-gateway.ts`.
- `presentation/` stays flat until a feature passes roughly ten files. Subfolders added before then just add a level to every import.
- State that must survive a refresh or be shareable goes in the URL, through the route's `validateSearch` with Zod, as `CLAUDE.md` requires. Zod in `infrastructure/` is a different job: parsing what the wire sends.

A feature laid out in full:

```text
src/features/issues/
  index.ts
  domain/
    issue.ts
    issue-status.ts
  application/
    keys.ts
    queries.ts
    issue-gateway.ts
  infrastructure/
    issue-http-gateway.ts
  presentation/
    issue-board-screen.tsx
    use-issues.ts
```

Most features will not look like this, and that is the intent.

## What is checked, and what is not

`npm run lint` enforces the rules below through `compass/feature-boundaries`, alongside `compass/no-raw-colors`. For a real exception, add `// eslint-disable-next-line compass/feature-boundaries -- reason`; the reason is the point.

| Rule | Checked |
|---|---|
| The library imports no feature, route or TanStack data package | Yes |
| No deep imports into `@/components/ui` from outside it | Yes |
| No deep imports into another feature | Yes |
| A feature-to-feature edge is declared in the `features` option | Yes |
| `domain/` imports no React, TanStack, React Aria, library, http or hooks | Yes |
| A layer imports no layer further out | Yes |
| `@/components/ui` only in `presentation/` | Yes |
| `@/lib/http` and `fetch` only in `infrastructure/` and `src/lib/` | Yes |
| A use case that only forwards to a gateway is deleted | No — review |
| No parallel DTO type identical to a domain type | No — review |
| DTOs stay unexported inside their adapter | No — review |
| No empty layer; start as small as the feature allows | No — review |
| Naming, file layout, flat `presentation/` | No — review |

The rule reads `import`, `export … from` and dynamic `import()`. It checks the layers a feature has and never asks for more, so a presentation-only feature passes, and so does a feature that is a single file.

`npm run lint` covers `src/`. `scripts/`, `tests/` and `eslint-rules/` are outside it, so the transport rule means "anywhere in `src/` but `src/lib/`".

## Not settled yet

Recorded here so the gaps are visible rather than assumed:

- **What is on the other end.** `src/lib/http.ts` presumes an HTTP API. If the data source is a vendor SDK, see "Transport".
- **Testing `domain/`.** Its value is that it is testable without a browser, and the repository has no unit test runner — `tests/` holds Playwright specs and one `node --test` file for the lint rules. Wiring `node --test` for domain belongs with the first feature that has a `domain/`.
- **`src/features/not-found.tsx`** is a loose file, imported as `@/features/not-found`. It satisfies the public-API rule by accident. Moving it to `not-found/index.ts` would leave one rule with no exceptions.
