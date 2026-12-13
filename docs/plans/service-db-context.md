---
validated: yes
track: chore
---
# Plan — Chore service-db-context

Branch: `chore/service-db-context`

## Goal
Decide and wire how a service gets its database handle (the entry point picks the role and passes
it to the service); make server env access go through `serverEnv()`; land the pre-commit hook
(Husky + lint-staged, ESLint report-only) and the import-restriction rules already drafted.

## Done when
- `docs/decisions/019-service-database-handle.md` exists (MADR per `templates/adr.md`), refines
  ADR 008 ("the worker calls services, which open `withAgency`"), cites ADR 014 and 017.
- `src/server/runtime.ts` exports `appDatabase()` and `workerDatabase()`: each lazily creates and
  caches `createDatabase(serverEnv().DATABASE_URL)` / `createDatabase(serverEnv().WORKER_DATABASE_URL)`
  (reuse `src/server/db/client.ts`) and returns its `Database`. No `ServiceContext`/`Actor` type is
  created (no `Actor` exists yet; the first story defining `Actor` creates it).
- `eslint.config.mjs`: `@/server/runtime` stays allowed in the adapters block and in the
  `src/server/jobs/handlers.ts` block while `@/server/db` stays blocked; `process.env` is forbidden
  by `no-restricted-properties` in `src/**` except `src/server/env.ts`. Proven by temporary probe
  files (deleted afterwards).
- `grep -rn process.env src` returns only `src/server/env.ts`; `src/worker.ts` reads
  `serverEnv().WORKER_DATABASE_URL`.
- `.claude/rules/jobs.md` (handler line), `.claude/rules/db.md` (runtime line), `.claude/rules/app.md`
  and `AGENTS.local.md` "Project conventions" (call chain, service, job, env lines) state: an adapter
  passes `appDatabase()`, a job handler `workerDatabase()`; a service takes `(ctx: { db, actor }, input)`
  (+ `now` when time matters) and opens `withAgency(ctx.db, ctx.actor.agencyId, …)` itself; a handler
  never opens `withAgency` nor imports `@/server/db`.
- The pre-commit hook refuses a commit containing an ESLint warning (test commit attempted, then
  the probe is unstaged and deleted; no commit created by the test).

## Files
`docs/decisions/019-service-database-handle.md`, `docs/plans/service-db-context.md`,
`src/server/runtime.ts`, `src/worker.ts`, `eslint.config.mjs`, `.claude/rules/app.md`,
`.claude/rules/jobs.md`, `.claude/rules/db.md`, `AGENTS.local.md`, `package.json`, `pnpm-lock.yaml`,
`.husky/pre-commit`, `.husky/commit-msg`, `.husky/pre-push`, `.lintstagedrc.json`,
`commitlint.config.mjs`, `.claude/settings.json` (project permissions and Claude Code hooks), `.claude/hooks/protect-files.sh`,
`.claude/rules/features.md` (+ its line in the `AGENTS.local.md` zone index), added at the human's request.

## Escalation check
- Product code that changes behavior: no — `runtime.ts` has no caller yet; the worker now validates
  the full server env at start (same `.env.local`).
- Schema migration: no. Authorization: no (RLS and CASL unchanged). API contract: no.
- Business rule: no. Runtime dependency added: no (husky, lint-staged are devDependencies, already in
  `package.json`).

## Git hooks (added after validation, at the human's request)
- `pre-commit`: lint-staged (ESLint report-only on staged files), `gitleaks git --pre-commit --staged`,
  `pnpm typecheck`.
- `commit-msg`: commitlint (`@commitlint/config-conventional`), then `pnpm test`, skipped only for the
  acceptance-test commit (exact `test(<id>): acceptance tests` message with `docs/tests/<id>.md`
  staged): its tests are red by design, its skeletons make it typecheck.
- `pre-push`: refuse a push targeting `main`, then `pnpm typecheck` + `pnpm test`. No build, no E2E:
  `E2E stage: ship`, `Build stage: ship-if-route`.

## Verification
Once each: `pnpm lint`, `pnpm typecheck`, `pnpm vitest run src/server/jobs/tick.test.ts`; ESLint
probes on temporary files; one commit attempt with a lint warning, expected refused. No full suite,
E2E or build: no route, page or packaging changes.

## Tasks (ordered)
1. [x] Write ADR 019 (Context: role per entry point, web and tick share one Vercel process; Decision:
   option A; Considered options: global `getDb()` per process — fails for the tick; AsyncLocalStorage
   — implicit, hard to test; Consequences).
2. [x] Create `src/server/runtime.ts` (`appDatabase`, `workerDatabase`, cached, from `serverEnv()`).
3. [x] `src/worker.ts`: `serverEnv().WORKER_DATABASE_URL` instead of `process.env`.
4. [x] `eslint.config.mjs`: add a `no-restricted-properties` block (`process.env`, `src/**`, ignore
   `src/server/env.ts`), placed so it does not override `no-restricted-imports` (different rule, no
   conflict); keep `@/server/runtime` allowed.
5. [x] Update `.claude/rules/{jobs,db,app}.md` and `AGENTS.local.md` conventions.
6. [x] Run the verification; write `docs/verif/service-db-context.md`.
