---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "**/e2e/**"
---
# tests — Vitest and Playwright

- A unit or integration test sits next to the file it tests: `<file>.test.ts`. Service tests run against the real local Postgres, through the runtime role `coprosignal_app` (they cover the rule, the CASL filter and RLS together); only adapter tests (actions, route handlers, MCP tools, job handlers) mock the service.
- An acceptance test names its criterion: `it("AC1 — …")` (Vitest) or `test("AC1 — …")` (Playwright), one per criterion.
- Time-dependent rules are tested with an injected `now`, never by waiting.
- End-to-end specs live in `e2e/<story-id>.spec.ts`, use accounts from the seed, and run against a release build (`pnpm test:e2e`); `e2e/smoke.spec.ts` is the ship smoke test.
- Focused run: `pnpm vitest run <files>`.

Anchor: src/server/storage/signed-link.test.ts, e2e/smoke.spec.ts
