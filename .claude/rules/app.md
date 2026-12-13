---
paths:
  - "**/src/app/**"
---
# app — routes, pages, route handlers (view)

- A page, layout or route handler calls feature services (or a feature's `*.actions.ts`); it never imports `@/server/db`, a repository or pg-boss.
- Server Actions live in `src/features/<feature>/<feature>.actions.ts`, not in `src/app/`.
- Metadata route files (`manifest.ts`, `robots.ts`…) return typed `MetadataRoute` objects.
- UI copy in French; resident screens are designed mobile first, manager screens desktop first.

Anchor: src/app/manifest.ts
