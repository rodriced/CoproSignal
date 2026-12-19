# CoproSignal — settings and conventions

**This file is yours. `install.sh` never overwrites it, and `/ztp-setup` is its only creator.**
`AGENTS.md` belongs to the method and is rebuilt on every update — write nothing there.

Every value below is read by the pipeline commands. One setting per line, `Name: value`, nothing
else on the line: a command reads the value as everything after the colon, trimmed. Change any of
them at any time.

**After changing anything here, rerun `install.sh`** — it reassembles `AGENTS.md` from the method's
rules plus this file, and `AGENTS.md` is what an agent loads automatically. Settings are also read
straight from here, so those take effect immediately; the conventions at the bottom only reach an
agent through `AGENTS.md`, and stay stale until you reinstall.

## Pipeline settings

```
Merge mode:        pr
Target branch:     dev
Plan validation:   human
Ship confirmation: human
Story track:       auto
Flow threshold:    2
Design source:     —
Design skill:      —
Design tool:       —
Design validation: human
Test budget:       25
Test validation:   agent
Fix level:         critical
Critical fix loops: 2
Major fix loops:   1
Verification mode: record
Full suite:        execute-end
E2E stage:         ship
E2E scope:         story
E2E smoke:         e2e/smoke.spec.ts
E2E targets:       chromium
Build stage:       ship-if-route
Issue tracker:     github
Worktree root:     .worktrees/
Sandbox port base: 3000
Sandbox vars:      PORT, APP_URL, DATABASE_OWNER_URL, DATABASE_URL, WORKER_DATABASE_URL, STORAGE_DIR
Sandbox schema:    src/server/db/, src/features/**/*.schema.ts, drizzle/
Sandbox reset:     pnpm db:reset
Intent source:     repo
Intent read:       —
Intent write:      —
Ops days:          7
Ops window:        —
Ops rollback threshold: —
Protected paths:   []
Production commands: []
Merge commands:    []
Merge resolve:     —
Eval model:        —
Eval config paths: []
Eval timeout:      600
CI review:         no
CI evals:          no
```

