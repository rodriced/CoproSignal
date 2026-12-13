# ADR 017 — Jobs sans worker permanent : route de tick déclenchée par pg_cron

- Status: accepted
- Date: 2026-12-13
- Scope: framing

## Context
L'ADR 008 fait tourner pg-boss dans un worker permanent. Vercel (ADR 016) n'exécute pas de process permanent, et son cron Hobby ne tourne qu'une fois par jour, à l'heure près. pg-boss documente ce cas : `drain()` traite tous les jobs prêts puis rend la main, `supervise()` fait la maintenance ; les planifications cron ont besoin de leur propre déclencheur.

## Decision
Complète l'ADR 008 sans le remplacer : le worker permanent reste le mode local et celui d'un futur VPS.
- Les handlers sont enregistrés à un seul endroit, `registerHandlers()` (`src/server/jobs/handlers.ts`), utilisé par `src/worker.ts` et par le tick.
- `POST /api/jobs/tick` (`src/app/api/jobs/tick/route.ts`), protégé par `Authorization: Bearer <JOBS_TICK_SECRET>` (404 sinon), lance `runJobsTick()` : `supervise()` sans réindexation, puis `drain()` en 45 s au plus, avec le rôle `coprosignal_worker`.
- Sur Supabase, pg_cron appelle cette route chaque minute avec pg_net ; le secret est lu dans Supabase Vault.

## Considered options
- Vercel Cron — rejeté : une fois par jour sur Hobby.
- Traiter les jobs après la réponse (`after()` de Next.js) — rejeté : un job ne serait traité qu'à la prochaine requête, et ni les réessais ni les jobs différés ne seraient pris en charge.
- Un worker hébergé ailleurs (Railway, Fly.io) — rejeté : un fournisseur de plus, pas gratuit de façon durable.

## Consequences
- Délai d'un job : jusqu'à environ une minute. Le SMS d'urgence en moins de 30 s (s31) n'est pas tenu dans ce mode : à revoir dans s31 (tick toutes les 30 s, ou traitement immédiat du job d'urgence).
- Les planifications cron de pg-boss (`schedule()`) ne sont pas évaluées dans ce mode : point ouvert à trancher dans la première story qui en a besoin (s47 ou s49). Les relances à délai (s20, s37) utilisent des jobs différés (`startAfter`), qui sont traités.
- Vérifié en local le 2026-12-13 : un job envoyé par `coprosignal_app` dans une transaction `withAgency` est traité par `drain()` sous `coprosignal_worker`.
