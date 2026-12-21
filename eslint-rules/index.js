import featureBoundaries from "./feature-boundaries.js";
import noRawColors from "./no-raw-colors.js";

/** The Compass ESLint plugin. In eslint.config.js:
 *
 *   import compass from "./eslint-rules/index.js";
 *   export default [{ plugins: { compass }, rules: { "compass/no-raw-colors": "error" } }];
 */
const plugin = {
  meta: { name: "eslint-plugin-compass", version: "1.4.0" },
  rules: { "no-raw-colors": noRawColors, "feature-boundaries": featureBoundaries },
};

export default plugin;
