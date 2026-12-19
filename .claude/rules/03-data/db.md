---
paths:
  - "**/src/server/db/**"
  - "**/drizzle/**"
  - "**/*.repository.ts"
---
# data — client, roles, tenant scope, repositories, migrations

- Business data is only read or written inside `withAgency(db, agencyId, tx => …)`; a function that receives a `tx` never opens another transaction.
- Runtime code connects as `coprosignal_app` (`DATABASE_URL`) or `coprosignal_worker` (`WORKER_DATABASE_URL`), only through `appDatabase()` / `workerDatabase()` in `src/server/runtime.ts`, chosen by the entry point and passed to the service as `ctx.db` (ADR 019); only `scripts/` uses `DATABASE_OWNER_URL`.
- Every query lives in a `<feature>.repository.ts` (ADR 020), as soon as a service reads or writes: its functions receive the service's `tx` as an argument, run on it, and carry no business rule. Its SQL clauses are tested on the real Postgres (`.claude/rules/04-tests/data.md`).
- Never edit a file under `drizzle/` that is committed on `dev`, including `drizzle/meta/`; a fix is a new migration.
- No password, key or secret in a migration; role passwords are set by `pnpm db:migrate`.

Anchor: src/server/db/tenant.ts
