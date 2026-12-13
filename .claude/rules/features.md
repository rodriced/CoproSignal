---
paths:
  - "**/src/features/**"
---
# features — services, schemas, Server Actions (ADR 014, ADR 019)

- One folder per feature, kebab-case: `<feature>.service.ts`, `<feature>.schema.ts`, `<feature>.actions.ts`, `components/`; `<feature>.repository.ts` only for a query shared by several services or longer than a few lines.
- A service takes `(ctx: { db, actor }, input)` (+ `now: Date` when a rule depends on time): Zod validation, CASL check, then `withAgency(ctx.db, ctx.actor.agencyId, tx => …)`. A repository receives the `tx` and never opens a transaction.
- "Who sees it" lives only in CASL; never copy a visibility filter into a repository or a component.
- `*.actions.ts` and `components/` are adapters: they pass `{ db: appDatabase(), actor }` (`@/server/runtime`) and translate typed errors; never `@/server/db`, `drizzle-orm`, `pg`, pg-boss or a repository (enforced by ESLint).
- A business table: `agency_id uuid not null`, `.enableRLS()`, `agencyIsolationPolicy("<table>")`, re-exported in `src/server/db/schema.ts`, plus a custom `FORCE ROW LEVEL SECURITY` migration.
- A job is sent inside the business transaction (`boss.send(…, { db: fromDrizzle(tx, sql) })`).

Anchor: — (no feature yet; the first story sets one)
