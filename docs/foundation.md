# Foundation — CoproSignal

> Written by /ztp-architect. Every item is run, not read: the command, its exit code, and the
> date. An item that does not apply says `n/a` and why. On a new project, every applicable
> item is green before the phase ends.

Date des exécutions : 2026-12-10, 2026-12-12 pour `pnpm dev`, 2026-12-13 après le passage à Postgres 17 et l'adaptation à la démo (ADR 015 à 018) (Node 26.13.1, pnpm 12.23.0, macOS, Podman 6.2.1 + podman-compose 1.6.0).

| # | Check | Command | Result |
|---|---|---|---|
| 1 | Dependencies install and the project configures from a clean checkout | `pnpm install --frozen-lockfile` · `pnpm db:migrate` (base vierge `postgres:18-alpine`, lancé 2 fois) | 0 · 0, puis 0 au second passage (rejouable) |
| 2 | The example test runs and passes | `pnpm test` | 0 · 5 passed (`signed-link.test.ts`, `tick.test.ts`) |
| 3 | The type check passes — the compile step in a compiled language | `pnpm typecheck` | 0 |
| 4 | The linter passes | `pnpm lint` · `pnpm format:check` | 0 · 0 |
| 5 | The release build succeeds (bundle, binary, package) | `pnpm build` | 0 — routes `/`, `/_not-found`, `/manifest.webmanifest` |
| 6 | The product starts in its target environment (server, browser, simulator, CLI) | `pnpm test:e2e` (build, `next start`, chromium) · `pnpm worker` · `pnpm db:reset` | 0 · 1 passed : la page répond et le manifeste PWA est servi · worker démarré avec le rôle `coprosignal_worker` (« [worker] started »), arrêté proprement sur SIGTERM · 0 (base recréée, migrée, seedée). Vérifié aussi : `withAgency` s'exécute sous `coprosignal_app`, et `app.agency_id` est vide hors de la transaction. 2026-12-13, Postgres 17.12 : `POST /api/jobs/tick` répond 200 avec le secret et 404 sans ; un job envoyé par `coprosignal_app` dans une transaction `withAgency` est traité par `drain()` sous `coprosignal_worker`. · `pnpm dev` (2026-12-12) : Postgres healthy, Mailpit et migrations OK, worker « started », Next.js « Ready », `GET /` 200 ; `AGENTS.md` non modifié |
| 7 | Secrets are ignored by version control; an example environment file documents every variable | — | yes — `.env*` ignoré sauf `.env.example`, qui documente toutes les variables (valeurs locales uniquement, clés S3 et secret du tick vides) ; `/storage/` ignoré |
| 8 | "Project commands" in AGENTS.local.md match the repository — none invented | — | yes — `pnpm test`, `pnpm vitest run {files}`, `pnpm typecheck`, `pnpm test:e2e`, `pnpm build` existent dans `package.json` ; `Deploy`, `Smoke test`, `Rollback` restent `—` (hébergement ouvert) |
| 9 | "Project conventions" in AGENTS.local.md describe the real code, as rules | — | yes |
| 10 | "Project profile" in AGENTS.local.md is filled — product type, target environment, UI check, E2E tool | — | yes — web app · browser · playwright (chromium) · playwright |
| 11 | Every structural choice has an ADR in docs/decisions/ | — | 001 monolithe par feature · 002 front · 003 authentification · 004 autorisation · 005 base · 006 ORM · 007 migrations · 008 tâches de fond · 009 e-mails · 010 stockage des fichiers · 011 tests · 012 qualité · 013 environnement local · 014 couches d'une feature · 015 PostgreSQL 17 (remplace 005) · 016 hébergement de la démo · 017 jobs sans worker permanent · 018 pilote S3 |
| 12 | docs/deployment.md defines production, the trigger, the smoke test and the rollback | — | défini pour la démo (ADR 016) : Vercel + Supabase, déclenché par un push sur `dev`, smoke test et rollback écrits — **non vérifié** : projets non créés, premier déploiement à faire |
| 13 | Zone rules posed in .claude/rules/ (Step 6): each derived from the code with an existing anchor, indexed under "Zone rules" with the same paths, consistent with "Project conventions" | `./install.sh --check` | 0 (2026-12-13, `install.sh` de la méthode lancé depuis le projet) · 6 zones : db, jobs, storage, app, ui, tests ; index et fichiers concordants ; `AGENTS.md` réassemblé avec `AGENTS.local.md` · 2026-12-14 : règles rangées par couche, 17 fichiers sous `00-general/`, `01-presentation/`, `02-services/`, `03-data/`, `04-tests/`, plus `.claude/rules/RULES-INDEX.md` (toujours chargé) ; `check_zone_rules` ne contrôle que les fichiers à plat (`RULES-INDEX.md`), pas les sous-dossiers |

## Red items
- ~~Item 6, `pnpm dev`~~ — résolu le 2026-12-12 : `services:up` choisit `docker compose`, sinon `podman compose` ; `next.config.ts` désactive l'écriture de Next.js dans `AGENTS.md` (`agentRules: false`, `experimental.agentUpgrade: false`).
- ~~Item 13~~ — résolu le 2026-12-13 : `install.sh` lancé depuis `/Users/rod/Work/AI/MikeCodeur/zero-to-prod` ; `AGENTS.md` contient maintenant les conventions et l'index des zones.
- **Item 12 :** démo définie mais pas encore déployée. Tu crées les projets Supabase et Vercel (`docs/deployment.md`, « Mise en place ») ; le premier déploiement vérifie ensuite la région `cdg1`, les rôles via le pooler et le pilote S3.

Foundation status: not verified — reste l'item 12 (premier déploiement de la démo)
