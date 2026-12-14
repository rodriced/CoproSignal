import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const ADAPTER_MESSAGE = "Passe par un service.";
const HANDLER_MESSAGE = "Un handler appelle un service.";
const databaseModules = ["@/server/db", "@/server/db/*", "**/server/db", "**/server/db/*"];
const repositories = ["**/*.repository", "**/*.repository.ts"];
const storageInternals = {
  group: [
    "@aws-sdk/*",
    "@/server/storage/local-disk-storage",
    "@/server/storage/s3-storage",
    "**/server/storage/local-disk-storage",
    "**/server/storage/s3-storage",
  ],
  message: "Passe par FileStorage (createFileStorage).",
};
const restrictedPackages = (names, message) => names.map((name) => ({ name, message }));

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  // Storage backends are reached only through FileStorage (src/server/storage/index.ts).
  {
    files: ["src/**"],
    ignores: ["src/server/storage/**"],
    rules: { "no-restricted-imports": ["error", { patterns: [storageInternals] }] },
  },
  // Adapters (pages, route handlers, Server Actions, UI) only call services.
  // Later blocks replace the rule's options, so each one repeats storageInternals.
  {
    files: [
      "src/app/**",
      "src/components/**",
      "src/features/**/components/**",
      "src/features/**/*.actions.{ts,tsx}",
    ],
    // The demo tick endpoint is the jobs runtime entry point (.claude/rules/02-services/jobs.md).
    ignores: ["src/app/api/jobs/tick/route.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: restrictedPackages(["pg", "pg-boss", "drizzle-orm"], ADAPTER_MESSAGE),
          patterns: [
            { group: ["pg/**", "pg-boss/**", "drizzle-orm/**"], message: ADAPTER_MESSAGE },
            { group: databaseModules, message: ADAPTER_MESSAGE },
            {
              group: ["@/server/jobs", "@/server/jobs/*", "**/server/jobs", "**/server/jobs/*"],
              message: ADAPTER_MESSAGE,
            },
            { group: repositories, message: ADAPTER_MESSAGE },
            storageInternals,
          ],
        },
      ],
    },
  },
  // Job handlers call a feature service, never the database, raw SQL or a repository.
  {
    files: ["src/server/jobs/handlers.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: restrictedPackages(["pg", "drizzle-orm"], HANDLER_MESSAGE),
          patterns: [
            { group: ["pg/**", "drizzle-orm/**"], message: HANDLER_MESSAGE },
            { group: [...databaseModules, "../db", "../db/*"], message: HANDLER_MESSAGE },
            { group: repositories, message: HANDLER_MESSAGE },
            storageInternals,
          ],
        },
      ],
    },
  },
  // Server environment is read only through serverEnv() (src/server/env.ts).
  // A different rule from no-restricted-imports, so it does not replace the blocks above.
  {
    files: ["src/**"],
    ignores: ["src/server/env.ts"],
    rules: {
      "no-restricted-properties": [
        "error",
        { object: "process", property: "env", message: "Lis l'environnement via serverEnv()." },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Not product code:
    ".worktrees/**",
    ".claude/**",
    ".zero-to-prod/**",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
