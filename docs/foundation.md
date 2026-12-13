# Foundation — CoproSignal

> Written by /ztp-architect. Every item is run, not read: the command, its exit code, and the
> date. An item that does not apply says `n/a` and why. On a new project, every applicable
> item is green before the phase ends.

Date des exécutions : 2026-12-10, et 2026-12-12 pour `pnpm dev` (Node 26.13.1, pnpm 12.23.0, macOS, Podman 6.2.1 + podman-compose 1.6.0).

| # | Check | Command | Result |
|---|---|---|---|
| 1 | Dependencies install and the project configures from a clean checkout | `pnpm install --frozen-lockfile` · `pnpm db:migrate` (base vierge `postgres:18-alpine`, lancé 2 fois) | 0 · 0, puis 0 au second passage (rejouable) |
| 2 | The example test runs and passes | `pnpm test` | 0 · 3 passed (`src/server/storage/signed-link.test.ts`) |
| 3 | The type check passes — the compile step in a compiled language | `pnpm typecheck` | 0 |
| 4 | The linter passes | `pnpm lint` · `pnpm format:check` | 0 · 0 |
| 5 | The release build succeeds (bundle, binary, package) | `pnpm build` | 0 — routes `/`, `/_not-found`, `/manifest.webmanifest` |
| 6 | The product starts in its target environment (server, browser, simulator, CLI) | `pnpm test:e2e` (build, `next start`, chromium) · `pnpm worker` · `pnpm db:reset` | 0 · 1 passed : la page répond et le manifeste PWA est servi · worker démarré avec le rôle `coprosignal_worker` (« [worker] started »), arrêté proprement sur SIGTERM · 0 (base recréée, migrée, seedée). Vérifié aussi : `withAgency` s'exécute sous `coprosignal_app`, et `app.agency_id` est vide hors de la transaction. · `pnpm dev` (2026-12-12) : Postgres healthy, Mailpit et migrations OK, worker « started », Next.js « Ready », `GET /` 200 ; `AGENTS.md` non modifié |
| 7 | Secrets are ignored by version control; an example environment file documents every variable | — | yes — `.env*` ignoré sauf `.env.example`, qui documente les 7 variables (valeurs locales uniquement) ; `/storage/` ignoré |
| 8 | "Project commands" in AGENTS.local.md match the repository — none invented | — | yes — `pnpm test`, `pnpm vitest run {files}`, `pnpm typecheck`, `pnpm test:e2e`, `pnpm build` existent dans `package.json` ; `Deploy`, `Smoke test`, `Rollback` restent `—` (hébergement ouvert) |
| 9 | "Project conventions" in AGENTS.local.md describe the real code, as rules | — | yes |
| 10 | "Project profile" in AGENTS.local.md is filled — product type, target environment, UI check, E2E tool | — | yes — web app · browser · playwright (chromium) · playwright |
| 11 | Every structural choice has an ADR in docs/decisions/ | — | 001 monolithe par feature · 002 front · 003 authentification · 004 autorisation · 005 base · 006 ORM · 007 migrations · 008 tâches de fond · 009 e-mails · 010 stockage des fichiers · 011 tests · 012 qualité · 013 environnement local · 014 couches d'une feature |
| 12 | docs/deployment.md defines production, the trigger, the smoke test and the rollback | — | open points — hébergement non choisi (ta décision) : production, déclencheur et rollback ouverts ; smoke test défini (`e2e/smoke.spec.ts` avec `E2E_BASE_URL`) |
| 13 | Zone rules posed in .claude/rules/ (Step 6): each derived from the code with an existing anchor, indexed under "Zone rules" with the same paths, consistent with "Project conventions" | `./install.sh --check` | 0 (2026-12-13, `install.sh` de la méthode lancé depuis le projet) · 6 zones : db, jobs, storage, app, ui, tests ; index et fichiers concordants ; `AGENTS.md` réassemblé avec `AGENTS.local.md` |

## Red items
- ~~Item 6, `pnpm dev`~~ — résolu le 2026-12-12 : `services:up` choisit `docker compose`, sinon `podman compose` ; `next.config.ts` désactive l'écriture de Next.js dans `AGENTS.md` (`agentRules: false`, `experimental.agentUpgrade: false`).
- ~~Item 13~~ — résolu le 2026-12-13 : `install.sh` lancé depuis `/Users/rod/Work/AI/MikeCodeur/zero-to-prod` ; `AGENTS.md` contient maintenant les conventions et l'index des zones.
- **Item 12 :** non déployable tant que l'hébergement reste ouvert ; `/ztp-ship` s'arrêtera après le merge.

Foundation status: not verified — reste l'item 12 (hébergement ouvert) : « verified with accepted red items » si tu l'acceptes
