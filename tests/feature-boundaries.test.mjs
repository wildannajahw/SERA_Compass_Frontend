import { test } from "node:test";
import { RuleTester } from "eslint";
import tsParser from "@typescript-eslint/parser";
import rule from "../eslint-rules/feature-boundaries.js";

const tester = new RuleTester({
  languageOptions: { parser: tsParser, parserOptions: { ecmaFeatures: { jsx: true } } },
});

const file = (filename, code, options) => ({ filename, code, ...(options ? { options } : {}) });

test("compass/feature-boundaries", () => {
  tester.run("feature-boundaries", rule, {
    valid: [
      // The library may use anything that is not this app.
      file("src/components/ui/base/buttons/button.tsx", `import { Button as Aria } from "react-aria-components";`),
      file("src/components/ui/compass/board.tsx", `import { cx } from "@/utils/cx";`),
      // The library's own deep imports are its own business.
      file("src/components/ui/index.ts", `export { Button } from "./base/buttons/button";`),
      file("src/components/ui/compass/board.tsx", `import { Plus } from "@/components/ui/icons";`),

      // presentation/ is the layer that renders.
      file("src/features/issues/presentation/board-screen.tsx", `import { Button } from "@/components/ui";`),
      file("src/features/issues/presentation/board-screen.tsx", `import { Plus } from "@/components/ui/icons";`),
      file("src/features/issues/presentation/use-issues.ts", `import { issueQueries } from "../application/queries";`),
      file("src/features/issues/presentation/use-issues.ts", `import { useMediaQuery } from "@/hooks/use-media-query";`),

      // application/ may hold query options, so TanStack is fine there.
      file("src/features/issues/application/queries.ts", `import { queryOptions } from "@tanstack/react-query";`),
      file("src/features/issues/application/queries.ts", `import { Issue } from "../domain/issue";`),

      // infrastructure/ is where transport lives.
      file("src/features/issues/infrastructure/issue-http-gateway.ts", `import { request } from "@/lib/http";`),
      file("src/features/issues/infrastructure/issue-http-gateway.ts", `export const list = () => fetch("/issues");`),
      file("src/lib/http.ts", `export const get = (url: string) => fetch(url);`),

      // domain/ is plain TypeScript. Zod and utils are plain too.
      file("src/features/issues/domain/issue.ts", `import { z } from "zod";`),
      file("src/features/issues/domain/issue-status.ts", `import { cx } from "@/utils/cx";`),

      // A feature is reached through its public API.
      file("src/routes/_docs.tsx", `import { DocsShell } from "@/features/component-docs";`),
      // A feature that is one file is still a feature.
      file("src/features/not-found.tsx", `import { Search } from "@/components/ui/icons";`),
      // A feature with only presentation/ is valid; the rule never asks for more.
      file("src/features/component-docs/presentation/index.tsx", `import { Button } from "@/components/ui";`),
      // A declared edge between features.
      file("src/features/board/presentation/board.tsx", `import { issueKeys } from "@/features/issues";`, [
        { features: { board: ["issues"] } },
      ]),
      // A path inside a string is not an import.
      file(
        "src/features/component-docs/playground.tsx",
        'const sample = `import { Board } from "@/components/ui/compass/board";`;',
      ),
    ],
    invalid: [
      // 1. The library stays app-agnostic.
      file("src/components/ui/compass/issue-card.tsx", `import { useCurrentUser } from "@/features/session";`),
      file("src/components/ui/compass/board.tsx", `import { useQuery } from "@tanstack/react-query";`),
      file("src/components/ui/compass/app-layout.tsx", `import { Link } from "@tanstack/react-router";`),

      // 2. A feature is reached through its public API.
      file("src/routes/_docs.tsx", `import { DocsShell } from "@/features/component-docs/shell";`),
      file("src/features/board/presentation/board.tsx", `import { k } from "@/features/issues/application/keys";`),
      file("src/features/board/presentation/board.tsx", `import { issueKeys } from "@/features/issues";`),
      file("src/routes/index.tsx", `const m = await import("@/features/component-docs/paths");`),

      // 3. The library's own public API.
      file("src/routes/_docs.tsx", `import { Board } from "@/components/ui/compass/board";`),
      file("src/features/issues/presentation/screen.tsx", `export { Card } from "@/components/ui/compass/card";`),

      // 4. Transport lives in infrastructure/.
      file("src/features/issues/presentation/use-issues.ts", `import { request } from "@/lib/http";`),
      file("src/features/issues/presentation/use-issues.ts", `const load = () => fetch("/issues");`),
      file("src/features/issues/application/queries.ts", `import { request } from "@/lib/http";`),

      // 5. Inside a feature, dependencies point inward.
      file("src/features/issues/domain/issue.ts", `import { useState } from "react";`),
      file("src/features/issues/domain/issue.ts", `import { queryOptions } from "@tanstack/react-query";`),
      file("src/features/issues/domain/issue.ts", `import { useMediaQuery } from "@/hooks/use-media-query";`),
      file("src/features/issues/domain/issue.ts", `import { x } from "../presentation/screen";`),
      file("src/features/issues/application/queries.ts", `import { Button } from "@/components/ui";`),
      file("src/features/issues/application/queries.ts", `import { gw } from "../infrastructure/issue-http-gateway";`),
      file("src/features/issues/infrastructure/gw.ts", `import { Screen } from "../presentation/screen";`),
    ].map((c) => ({ ...c, errors: 1 })),
  });
});
