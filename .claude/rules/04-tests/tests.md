---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "**/e2e/**"
---
# tests — common rules, Vitest and Playwright

- One test per acceptance criterion, named after it: `it("AC1 — …")` (Vitest) or `test("AC1 — …")` (Playwright).
- Tests first: written before the code, proven red on their assertion, reviewed (`Test validation: agent`), then frozen in `test(<id>): acceptance tests`. A frozen test is never edited, skipped, loosened or deleted during the code phase; a test believed wrong stops the work.
- Budget: `Test budget: 25` per story (`AGENTS.local.md`); a plan never raises it, a story that needs more stops. Each case of an `it.each` counts as one test.
- One rule, one layer — `strategie.md` (same folder) says which. Layer rules: `policy.md` (access policy), `rules.md` (pure functions), `services.md` (services, repository mocked), `data.md` (repositories, real Postgres), `adapters.md` (actions, routes, MCP tools, job handlers), `integrations.md` (external providers), `e2e.md` (end-to-end).
- Time-dependent rules take an injected `now`; never wait, never read the clock in a test.
- A unit or integration test sits next to the file it tests: `<file>.test.ts`.
- Commands: focused run `pnpm vitest run {files}` (e.g. `pnpm vitest run src/features/incidents/incident-lifecycle.rules.test.ts src/features/incidents/incidents.service.test.ts`), after each task; full suite `pnpm test`, once at the end of the story; end-to-end `pnpm test:e2e`, at ship only (one spec: `pnpm test:e2e e2e/<id>.spec.ts` — a Playwright file filter, not a manifest command).

Anchor: src/server/storage/signed-link.test.ts, e2e/smoke.spec.ts
