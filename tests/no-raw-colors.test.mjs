import { test } from "node:test";
import { RuleTester } from "eslint";
import tsParser from "@typescript-eslint/parser";
import rule from "../eslint-rules/no-raw-colors.js";

const tester = new RuleTester({
  languageOptions: { parser: tsParser, parserOptions: { ecmaFeatures: { jsx: true } } },
});

test("compass/no-raw-colors", () => {
  tester.run("no-raw-colors", rule, {
    valid: [
      `<div className="bg-primary text-secondary border-secondary" />`,
      `<span className="bg-error-50 text-error-700 ring-error-200" />`,
      `<span className="bg-neutral-50 text-neutral-700" />`,
      `<button className="bg-brand-solid text-white hover:bg-brand-solid_hover" />`,
      `cx("text-fg-quaternary", isActive && "bg-active")`,
      `const label = "Upgrade to the blue-600 plan";`,
      { code: `<i className="bg-[#1877F2]" />`, options: [{ allow: ["bg-[#1877F2]"] }] },
    ],
    invalid: [
      { code: `<div className="p-4 bg-blue-600" />`, errors: 1 },
      { code: `<div className="hover:text-gray-500 md:border-red-300/50" />`, errors: 2 },
      { code: "const s = `px-2 ${a} ring-slate-200`;", errors: 1 },
      { code: `<div className="bg-[#0075E2]" />`, errors: 1 },
      { code: `<div className="text-[rgb(0,0,0)]" />`, errors: 1 },
      { code: `<div className="bg-palette-brand-600" />`, errors: 1 },
      { code: `const styles = { root: "bg-white text-zinc-900" };`, errors: 1 },
    ],
  });
});
