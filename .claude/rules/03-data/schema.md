---
paths:
  - "**/*.schema.ts"
  - "**/src/server/db/schema.ts"
---
# data — business tables

- A business table: `agency_id uuid not null`, `.enableRLS()`, `agencyIsolationPolicy("<table>")`, re-exported in `src/server/db/schema.ts`, plus a custom migration with `ALTER TABLE <table> FORCE ROW LEVEL SECURITY` (`pnpm drizzle-kit generate --custom --name=<slug>`).
- A feature's tables live in its own `<feature>.schema.ts`; another feature may import them (`00-general/naming.md`).

Anchor: src/server/db/schema.ts
