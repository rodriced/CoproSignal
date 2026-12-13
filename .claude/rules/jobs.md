---
paths:
  - "**/src/server/jobs/**"
  - "**/src/worker.ts"
---
# jobs — pg-boss queues and the worker process

- A new queue is declared in `src/server/jobs/queues.ts`; `pnpm db:migrate` creates it. Runtime code never calls `createQueue` or starts pg-boss with `migrate: true`.
- A job is sent inside the business transaction: `boss.send(name, data, { db: fromDrizzle(tx, sql) })`.
- Handlers (`boss.work`) and schedules (`boss.schedule`, with `tz: "Europe/Paris"`) are registered in `src/worker.ts`; a handler calls a feature service under `withAgency`, never a repository or raw SQL.
- A job payload carries ids, never personal data or file contents; a handler must be safe to run twice (retries).

Anchor: src/server/jobs/queues.ts
