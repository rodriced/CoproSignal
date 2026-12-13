---
paths:
  - "**/src/server/db/**"
  - "**/drizzle/**"
---
# db — client, roles, tenant scope, migrations

- Business data is only read or written inside `withAgency(db, agencyId, tx => …)`; a function that receives a `tx` never opens another transaction.
- A business table: `agency_id uuid not null`, `.enableRLS()`, `agencyIsolationPolicy("<table>")`, re-exported in `schema.ts`, plus a custom migration with `ALTER TABLE <table> FORCE ROW LEVEL SECURITY`.
- Runtime code connects as `coprosignal_app` (`DATABASE_URL`) or `coprosignal_worker` (`WORKER_DATABASE_URL`), only through `appDatabase()` / `workerDatabase()` in `src/server/runtime.ts`, chosen by the entry point and passed to the service as `ctx.db` (ADR 019); only `scripts/` uses `DATABASE_OWNER_URL`.
- Never edit a file under `drizzle/` that is committed on `dev`, including `drizzle/meta/`; a fix is a new migration.
- No password, key or secret in a migration; role passwords are set by `pnpm db:migrate`.

Anchor: src/server/db/tenant.ts
