import path from "node:path";
import { defineConfig } from "vitest/config";

/** Tests on the real database: repositories, the access policy and auth (.claude/rules/04-tests/). */
const INTEGRATION = [
  "src/**/*.repository.test.ts",
  "src/server/db/**/*.test.ts",
  "src/server/auth/**/*.test.ts",
];

export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  test: {
    environment: "node",
    projects: [
      {
        extends: true,
        test: { name: "unit", include: ["src/**/*.test.ts"], exclude: INTEGRATION },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: INTEGRATION,
          // Local `coprosignal_test` only (.env.test); files share one database, so one at a time.
          globalSetup: ["src/server/db/test-setup.ts"],
          fileParallelism: false,
        },
      },
    ],
  },
});
