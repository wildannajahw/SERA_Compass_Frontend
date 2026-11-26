/**
 * compass/no-raw-colors
 *
 * Keeps product code on Compass's semantic color tokens. Reports class names that use:
 *   - Tailwind's default palette   bg-blue-600, text-slate-500, hover:border-red-300
 *   - arbitrary color values       bg-[#0075E2], text-[rgb(0,0,0)], border-[hsl(…)]
 *   - raw Compass palette steps    bg-palette-brand-600
 *
 * Compass's own role tints (neutral-*, brand-*, accent-*, error-*, warning-*, success-*)
 * and semantic tokens (bg-primary, text-tertiary, border-secondary …) are allowed.
 *
 * It checks every string and template literal, so class maps outside JSX
 * (cx(), sortCx(), variant objects) are covered too.
 */

const PROPS = [
  "bg", "text", "border", "border-[trblxyse]", "ring", "ring-offset", "outline", "fill", "stroke",
  "from", "via", "to", "divide", "placeholder", "decoration", "accent", "caret", "shadow", "inset-shadow",
].join("|");

// "neutral" is left out on purpose: Compass defines its own neutral-* role tints.
const TAILWIND_HUES = [
  "slate", "gray", "zinc", "stone", "red", "orange", "amber", "yellow", "lime", "green", "emerald",
  "teal", "cyan", "sky", "blue", "indigo", "violet", "purple", "fuchsia", "pink", "rose",
].join("|");

const VARIANTS = String.raw`(?:[\w-]+(?:\[[^\]\s]*\])?:)*!?`;
const OPACITY = String.raw`(?:\/[\w.\[\]%]+)?`;

const PATTERNS = [
  {
    re: new RegExp(String.raw`(?:^|\s)(${VARIANTS}(?:${PROPS})-(?:${TAILWIND_HUES})-(?:50|[1-9]00|950)${OPACITY})(?=\s|$)`, "g"),
    message: "'{{cls}}' uses Tailwind's default palette. Use a Compass semantic token (bg-primary, text-secondary, bg-error-50 …).",
  },
  {
    re: new RegExp(String.raw`(?:^|\s)(${VARIANTS}(?:${PROPS})-\[(?:color:)?(?:#|rgba?\(|hsla?\(|oklch\(|oklab\()[^\]]*\]${OPACITY})(?=\s|$)`, "g"),
    message: "'{{cls}}' hard-codes a color. Use a Compass semantic token instead.",
  },
  {
    re: new RegExp(String.raw`(?:^|\s)(${VARIANTS}(?:${PROPS})-palette-[a-z]+-\d+${OPACITY})(?=\s|$)`, "g"),
    message: "'{{cls}}' uses a raw palette step. Palette steps sit behind the semantic tokens; use the token for the role instead.",
  },
];

/** @param {string} text */
export function findRawColors(text) {
  const found = [];
  for (const { re, message } of PATTERNS) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(text))) found.push({ cls: m[1], message });
  }
  return found;
}

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
  meta: {
    type: "problem",
    docs: { description: "Disallow Tailwind default palette classes, hard-coded colors and raw palette steps." },
    schema: [
      {
        type: "object",
        properties: { allow: { type: "array", items: { type: "string" } } },
        additionalProperties: false,
      },
    ],
    messages: { raw: "{{message}}" },
  },
  create(context) {
    const allow = new Set(context.options[0]?.allow ?? []);
    const check = (node, text) => {
      if (typeof text !== "string" || !text) return;
      for (const { cls, message } of findRawColors(text)) {
        if (allow.has(cls)) continue;
        context.report({ node, messageId: "raw", data: { message: message.replace("{{cls}}", cls) } });
      }
    };
    return {
      Literal: (node) => check(node, node.value),
      TemplateElement: (node) => check(node, node.value.cooked),
      JSXText: () => {},
    };
  },
};

export default rule;
