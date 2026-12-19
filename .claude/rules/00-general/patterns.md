---
paths:
  - "**/src/**"
---
# general — patterns

- Dependencies are injected by parameter, never through a container: `ctx`, `now`, and every external dependency (storage, email, address API) are passed as arguments.
- A module-level singleton only for process resources, created lazily with `??=` (pools, pg-boss, env, storage), as in `src/server/runtime.ts` and `serverEnv()`. No other module-level state: serverless instances serve several agencies.
- No generic repository and no base class: one `<feature>.repository.ts` per feature exposing the functions its services need (ADR 020) is the whole repository pattern.

Anchor: src/server/runtime.ts
