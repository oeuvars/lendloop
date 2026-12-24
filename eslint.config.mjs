import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Written by the Convex CLI.
    "convex/_generated/**",
  ]),
  // Every registered Convex function goes through the wrappers, so none can skip access control.
  {
    ignores: ["convex/lib/functions.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "convex/server",
              importNames: ["queryGeneric", "mutationGeneric", "actionGeneric"],
              message: "Use the wrappers in convex/lib/functions.ts.",
            },
          ],
          patterns: [
            {
              regex: "_generated/server(\\.js)?$",
              importNames: ["query", "mutation", "action"],
              message: "Use the wrappers in convex/lib/functions.ts.",
            },
          ],
        },
      ],
    },
  },
]);

export default eslintConfig;
