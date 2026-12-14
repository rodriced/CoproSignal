---
paths:
  - "**/src/app/**"
---
# presentation — routes, pages, layouts, route handlers (view)

- A page, layout or route handler calls feature services (or a feature's `*.actions.ts`); it never imports `@/server/db`, a repository, `drizzle-orm`, `pg`, pg-boss, `@/server/jobs` or a storage backend (only `@/server/storage` and its `signed-link`). Sole exception: `src/app/api/jobs/tick/route.ts`, the jobs runtime entry point. Enforced by `no-restricted-imports` in `eslint.config.mjs`.
- A page, route handler or Server Action passes `{ db: appDatabase(), actor }` (`@/server/runtime`) to the service; it never opens `withAgency` (ADR 019). No `process.env`: read `serverEnv()`.
- Server Actions live in `src/features/<feature>/<feature>.actions.ts`, not in `src/app/`.
- Metadata route files (`manifest.ts`, `robots.ts`…) return typed `MetadataRoute` objects.
- UI copy in French; resident screens are designed mobile first, manager screens desktop first.
- One URL per resource, whatever the role: `/incidents/[incidentId]` is the same address for the resident, the craftsman and the manager; the page shows what CASL allows, so an email or notification link works for every recipient. No route group per role (two groups cannot declare the same URL).
- Route groups: `src/app/(auth)/` (sign-in, sign-up, reset; no navigation frame); `src/app/(app)/` (everything signed in; its `layout.tsx` reads the actor and picks the role's navigation frame: bottom tab bar for resident and craftsman, sidebar for manager); `src/app/(app)/admin/` (agency admin only); `src/app/(app)/platform/` (super-admin). Each group has its own `error.tsx` and `not-found.tsx`.
- URL segments are English kebab-case (`/incidents/new`), params are `[<entity>Id]`; never an `agencyId` in a URL (it comes from the `Actor`).
- A `page.tsx` is thin: resolve the actor → call the service → render a component from `src/features/<feature>/components/`. `src/components/` (outside `ui/`) only for cross-cutting pieces (navigation frames, headers, empty states).
- Reads: a Server Component calls the service directly. No client `fetch` and no API route for app data; route handlers are only for files, auth callbacks, MCP and the jobs tick.
- Cache (`cacheComponents: true`): never `"use cache"` on data that depends on the actor or the agency (cross-agency leak); `"use cache"` only for public data identical for everyone. Dynamic reads sit under `<Suspense>`. After a mutation, `revalidatePath`. Check the Next 16 revalidation API (`updateTag`/`refresh`) in the docs before using it.

Anchor: src/app/manifest.ts
