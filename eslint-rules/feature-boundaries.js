/**
 * compass/feature-boundaries
 *
 * Keeps the two boundaries the project depends on:
 *
 *   1. The component library stays app-agnostic. Nothing in src/components/ui may reach
 *      for a feature, a route, or the data layer, because the components are meant to work
 *      in any app, not only in this one.
 *   2. A feature is reached through its public API. Routes and other features import
 *      @/features/<name>, never a file inside it.
 *
 * Inside a feature, dependencies point inward:
 *
 *   presentation -> application -> domain
 *                        ^
 *                 infrastructure
 *
 *   domain/          plain TypeScript: models and rules. No React, no TanStack, no library.
 *   application/     ports, query keys and queryOptions. No components, no adapters.
 *   infrastructure/  adapters for those ports. The only place @/lib/http and fetch may appear.
 *   presentation/    screens, hooks, forms. The only layer that may import @/components/ui.
 *
 * A feature only has the layers it has earned; this rule checks the ones that exist and
 * never asks for more. A feature with a single presentation/ folder is valid, and so is
 * a feature that is one file.
 *
 * Feature-to-feature edges are declared in the `features` option, so the graph is visible
 * in one place: { features: { board: ["issues"] } } lets board import @/features/issues.
 *
 * See docs/architecture.md.
 */

const LAYERS = ["domain", "application", "infrastructure", "presentation"];

/** Packages that must never reach domain/: UI, data fetching, framework. */
const DOMAIN_FORBIDDEN_PACKAGES = [
  /^react$/,
  /^react-dom(\/|$)/,
  /^@tanstack\//,
  /^react-aria(-components)?$/,
  /^@react-aria\//,
  /^@react-stately\//,
  /^react-stately$/,
  /^react-hook-form$/,
  /^motion(\/|$)/,
  /^@tiptap\//,
  /^recharts$/,
];

/** Packages the library may not import: the app's data layer and its router. */
const LIBRARY_FORBIDDEN_PACKAGES = [/^@tanstack\/react-query$/, /^@tanstack\/react-router$/];

/** Layers each layer may not import. Omitted layers have no restriction. */
const FORBIDDEN_LAYERS = {
  domain: ["application", "infrastructure", "presentation"],
  application: ["infrastructure", "presentation"],
  infrastructure: ["presentation"],
};

const stripExt = (s) => (s ? s.replace(/\.[jt]sx?$/, "") : s);

/** Where a file sits. `parts` is its path below src/. */
function zoneOf(filename) {
  const path = String(filename ?? "").replace(/\\/g, "/");
  const i = path.lastIndexOf("src/");
  if (i === -1) return { kind: "outside", parts: [] };
  const parts = path.slice(i + 4).split("/").filter(Boolean);
  if (parts[0] === "components" && parts[1] === "ui") return { kind: "library", parts };
  if (parts[0] === "lib") return { kind: "lib", parts };
  if (parts[0] === "routes") return { kind: "routes", parts };
  if (parts[0] === "features") {
    const layer = LAYERS.includes(parts[2]) ? parts[2] : null;
    return { kind: "feature", feature: stripExt(parts[1]), layer, parts };
  }
  return { kind: "other", parts };
}

/** Turn a relative import into the "@/…" form, so one parser handles every source. */
function absolutize(zone, source) {
  if (!source.startsWith(".")) return source;
  const dir = zone.parts.slice(0, -1);
  for (const segment of source.split("/")) {
    if (segment === "." || segment === "") continue;
    if (segment === "..") dir.pop();
    else dir.push(segment);
  }
  return `@/${dir.join("/")}`;
}

