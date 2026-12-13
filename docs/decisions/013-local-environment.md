# ADR 013 — Environnement local : compose et une commande

- Status: accepted
- Date: 2026-12-10
- Scope: framing

## Context
Le PRD demande un lancement local en une commande. Chaque story tourne dans son propre bac à sable : son port, et sa base si elle change le schéma.

## Decision
`compose.yaml` (Postgres 18 et Mailpit) pour les seuls services locaux. `pnpm dev` démarre les services (`docker compose up -d --wait`, ou `podman compose` quand `docker` est absent), applique les migrations, puis lance Next.js et le worker ensemble (`concurrently`). Base partagée `coprosignal_dev` ; une story qui change le schéma utilise `coprosignal_<id_snake>` et la crée avec `pnpm db:reset`, qui refuse toute base non locale.

## Considered options
- Postgres et Mailpit installés avec Homebrew — rejeté : propre à macOS, et les versions dérivent d'une machine à l'autre.
- Postgres embarqué (PGlite, embedded-postgres) — rejeté : rôles et RLS différents de la production.

## Consequences
Il faut un runtime de conteneurs : Docker (ou OrbStack), ou Podman avec `podman-compose`. Le runtime de la machine de développement est à ta charge (choix du 2026-12-10).
