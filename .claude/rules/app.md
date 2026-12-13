---
paths:
  - "**/src/app/**"
---
# app — routes, pages, route handlers (view)

- A page, layout or route handler calls feature services (or a feature's `*.actions.ts`); it never imports `@/server/db`, a repository, `drizzle-orm`, `pg`, pg-boss, `@/server/jobs` or a storage backend (only `@/server/storage` and its `signed-link`). Sole exception: `src/app/api/jobs/tick/route.ts`, the jobs runtime entry point. Enforced by `no-restricted-imports` in `eslint.config.mjs`.
- A page, route handler or Server Action passes `{ db: appDatabase(), actor }` (`@/server/runtime`) to the service; it never opens `withAgency` (ADR 019). No `process.env`: read `serverEnv()`.
- Server Actions live in `src/features/<feature>/<feature>.actions.ts`, not in `src/app/`.
- Metadata route files (`manifest.ts`, `robots.ts`…) return typed `MetadataRoute` objects.
- UI copy in French; resident screens are designed mobile first, manager screens desktop first.

Anchor: src/app/manifest.ts
