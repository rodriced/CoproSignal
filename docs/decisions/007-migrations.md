# ADR 007 — Migrations drizzle-kit et rôle propriétaire

- Status: accepted
- Date: 2026-12-10
- Scope: framing

## Context
Les migrations doivent se relire en revue et porter le RLS. Le web et le worker ne doivent ni posséder les tables ni contourner le RLS. Choix posé dans `docs/choix.md`.

## Decision
- `pnpm db:generate` (drizzle-kit) produit des migrations SQL versionnées dans `drizzle/`, à partir du schéma ; `FORCE ROW LEVEL SECURITY`, rôles et droits vont dans des migrations personnalisées (`drizzle-kit generate --custom`).
- `pnpm db:migrate` (`scripts/db-migrate.ts`) se connecte avec le rôle propriétaire (`DATABASE_OWNER_URL`). Il applique les migrations, installe le schéma pg-boss et crée ses queues (ADR 008), accorde aux rôles d'exécution l'usage des tables de jobs, puis fixe le mot de passe de `coprosignal_app` et de `coprosignal_worker` à partir de `DATABASE_URL` et `WORKER_DATABASE_URL`. Aucun mot de passe n'est écrit dans une migration.
- Une migration commitée sur la Target branch ne se modifie jamais.

## Considered options
- Prisma Migrate — rejeté : lié à Prisma.
- Migrations SQL écrites à la main — rejeté : sans schéma déclaratif, les erreurs sont plus probables avec des agents.
- Mots de passe des rôles posés par l'infrastructure — rejeté : une étape manuelle de plus par environnement et par base de story.

## Consequences
Le rôle propriétaire doit avoir `CREATEROLE` en production (création des rôles, mots de passe). `pnpm db:reset` refuse toute base non locale.