| Setting | Accepted values |
| --- | --- |
| Merge mode | `local` (squash-merged locally, no review platform) · `pr` (a pull request against the target branch) |
| Plan validation | `human` (a checkpoint blocks until you validate) · `autonomous` (the agent validates its own plan) |
| Ship confirmation | `human` (asked before any merge) · `automatic` |
| Design source | `internal` (the agent draws, using `Design skill`) · `external` (a brief goes to `Design tool`). Still `—` on a product with a user interface → `/ztp-design-system` sets it from the tool chosen there |
| Design validation | who approves a story's design before it is planned: `human` (a checkpoint blocks until you validate) · `agent` (the agent checks it against the story's criteria and the design system, and validates it itself) |
| Story track | `auto` (the story's complexity picks the lane) · `full` (always the six-phase pipeline) · `flow` (always `/ztp-flow`) |
| Flow threshold | complexity at or below which `auto` picks `/ztp-flow` |
| Test budget | tests per story, the only budget — a plan cannot raise it; a story that needs more stops |
| Test validation | who reviews the acceptance tests before any code: `agent` (the reviewer, fresh context) · `human` (a checkpoint blocks) |
| Fix level | `critical` (only blocking reviews trigger correction) · `major` (also correct majors); absent → `critical` |
| Critical fix loops | non-negative integer, maximum correction/review attempts triggered by a critical or blocked review per story; absent → `2`. `0` stops at the first blocking review |
| Major fix loops | non-negative integer, maximum correction/review attempts triggered by majors per story with `Fix level: major`; absent → `1`. `0` leaves majors in the report and proceeds to Ship |
| Verification mode | `record` (the implementer records what it ran; the reviewer checks the record instead of re-running) · `rerun` (the reviewer runs everything itself) |
| Full suite | when the whole unit suite runs: `execute-end` · `ship` · `both` |
| E2E stage | when the end-to-end suite runs: `execute-end` · `ship` · `ci` · `—` |
| E2E scope | what the ship's single run covers: `story` (the spec files the story's diff adds or changes, plus `E2E smoke`; an older `nominal` reads as `story`) · `full` (the whole suite — normally CI's job) |
| E2E smoke | the few spec files every ship also runs, comma-separated — sign-in and the core loop, nothing more. `—` means none |
| E2E targets | where the end-to-end suite runs during the story cycle — browsers (e.g. `chromium`), devices or simulators, platforms; `—` means the project's own default. Ship always runs them all |
| Sandbox port base | a story's port or instance number is this plus its story number (`s04` → 3004) — see the `story-sandbox` skill. `—` when the product listens on nothing |
| Sandbox vars | the configuration values that must point at the story's own resources (a web app's own URLs, a mobile app's API base URL…), comma-separated |
| Sandbox schema | paths whose change means a schema or storage-format change, so the story gets its own data, comma-separated |
| Sandbox reset | the command that resets and seeds the local data |
| Build stage | when the release build runs: `ship-if-route` (only when a route, a manifest or the packaging configuration moved) · `ship` · `review` · `ci` · `—`. In a compiled language the test command already compiles; this setting governs the release build (optimized binary, package, bundle) |
| Intent source | `repo` (`docs/intents/`) or `tracker` (canonical external record, local pointer); applies only to new changes on an existing product |
| Intent read / Intent write | exact commands for the chosen tracker; environment: `ZTP_INTENT_REF`, `ZTP_INTENT_FILE`. `—` disables that access |
| Ops days | positive number of days for a periodic report; a caller may supply N explicitly |
| Ops window | positive number of minutes after deployment to observe; `—` means undecided |
| Ops rollback threshold | explicit metric, comparator, value, unit and window; `—` means the rollback assessment is unavailable |
| Protected paths | JSON array of repo-relative glob patterns; a trailing `/` protects its subtree. `[]` explicitly protects none |
| Production commands | JSON array of regular expressions for commands that must be blocked under Claude Code; `[]` declares none |
| Merge commands | JSON array of regular expressions for merge commands. Capture the target as `(?P<branch>...)` or declare `Merge resolve`; an unresolved target blocks |
| Merge resolve | exact read-only command returning the target `feature/<id>` or `chore/<id>`; receives `ZTP_GUARD_COMMAND`. `—` requires a branch capture |
| Eval model | exact model chosen by the declared headless runner; `—` disables evals |
| Eval config paths | JSON array of existing repo-relative current rules/skills/hooks to overlay on each pinned task base; must be nonempty to run |
| Eval timeout | positive maximum seconds for each headless/check command |
| CI review / CI evals | `yes` or `no`; optional jobs disabled by default |

## Project profile

Settled once by `/ztp-architect`, read by every agent. What is written here is never asked
again, and a tool it does not name is never proposed — no browser test on a product that has
no browser.

```
Product type:       web app
Target environment: browser
UI check:           browser via playwright (chromium), mobile and desktop viewports
E2E tool:           playwright
```

| Setting | What it says |
| --- | --- |
| Product type | from the PRD: `web app` · `mobile app` · `desktop app` · `api` · `cli` · `library` · `internal tool` · `system` · … |
| Target environment | where the product runs and is checked: `browser` · `ios simulator` · `android emulator` · `desktop` · `terminal` · `server` · `device` · … |
| UI check | how a screen is opened and looked at, e.g. `browser via <tool>`, `ios simulator + screenshot`. `—`: the product has no user interface — no screen is opened, no mockup is drawn |
| E2E tool | the end-to-end tool the `E2E` command runs, e.g. `playwright`, `detox`, `maestro`, `ctest`, `pytest`. `—`: none |

## Project commands

```
Package manager:   pnpm
Test:              pnpm test
Test unit:         pnpm test:unit
Test integration:  pnpm test:integration
Test reset:        pnpm test:db:reset
Test focused:      pnpm vitest run {files}
Typecheck:         pnpm typecheck
E2E:               pnpm test:e2e
Build:             pnpm build
Deploy:            —
Smoke test:        —
Rollback:          —
Deployment logs:   —
Error tracking:    —
Performance signals: —
Usage signals:     —
Secret scan:       —
Review history:    —
Eval runner:       —
Eval check:        —
CI review runner:  —
```

A command left at `—` is one the agents cannot run: they say so rather than guess one.
`Test focused` runs only the given test files: `{files}` is replaced by their paths
(e.g. `pnpm vitest run {files}`). Left at `—`, the agents run `Test` followed by the paths.
`Deploy`, `Smoke test` and `Rollback` are filled by `/ztp-architect` when they are commands; a
manual step stays `—` here and is described in `docs/deployment.md`.

Observability is optional: `/ztp-setup` offers deployment logs and error tracking without
requiring them. `/ztp-ops` supplies its UTC windows/release as `ZTP_OPS_*` environment values
(see the command); the declared wrappers must support them or return filterable evidence.
With `--hooks`, `Secret scan` is required to commit: it must scan the exported staged blobs
at `ZTP_SCAN_DIR` and exit nonzero on a secret or an error. The hook runs it from the repo
root and never prints scanner output. `—` blocks commits rather than skipping the scan.
Guard arrays are declarations, not guessed defaults; review them before enabling hooks.

Headless contracts and CI activation are documented in DOC.md. `Eval runner` receives
`ZTP_EVAL_TASK`, `ZTP_EVAL_RESULT`, `ZTP_EVAL_MODEL`; `Eval check` also receives
`ZTP_EVAL_WORKTREE` and `ZTP_EVAL_ACCEPTED`. Both run with the replay as cwd. The checker
command/script must be trusted and outside the replay; use `ZTP_EVAL_SOURCE` to locate it.

## Project conventions

- Brique absente du PRD : écrire « non concerné ». Ne jamais choisir, installer ni configurer une brique que le PRD ne demande pas.
- Migration : une migration déjà appliquée (fichier commité sur la Target branch) ne se modifie jamais. Toute correction passe par une nouvelle migration.

- Stack : Next.js 16.5 (App Router), TypeScript strict, Tailwind 4, shadcn/ui, Drizzle **0.45.4 figée** (drizzle-kit 0.31.11), PostgreSQL 17, pg-boss 12, Zod 4. Jamais de Drizzle v1 sans un ADR qui remplace l'ADR 006.
- Ajouter un composant shadcn : `pnpm dlx shadcn@latest add <composant>`, jamais à la main.
- Une feature métier = un dossier `src/features/<feature>/`, en kebab-case : `<feature>.service.ts` (règles, autorisation, transaction), `<feature>.repository.ts` (requêtes Drizzle, dès que le service lit ou écrit — ADR 020), `<feature>.schema.ts` (tables), `<feature>.actions.ts` (Server Actions), `components/`.
- Chaîne d'appel unique : page, Server Action, route handler, outil MCP ou job → service → repository. Un adaptateur parse l'entrée, résout l'`Actor`, choisit la connexion de son rôle (`appDatabase()` pour une page, une Server Action, un route handler ou un outil MCP ; `workerDatabase()` pour un handler de job, via `@/server/runtime`), appelle le service et traduit ses erreurs ; il n'importe jamais `src/server/db` ni un repository, et n'ouvre jamais `withAgency` (ADR 019).
- Le service a la signature `(ctx: { db, actor }, input)`, plus `now: Date` quand une règle dépend du temps : `ctx.db` est la connexion passée par le point d'entrée, `ctx.actor` l'`Actor` (utilisateur, cabinet, rôles), jamais une requête ni un cookie. Il valide l'entrée avec Zod, contrôle le droit avec CASL, puis ouvre lui-même la transaction avec `withAgency(ctx.db, ctx.actor.agencyId, tx => …)`. Les requêtes passent par le repository, qui reçoit ce `tx`, n'ouvre jamais de transaction et ne porte aucune règle métier ; le service n'écrit aucune requête Drizzle (ADR 020).
- La règle « qui le voit » vit seulement dans CASL ; le RLS ne porte que l'`agency_id`. Jamais de filtre de visibilité recopié dans un repository ou une page.
- Une table métier porte `agency_id uuid not null` et se déclare avec `.enableRLS()` et `agencyIsolationPolicy("<table>")`, plus une migration personnalisée `ALTER TABLE … FORCE ROW LEVEL SECURITY`. Le schéma de la feature est réexporté dans `src/server/db/schema.ts`.
- Une nouvelle migration : `pnpm db:generate`, ou `pnpm drizzle-kit generate --custom --name=<slug>` pour du SQL que drizzle-kit ne génère pas (FORCE RLS, droits, données).
- Un job : déclarer sa queue dans `src/server/jobs/queues.ts`, l'envoyer dans la transaction métier (`boss.send(name, data, { db: fromDrizzle(tx, sql) })`), enregistrer son handler dans `registerHandlers()` (`src/server/jobs/handlers.ts`), partagé par le worker et le tick de la démo. Le handler appelle un service avec `{ db: workerDatabase(), actor }`, jamais la base directement : il n'ouvre pas `withAgency` et n'importe pas `@/server/db`. Un délai (relance à 48 h…) est un job différé (`startAfter`) ; `schedule()` ne tourne pas en démo (ADR 017).
- Fichiers : uniquement via `FileStorage`, obtenu par `createFileStorage(serverEnv())` (disque en local, S3 en démo), servis par une route qui applique la règle de visibilité. Jamais de fichier sous `public/`, jamais d'URL directe vers le stockage.
- Variables d'environnement serveur : lues seulement via `serverEnv()` (`src/server/env.ts`) — `process.env` est interdit ailleurs dans `src/` (`no-restricted-properties`) — et chaque nouvelle variable est ajoutée au schéma Zod et à `.env.example`. Les secrets vont dans `.env.local`.
- Le temps se lit par une horloge injectée (paramètre `now: Date`) dans toute règle qui dépend d'un délai, pour que les tests la simulent.
- Erreurs : un service lève une erreur métier typée ; l'action ou la route la traduit en message utilisateur. Un refus d'autorisation sur un objet invisible répond comme un objet introuvable.
- Messages et textes de l'interface en français ; code, identifiants et commentaires en anglais.
- Nommage : fichiers en kebab-case, composants en PascalCase, services verbe + nom (`createIncident`), actions `<verbe><Nom>Action`, schémas d'entrée `<x>InputSchema`.
- Écriture : uniquement par Server Action, qui re-résout l'acteur et renvoie un `ActionResult<T>` (`{ ok: true; data }` ou `{ ok: false; error; fieldErrors? }`).
- Erreurs typées dans `src/server/errors.ts` (`DomainError`, `NotFoundError`, `ValidationError`, `ConflictError`) : le service lève des codes, l'adaptateur produit la phrase française en un seul endroit.
- Aucun texte d'interface dans un service, un job ou la base (codes et valeurs d'énumération) ; dates en UTC, affichées via `src/lib/format.ts` (`fr-FR`, `Europe/Paris`).
- Dépendances injectées par paramètre (`ctx`, `now`, intégrations), jamais par un conteneur ; singletons lazy réservés aux ressources de processus.
- Formatage : Prettier (`pnpm format`), lint : `pnpm lint` (tout le dépôt), `lint-staged` au commit, warnings refusés. Commits : Conventional Commits (`feat(<id>): …`, `test(<id>): …`, `chore: …`, `docs: …`).

