# ADR 019 — Le point d'entrée choisit le rôle de base et passe sa connexion au service

- Status: accepted
- Date: 2026-12-13
- Scope: framing

## Context
L'ADR 008 dit que « le worker appelle les mêmes services métier, sous `withAgency` », et l'ADR 014
que le service ouvre `withAgency` et exécute ses requêtes Drizzle sur le `tx`. Aucun ne dit d'où le
service tient sa connexion. Or le rôle dépend du point d'entrée, pas du service : une page, une
Server Action ou un outil MCP agit sous `coprosignal_app` (`DATABASE_URL`), un handler de job sous
`coprosignal_worker` (`WORKER_DATABASE_URL`). Sur la démo (ADR 016, ADR 017), le web et le tick
`POST /api/jobs/tick` tournent dans le même process Vercel : un même service y est appelé tantôt
par une requête web, tantôt par un handler drainé par le tick. Le rôle ne peut donc pas se déduire
du process.

## Decision
Option A : **le point d'entrée choisit le rôle et passe la connexion au service.**
- `src/server/runtime.ts` exporte `appDatabase()` et `workerDatabase()` : chacun crée à la première
  demande, puis réutilise, `createDatabase(serverEnv().DATABASE_URL)` ou
  `createDatabase(serverEnv().WORKER_DATABASE_URL)` (`src/server/db/client.ts`), et rend son `Database`.
- Un adaptateur (page, route handler, Server Action, outil MCP) passe `appDatabase()` ; un handler de
  job passe `workerDatabase()`. Ni l'un ni l'autre n'importe `@/server/db`, ni n'ouvre `withAgency`.
- Un service reçoit `(ctx: { db, actor }, input)`, plus `now: Date` quand une règle dépend du temps,
  et ouvre lui-même `withAgency(ctx.db, ctx.actor.agencyId, tx => …)`.
- Le type du contexte n'est pas créé ici : aucun `Actor` n'existe encore. La première story qui
  définit `Actor` le crée.
- L'environnement serveur se lit seulement via `serverEnv()` : `process.env` est interdit dans
  `src/**` sauf `src/server/env.ts` (`no-restricted-properties`).

Précise l'ADR 008 sans le remplacer, et reste dans le découpage de l'ADR 014 et le mode de jobs
de l'ADR 017.

## Considered options
- Un `getDb()` global par process, qui choisit le rôle au démarrage — rejeté : sur Vercel le web et
  le tick partagent un process (ADR 017), un handler drainé par le tick tournerait sous
  `coprosignal_app`.
- `AsyncLocalStorage` qui porte la connexion du point d'entrée jusqu'au service — rejeté : implicite,
  invisible dans la signature du service, et chaque test doit reconstruire le contexte asynchrone.

## Consequences
- Le rôle est visible dans la signature : un test de service passe sa propre connexion
  (`coprosignal_app` sur le Postgres local, ADR 014) sans configuration globale.
- Une connexion par rôle et par process, créée à la demande : un process web qui ne draine jamais
  de job n'ouvre pas de pool worker.
- Le worker valide tout l'environnement serveur au démarrage (`serverEnv()`), plus seulement
  `WORKER_DATABASE_URL`.
- À surveiller en revue : un service qui importe `appDatabase()` au lieu de recevoir `ctx.db`
  annulerait la décision.
