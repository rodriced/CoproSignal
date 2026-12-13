# ADR 006 — Drizzle ORM 0.45.4, version figée

- Status: accepted
- Date: 2026-12-10
- Scope: framing

## Context
`docs/choix.md` retient Drizzle et laisse à `/ztp-architect` le choix entre v0 et v1. Au 2026-12-10, `latest` sur npm est la 0.45.4 ; la v1 est en release candidate (1.0.0-rc.6 du 2026-11-20, avec des changements cassants sur les codecs et les migrations).

## Decision
`drizzle-orm` 0.45.4 et `drizzle-kit` 0.31.11, figés (version exacte, sans `^`). L'API relationnelle utilisée est celle de la v0 (relations v1). Driver `node-postgres` (`pg`).

## Considered options
- Drizzle v1 RC — rejeté : release candidate avec des changements cassants en cours ; `@ucast/sql` et l'adaptateur Better Auth la prennent en charge, donc la migration reste possible le jour de la v1 stable.
- Prisma — rejeté (choix.md) : syntaxe RLS récente non vérifiée, SQL brut hors filtre CASL, génération du client dans chaque worktree.
- Kysely — rejeté (choix.md) : pas d'intégration CASL, traduction des règles en SQL à écrire soi-même.

## Consequences
Le passage en v1 fera l'objet d'un ADR qui remplace celui-ci, avec l'adaptateur `@better-auth/drizzle-adapter/relations-v2` et l'interpréteur `@ucast/sql/drizzle-orm` v1.