### Zone rules

Règles rangées par couche sous `.claude/rules/` ; détail et quand lire : `.claude/rules/RULES-INDEX.md` (chargé dans tout contexte). Ce tableau n'en est que l'index, avec les mêmes `paths` ; les deux se modifient ensemble.

| Zone | Paths | Rule | Summary |
|---|---|---|---|
| index | — (toujours chargé) | .claude/rules/RULES-INDEX.md | quelle règle lire avant de créer un fichier, et 3 parcours types |
| naming | `**/src/**` | .claude/rules/00-general/naming.md | dossiers de feature, kebab-case, verbe + nom, `<x>InputSchema`, imports entre features |
| errors | `**/src/**` | .claude/rules/00-general/errors.md | `DomainError` + sous-classes, codes, traduction en un seul endroit, invisible = introuvable |
| logging | `**/src/server/**`, `**/src/features/**` | .claude/rules/00-general/logging.md | logger JSON, ids seulement, audit ≠ log |
| patterns | `**/src/**` | .claude/rules/00-general/patterns.md | injection par paramètre, singletons lazy de processus seulement, pas de repository générique |
| i18n-format | `**/src/**` | .claude/rules/00-general/i18n-format.md | aucun texte d'interface hors présentation, `src/lib/format.ts`, UTC en base |
| lib | `**/src/lib/**` | .claude/rules/00-general/lib.md | fonctions pures et isomorphes, sans IO |
| routes | `**/src/app/**` | .claude/rules/01-presentation/routes.md | vue seulement, une URL par ressource, groupes `(auth)`/`(app)`, page fine, lecture directe, cache |
| components | `**/src/components/**`, `**/src/features/**/components/**` | .claude/rules/01-presentation/components.md | `"use client"` sur la feuille, aucun import serveur, affichage d'`ActionResult` |
| forms | `**/*.actions.ts`, `**/*.input.ts`, `**/src/features/**/components/**` | .claude/rules/01-presentation/forms.md | écriture = Server Action, acteur re-résolu, `ActionResult`, schéma `*.input.ts`, Conform |
| ui-shadcn | `**/src/components/ui/**` | .claude/rules/01-presentation/ui-shadcn.md | composants générés par la CLI shadcn, sans logique métier |
| services | `**/*.service.ts`, `**/*.rules.ts` | .claude/rules/02-services/services.md | service `(ctx, input)` + `withAgency` → repository, CASL seul pour la visibilité, `*.rules.ts` purs, `server-only` |
| auth | `**/src/server/auth/**` | .claude/rules/02-services/auth.md | `requireActor()` mémoïsé, Better Auth, CASL |
| jobs | `**/src/server/jobs/**`, `**/src/worker.ts` | .claude/rules/02-services/jobs.md | queues créées par `db:migrate`, envoi transactionnel, handler → service, idempotent |
| integrations | `**/src/server/integrations/**` | .claude/rules/02-services/integrations.md | interface + fabrique + faux pour les tests, templates d'email |
| db | `**/src/server/db/**`, `**/drizzle/**`, `**/*.repository.ts` | .claude/rules/03-data/db.md | `withAgency`, rôles d'exécution, repository sur le `tx`, migrations jamais modifiées |
| schema | `**/*.schema.ts`, `**/src/server/db/schema.ts` | .claude/rules/03-data/schema.md | table métier : `agency_id`, RLS forcé, réexport |
| storage | `**/src/server/storage/**` | .claude/rules/03-data/storage.md | tout passe par `FileStorage`, clés générées, lien signé ≠ autorisation |
| tests | `**/*.test.ts`, `**/*.test.tsx`, `**/e2e/**` | .claude/rules/04-tests/tests.md | `AC<n> — …`, tests d'abord et figés, `Test budget` 25, une règle une couche, `now` injecté, `pnpm vitest run {files}` |
| tests-policy | `**/src/server/auth/access-policy.test.ts`, `**/src/server/auth/ability*.ts` | .claude/rules/04-tests/policy.md | matrice des rôles une seule fois, `it.each`, Postgres réel (filtre SQL de CASL) |
| tests-rules | `**/*.rules.test.ts`, `**/src/lib/**/*.test.ts`, `**/src/server/storage/signed-link.test.ts` | .claude/rules/04-tests/rules.md | fonctions pures, sans base ni mock, transitions légales + un refus |
| tests-services | `**/*.service.test.ts` | .claude/rules/04-tests/services.md | règle métier, repository et `withAgency` mockés, un nominal + un refus par règle |
| tests-data | `**/*.repository.test.ts`, `**/src/server/db/**/*.test.ts` | .claude/rules/04-tests/data.md | clauses SQL seulement (tenant, idempotence, agrégats), Postgres réel, repository appelé directement |
| tests-adapters | `**/*.actions.test.ts`, `**/src/app/**/route.test.ts`, `**/src/features/mcp/**/*.test.ts`, `**/src/server/jobs/**/*.test.ts` | .claude/rules/04-tests/adapters.md | parsing, erreur → `ActionResult`/404, un refus par adaptateur, service mocké |
| tests-integrations | `**/src/server/integrations/**/*.test.ts` | .claude/rules/04-tests/integrations.md | mapping avec `fetch` remplacé, templates, comportement du faux |
| tests-e2e | `**/e2e/**` | .claude/rules/04-tests/e2e.md | une spec par story au plus, un effet vu de l'extérieur, comptes du seed, sélecteurs stables |
