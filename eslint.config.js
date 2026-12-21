import tsParser from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import reactHooks from "eslint-plugin-react-hooks";
import compass from "./eslint-rules/index.js";

export default [
  { ignores: ["dist/**", "src/routeTree.gen.ts", "src/features/component-docs/.generated/**", "tests/**/.build/**", "node_modules/**"] },
  {
    files: ["**/*.{js,jsx,ts,tsx,mjs}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    linterOptions: { reportUnusedDisableDirectives: "off" },
    plugins: { compass, "@typescript-eslint": tsPlugin, "react-hooks": reactHooks },
    rules: {
      // Only semantic color tokens in class names.
      "compass/no-raw-colors": "error",
      // The library stays app-agnostic; a feature is reached through its public API.
      // `features` declares the edges between features: { board: ["issues"] }.
      "compass/feature-boundaries": ["error", { features: {} }],
      "react-hooks/rules-of-hooks": "error",
    },
  },
];
