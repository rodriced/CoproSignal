# ADR 005 — PostgreSQL 18

- Status: superseded by ADR 015
- Date: 2026-12-10
- Scope: framing

## Context
L'isolation entre cabinets exige un second filet en base (ADR 004) ; le budget est nul et l'hébergement doit être dans l'UE. Choix posé dans `docs/choix.md`.

## Decision
PostgreSQL, en version majeure 18 (image `postgres:18-alpine` en local). La production devra utiliser la même version majeure.

## Considered options
- SQLite, MySQL — rejeté : pas de RLS natif.
- PostgreSQL 19 — rejeté pour l'instant : la 19.0 vient de sortir, sans version corrective ; montée de version possible plus tard, avec un nouvel ADR.

## Consequences
La file de jobs vit aussi dans PostgreSQL (ADR 008) : pas de Redis.
