import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

/**
 * Architecture boundaries. Each layer lists the source folders it must not import.
 * Dependencies point one way: pages -> components -> stores -> services -> domain.
 */
const FORBIDDEN_IMPORTS = {
  domain: ["app", "pages", "components", "stores", "services", "config", "rendering", "i18n"],
  config: ["app", "pages", "components", "stores", "services", "rendering", "i18n"],
  rendering: ["app", "pages", "components", "stores", "services", "config", "i18n"],
  services: ["app", "pages", "components", "stores"],
  stores: ["app", "pages", "components", "rendering"],
  components: ["app", "pages"],
  pages: ["app"],
};

const DEXIE_RULE = {
  name: "dexie",
  message: "Only services/storage/indexeddb may use Dexie. Go through a repository interface.",
};

const layerBoundaries = Object.entries(FORBIDDEN_IMPORTS).map(([layer, forbidden]) => ({
  files: [`src/${layer}/**/*.{ts,tsx}`],
  ignores: ["src/**/*.test.{ts,tsx}"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        paths: [DEXIE_RULE],
        patterns: [
          {
            group: forbidden.map((folder) => `@/${folder}/**`),
            message: `The ${layer} layer must not depend on this folder. See CLAUDE.md.`,
          },
          { group: ["../../*"], message: "Use the @/ alias for imports across folders." },
        ],
      },
    ],
  },
}));

export default tseslint.config(
  { ignores: ["dist", "node_modules", "playwright-report", "test-results"] },
  js.configs.recommended,
  tseslint.configs.strict,
  reactHooks.configs.flat.recommended,
  ...layerBoundaries,
  {
    files: ["src/services/storage/indexeddb/**/*.ts"],
    rules: { "no-restricted-imports": "off" },
  },
);
