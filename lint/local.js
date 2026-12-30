import { noOverloads, noPickIntersections } from "./rules/type-declarations.js";
import allowedDirectives from "./rules/allowed-directives.js";
import brandedIds from "./rules/branded-ids.js";
import maxFileTokens from "./rules/max-file-tokens.js";
import { safetyRules } from "./safety-rules.js";
import { sortImports } from "./rules/sort-imports.js";

const plugin = {
  meta: { name: "local" },
  rules: {
    "allowed-directives": allowedDirectives,
    "branded-ids": brandedIds,
    "max-file-tokens": maxFileTokens,
    "no-overloads": noOverloads,
    "no-pick-intersections": noPickIntersections,
    ...safetyRules,
    "sort-imports": sortImports,
  },
};

export default plugin;
