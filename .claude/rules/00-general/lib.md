---
paths:
  - "**/src/lib/**"
---
# general — src/lib

- `src/lib/` holds pure, isomorphic functions only: no IO, no database, no `fetch`, no import from `@/server/*` or a feature.
- Anything usable from both a Server and a Client Component belongs here; anything server-only belongs under `src/server/`.

Anchor: src/lib/utils.ts
