---
paths:
  - "**/src/server/jobs/**"
  - "**/src/worker.ts"
---
# services — jobs: pg-boss queues and the worker process

- A new queue is declared in `src/server/jobs/queues.ts`; `pnpm db:migrate` creates it. Runtime code never calls `createQueue` or starts pg-boss with `migrate: true`.
- A job is sent inside the business transaction: `boss.send(name, data, { db: fromDrizzle(tx, sql) })`.
- Handlers (`boss.work`) are registered only in `registerHandlers()` (`handlers.ts`), shared by `src/worker.ts` and the demo tick (`tick.ts`). A handler calls a feature service with `{ db: workerDatabase(), actor }` (`@/server/runtime`, ADR 019); the service opens `withAgency` itself. A handler never opens `withAgency`, never imports `@/server/db`, a repository or raw SQL.
- A delay (reminder after 48 h…) is a deferred job (`startAfter`). `boss.schedule()` only runs with the permanent worker, not on the demo (ADR 017): a story that needs a cron schedule raises it.
- `POST /api/jobs/tick` stays bearer-protected (`isAuthorizedTick`) and answers 404 without the secret.
- A job payload carries ids, never personal data or file contents; a handler must be safe to run twice (retries).

Anchor: src/server/jobs/queues.ts
