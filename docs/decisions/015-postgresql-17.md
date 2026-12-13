# ADR 015 — PostgreSQL 17

- Status: accepted
- Date: 2026-12-13
- Scope: framing

## Context
L'ADR 005 avait retenu PostgreSQL 18. L'environnement de démo est hébergé chez Supabase (ADR 016), qui sert Postgres 17 aux projets hébergés ; la 18 n'y est pas annoncée. Le code n'utilise aucune fonction propre à la 18.

## Decision
PostgreSQL 17 partout : image `postgres:17-alpine` en local, Postgres 17 chez Supabase. Remplace l'ADR 005 ; ses raisons (RLS natif, gratuit, auto-hébergeable dans l'UE) restent valables.

## Considered options
- Garder la 18 en local et la 17 en démo — rejeté : un écart de version majeure entre local et démo cache des différences de comportement.
- Postgres 18 ailleurs qu'en démo (Neon, VPS) — rejeté : la démo est sur Supabase (ADR 016).

## Consequences
La version citée dans l'ADR 013 (« Postgres 18 ») se lit désormais 17. Le passage à la 17 a demandé de recréer le volume local (format de données incompatible), qui ne contenait aucune donnée utile. Une montée à la 18 se fera avec un nouvel ADR, quand Supabase la proposera.