/** What an import points at. */
function targetOf(source) {
  if (!source.startsWith("@/")) return { kind: "package", source };
  const parts = source.slice(2).split("/").filter(Boolean);
  if (parts[0] === "components" && parts[1] === "ui") {
    return { kind: "library", deep: parts.length > 2, sub: parts.slice(2).join("/"), source };
  }
  if (parts[0] === "features") {
    return {
      kind: "feature",
      feature: stripExt(parts[1]),
      layer: LAYERS.includes(parts[2]) ? parts[2] : null,
      deep: parts.length > 2,
      source,
    };
  }
  if (parts[0] === "lib") return { kind: "lib", module: stripExt(parts[1]), source };
  if (parts[0] === "routes") return { kind: "routes", source };
  return { kind: "internal", source };
}

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
  meta: {
    type: "problem",
    docs: { description: "Keep the component library app-agnostic and features behind their public API." },
    schema: [
      {
        type: "object",
        properties: {
          features: {
            type: "object",
            additionalProperties: { type: "array", items: { type: "string" } },
          },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      libraryImportsApp:
        "The component library may not import '{{source}}'. Compass's components work in any app, so they cannot depend on this one — take what you need as a prop instead.",
      domainPackage:
        "domain/ may not import '{{source}}'. It is plain TypeScript: models and rules, readable and testable on their own.",
      domainInternal:
        "domain/ may not import '{{source}}'. Dependencies point inward, so the innermost layer imports nothing from the layers around it.",
      layerOutward:
        "{{layer}}/ may not import {{targetLayer}}/. Dependencies point inward: {{layer}}/ sits further in.",
      libraryOutsidePresentation:
        "{{layer}}/ may not import '{{source}}'. presentation/ is the only layer that renders, so it is the only one that imports the component library.",
      httpOutsideInfrastructure:
        "'{{source}}' belongs to a feature's infrastructure/. Keep transport out of {{where}} and have an adapter return domain types instead.",
      fetchOutsideInfrastructure:
        "fetch() belongs to a feature's infrastructure/. Call it from an adapter there, through @/lib/http.",
      deepFeatureImport:
        "Import '@/features/{{feature}}', not a file inside it. A feature's index.ts is its public API; add what you need to it.",
      undeclaredFeatureDependency:
        "Feature '{{from}}' does not declare a dependency on '{{feature}}'. Add it to the features option in eslint.config.js so the graph stays visible in one place.",
      deepLibraryImport:
        "Import '@/components/ui', not '{{source}}'. index.ts is the library's public API; @/components/ui/icons is the one exception.",
    },
  },
  create(context) {
    const declared = context.options[0]?.features ?? {};
    const zone = zoneOf(context.filename ?? context.getFilename?.());
    const inInfrastructure = zone.kind === "feature" && zone.layer === "infrastructure";
    const mayUseHttp = zone.kind === "lib" || inInfrastructure;

    function checkSource(node, raw) {
      if (typeof raw !== "string" || !raw) return;
      const source = absolutize(zone, raw);
      const target = targetOf(source);

      // 1. The library stays app-agnostic.
      if (zone.kind === "library") {
        if (target.kind === "feature" || target.kind === "routes") {
          context.report({ node, messageId: "libraryImportsApp", data: { source } });
          return;
        }
        if (target.kind === "package" && LIBRARY_FORBIDDEN_PACKAGES.some((re) => re.test(source))) {
          context.report({ node, messageId: "libraryImportsApp", data: { source } });
          return;
        }
      }

      // 2. A feature is reached through its public API.
      if (target.kind === "feature" && target.deep && target.feature !== zone.feature) {
        context.report({ node, messageId: "deepFeatureImport", data: { feature: target.feature } });
        return;
      }
      if (
        target.kind === "feature" &&
        !target.deep &&
        zone.kind === "feature" &&
        target.feature !== zone.feature &&
        !(declared[zone.feature] ?? []).includes(target.feature)
      ) {
        context.report({
          node,
          messageId: "undeclaredFeatureDependency",
          data: { from: zone.feature, feature: target.feature },
        });
        return;
      }

      // 3. The library's own public API.
      if (target.kind === "library" && target.deep && zone.kind !== "library" && target.sub !== "icons") {
        context.report({ node, messageId: "deepLibraryImport", data: { source } });
        return;
      }

      // 4. Transport lives in infrastructure/.
      if (target.kind === "lib" && target.module === "http" && !mayUseHttp) {
        const where = zone.kind === "feature" ? `${zone.layer ?? "the feature root"}/` : "this file";
        context.report({ node, messageId: "httpOutsideInfrastructure", data: { source, where } });
        return;
      }

      // 5. Inside a feature, dependencies point inward.
      if (zone.kind === "feature" && zone.layer) {
        if (target.kind === "library" && zone.layer !== "presentation") {
          context.report({
            node,
            messageId: "libraryOutsidePresentation",
            data: { layer: zone.layer, source },
          });
          return;
        }
        if (zone.layer === "domain") {
          if (target.kind === "package" && DOMAIN_FORBIDDEN_PACKAGES.some((re) => re.test(source))) {
            context.report({ node, messageId: "domainPackage", data: { source } });
            return;
          }
          if (target.kind === "internal" && /^@\/(hooks|routes)(\/|$)/.test(source)) {
            context.report({ node, messageId: "domainInternal", data: { source } });
            return;
          }
        }
        const forbidden = FORBIDDEN_LAYERS[zone.layer] ?? [];
        if (
          target.kind === "feature" &&
          target.feature === zone.feature &&
          target.layer &&
          forbidden.includes(target.layer)
        ) {
          context.report({
            node,
            messageId: "layerOutward",
            data: { layer: zone.layer, targetLayer: target.layer },
          });
        }
      }
    }

    return {
      ImportDeclaration: (node) => checkSource(node.source, node.source.value),
      ExportNamedDeclaration: (node) => node.source && checkSource(node.source, node.source.value),
      ExportAllDeclaration: (node) => node.source && checkSource(node.source, node.source.value),
      ImportExpression: (node) =>
        node.source?.type === "Literal" && checkSource(node.source, node.source.value),
      CallExpression(node) {
        if (mayUseHttp) return;
        const callee = node.callee;
        const isFetch =
          (callee.type === "Identifier" && callee.name === "fetch") ||
          (callee.type === "MemberExpression" &&
            callee.object.type === "Identifier" &&
            ["window", "globalThis", "self"].includes(callee.object.name) &&
            callee.property.type === "Identifier" &&
            callee.property.name === "fetch");
        if (isFetch) context.report({ node, messageId: "fetchOutsideInfrastructure" });
      },
    };
  },
};

export default rule;
