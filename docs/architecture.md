# Architecture — CoproSignal

## Starting point
Nouveau projet, construit par `/ztp-architect` le 2026-12-10 à partir de `docs/choix.md` (tes choix). Stack validée le 2026-12-10 ; chaque choix structurel a son ADR dans `docs/decisions/`.

## Stack
| Brique | Choix | ADR |
|---|---|---|
| Architecture | monolithe full-stack Next.js, organisé par feature ; la couche métier porte l'autorisation ; service obligatoire, repository dès que le service lit ou écrit | [001](decisions/001-feature-monolith.md), [020](decisions/020-repository-per-data-service.md) (remplace [014](decisions/014-feature-layers.md)) |
| Front | Next.js 16.5 (App Router), React 19, TypeScript strict, Tailwind 4, shadcn/ui (`base-nova`, Base UI), manifeste PWA | [002](decisions/002-frontend-stack.md) |
| Authentification | Better Auth (installé par s01 ; 2FA en s07, lien magique en s25, `@better-auth/mcp` en s50 ; `bearer` pour un futur client natif) | [003](decisions/003-authentication.md) |
| Autorisation | CASL dans la couche métier (installé par s03), et RLS par cabinet en second filet (`withAgency`, rôles d'exécution) | [004](decisions/004-authorization.md) |
| Base de données | PostgreSQL 17 | [015](decisions/015-postgresql-17.md) (remplace [005](decisions/005-database.md)) |
| ORM | Drizzle 0.45.4 et drizzle-kit 0.31.11, figés, driver `node-postgres` | [006](decisions/006-orm-drizzle.md) |
| Migrations | drizzle-kit (générées) et SQL personnalisé ; `pnpm db:migrate` avec le rôle propriétaire | [007](decisions/007-migrations.md) |
| Tâches de fond | pg-boss 12, mise en file transactionnelle ; worker permanent (`src/worker.ts`) en local, route de tick déclenchée par pg_cron en démo | [008](decisions/008-background-jobs.md), [017](decisions/017-jobs-without-permanent-worker.md) |
| E-mails | Nodemailer vers le SMTP Brevo, React Email, Mailpit en local (installés par la première story qui envoie) | [009](decisions/009-email.md) |
| Fichiers | `FileStorage` privé, pilote disque en local, pilote S3 (Supabase Storage) en démo, liens signés HMAC, servis par une route autorisée | [010](decisions/010-private-file-storage.md), [018](decisions/018-s3-file-storage.md) |
| Hébergement (phase démo) | Vercel Hobby (`cdg1`) et Supabase Free (Paris), jusqu'au pilote | [016](decisions/016-demo-hosting.md) |
| Tests | Vitest 5 (unitaires, et intégration sur un vrai Postgres), Playwright (chromium) | [011](decisions/011-testing.md) |
| Qualité | ESLint 10 et Prettier 3, Zod 4 | [012](decisions/012-code-quality.md) |
| Environnement local | `compose.yaml` (Postgres, Mailpit), `pnpm dev` | [013](decisions/013-local-environment.md) |

Non choisis, tranchés dans leur story (rien n'est installé avant) : fournisseur SMS (s31), push FCM (s36), LLM (s62, s53), API Adresse (s09, API publique sans compte), SDK MCP (s50). Production réelle : à décider avant le pilote, voir `docs/deployment.md`.

## Repo structure
| Chemin | Rôle |
|---|---|
| `src/app/` | Vue : routes, layouts, pages, route handlers (Next.js). Aucune règle métier, aucun accès direct à la base |
| `src/features/<feature>/` | Un dossier par feature métier, créé par les stories : `<feature>.service.ts` (couche métier, autorisation, transaction), `<feature>.repository.ts` (requêtes Drizzle sur le `tx`, dès que le service lit ou écrit, ADR 020), `<feature>.schema.ts` (tables Drizzle), `<feature>.actions.ts` (Server Actions), `components/` (UI de la feature) |
| `src/components/ui/` | Composants shadcn/ui (générés par la CLI shadcn) |
| `src/lib/` | Utilitaires partagés client et serveur (`cn`) |
| `src/server/db/` | Client Drizzle, index du schéma, rôles d'exécution, `withAgency`, policy RLS, seed |
| `src/server/jobs/` | pg-boss : instance, liste des queues, handlers partagés, tick sans worker permanent |
| `src/server/storage/` | Stockage privé des fichiers (disque, S3), choix du pilote, liens signés |
| `src/server/env.ts` | Variables d'environnement serveur, validées par Zod |
| `src/worker.ts` | Point d'entrée du process worker |
| `scripts/` | `db-migrate`, `db-seed`, `db-reset` (rôle propriétaire) |
| `drizzle/` | Migrations SQL versionnées ; jamais modifiées une fois commitées |
| `e2e/` | Specs Playwright |

## Patterns & conventions
Chaîne d'appel : page, Server Action, route handler, outil MCP ou job → **service de la feature** (validation Zod, contrôle CASL, transaction `withAgency`) → **repository** (requêtes Drizzle sur le `tx`, sans règle métier, [ADR 020](decisions/020-repository-per-data-service.md)). Le service reçoit un `Actor`, jamais une requête ni un cookie. La version applicable est dans `AGENTS.local.md`, section « Project conventions », et dans les règles de zone de `.claude/rules/`.

## Data model
Aucune table métier pour l'instant : chaque story crée les siennes. Chaque table métier porte `agency_id` (uuid). Elle est déclarée avec `.enableRLS()` et `agencyIsolationPolicy()`, et une migration personnalisée la passe en `FORCE ROW LEVEL SECURITY`.

Principales entités prévues par le brief, construites par les stories et pas ici : cabinet, résidence, immeuble, lot, partie commune, appartenance (utilisateur × cabinet × rôle × périmètre), incident, historique des statuts, commentaire (public ou interne), pièce jointe, artisan, devis, avis du conseil, préférence de notification, appareil push, journal d'audit. Les tables d'authentification viennent de Better Auth (s01).

## Integration points
- **Authentification :** Better Auth dans l'application (ADR 003) ; OAuth 2.1 pour les clients MCP via `@better-auth/mcp` (s50 ; version à vérifier dans cette story).
- **E-mails :** SMTP Brevo, via une queue pg-boss (ADR 009).
- **Fichiers :** `FileStorage` et liens signés (ADR 010).
- **Tâches de fond :** pg-boss et le worker (ADR 008).
- **À trancher dans leur story :** SMS (s31), FCM (s36), LLM (s62), API Adresse (s09).
- **Temps réel :** interrogation régulière (décision du 2026-12-03, s32 à s34), sans brique en plus.

## Target environment
Navigateur : PWA sur mobile pour les résidents et les artisans, sur desktop pour les gestionnaires. En local : `pnpm dev` (http://localhost:3000, Mailpit sur http://localhost:8025). En démo : Vercel et Supabase, dans l'UE (`docs/deployment.md`). La production réelle sera décidée avant le pilote.

## Design / UX
Défini par `/ztp-design-system` (phase suivante), puis par `/ztp-design` pour chaque story. Parcours clés du brief : signaler en 30 secondes sur mobile ; suivre avec une frise des statuts ; file du gestionnaire sur desktop.
