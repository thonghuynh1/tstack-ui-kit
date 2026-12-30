const MODULES = "app/modules";
const INTERNALS = `^${MODULES}/[^/]+/[^/]+/`;
const TESTS = `^${MODULES}/[^/]+/tests/`;
const TESTING = `^${MODULES}/testing/`;
const TESTING_ENTRY = `^${MODULES}/[^/]+/testing[.]ts$`;
const WEB = "(^|/)src/";
const WEB_ENTRY = `^${MODULES}/[^/]+/web[.]ts$`;

const config = {
  forbidden: [
    {
      from: { pathNot: `^${MODULES}/` },
      name: "entry-points-only-from-app",
      severity: "error",
      to: { path: INTERNALS },
    },
    {
      from: { path: `^${MODULES}/([^/]+)/`, pathNot: TESTS },
      name: "entry-points-only-across-modules",
      severity: "error",
      to: { path: INTERNALS, pathNot: `^${MODULES}/$1/` },
    },
    {
      from: { path: `^${MODULES}/([^/]+)/tests/` },
      name: "tests-through-entry-points",
      severity: "error",
      to: { path: INTERNALS, pathNot: `^${MODULES}/$1/tests/` },
    },
    {
      from: { pathNot: TESTS },
      name: "tests-folder-is-private",
      severity: "error",
      to: { path: TESTS },
    },
    {
      from: { pathNot: [TESTS, TESTING] },
      name: "testing-only-from-tests",
      severity: "error",
      to: { path: TESTING },
    },
    {
      from: { path: TESTING },
      name: "testing-is-pure",
      severity: "error",
      to: { path: `^${MODULES}/`, pathNot: TESTING },
    },
    {
      from: { pathNot: [TESTS, TESTING_ENTRY] },
      name: "testing-entry-only-from-tests",
      severity: "error",
      to: { path: TESTING_ENTRY },
    },
    {
      from: { path: String.raw`\.test\.ts$`, pathNot: [TESTS, "^scripts/tests/", "^test/"] },
      name: "tests-only-in-tests-folders",
      severity: "error",
      to: {},
    },
    {
      from: { pathNot: [WEB, "^test/", String.raw`^tsdown\.config\.ts$`, String.raw`^vite\.config\.ts$`] },
      name: "web-is-private",
      severity: "error",
      to: { path: "^src/" },
    },
    {
      from: { path: WEB },
      name: "web-never-imports-node",
      severity: "error",
      to: { dependencyTypes: ["core"] },
    },
    {
      from: { path: WEB },
      name: "web-reaches-app-through-web-entries",
      severity: "error",
      to: { path: "^app/", pathNot: WEB_ENTRY },
    },
    {
      from: { path: `^${MODULES}/`, pathNot: [TESTS, TESTING] },
      name: "modules-import-no-npm",
      severity: "error",
      to: { dependencyTypes: ["npm"] },
    },
    {
      from: {},
      name: "no-undeclared-dependencies",
      severity: "error",
      to: { dependencyTypes: ["npm-no-pkg", "npm-unknown", "unknown", "undetermined"] },
    },
    {
      from: {},
      name: "no-circular",
      severity: "error",
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    enhancedResolveOptions: {
      conditionNames: ["import", "types", "node", "default"],
      exportsFields: ["exports"],
    },
    parser: "swc",
    tsConfig: { fileName: "tsconfig.json" },
    webpackConfig: { fileName: ".dependency-cruiser.aliases.mjs" },
  },
};

export default config;
