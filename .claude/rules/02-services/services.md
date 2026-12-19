---
paths:
  - "**/*.service.ts"
  - "**/*.rules.ts"
---
# services — business rules, authorization, transactions (ADR 019, ADR 020)

- A service takes `(ctx: { db, actor }, input)` (+ `now: Date` when a rule depends on time): Zod validation, CASL check, then `withAgency(ctx.db, ctx.actor.agencyId, tx => …)`.
- A service that reads or writes goes through `<feature>.repository.ts` and writes no Drizzle query itself (ADR 020): it passes its `tx` to the repository, which never opens a transaction. Its tests mock the repository (`.claude/rules/04-tests/services.md`).
- "Who sees it" lives only in CASL; never copy a visibility filter into a repository or a component.
- Stateful logic (incident statuses, transitions, delays) lives in `<feature>.rules.ts`: pure functions with no database, called by the service and unit-tested.
- A service never calls `fetch` toward an external service: it receives an integration (`02-services/integrations.md`) as a parameter.
- `import "server-only"` at the top of `runtime.ts`, `env.ts`, services and repositories. Unverified: whether Next 16.5 resolves it without the `server-only` package — check first; if a package is needed, it is an added dependency (ADR).

Anchor: — (no feature yet; the first story sets one)
