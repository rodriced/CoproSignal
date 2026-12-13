# ADR 008 — Worker distinct et pg-boss pour les files et le cron

- Status: accepted
- Date: 2026-12-10
- Scope: framing

## Context
Tâches de fond : emails (s63, s28), relance à 48 h (s20), confirmation à 7 jours (s37), relances de délais (s41), purge RGPD (s47), agrégats nocturnes (s49). `docs/choix.md` retient pg-boss pour les emails et laisse « cron ou worker » à trancher.

## Decision
Un process worker issu du même code (`src/worker.ts`, `pnpm worker`) avec pg-boss 12 : `work()` pour les files, `schedule()` pour les tâches planifiées. Le worker se connecte avec `coprosignal_worker` et démarre pg-boss avec `migrate: false`. Les queues sont déclarées dans `src/server/jobs/queues.ts` et créées par `pnpm db:migrate`, puisque créer une queue est du DDL. Un job est mis en file dans la transaction métier (`send(…, { db: fromDrizzle(tx, sql) })`) : pas de job sans écriture, pas d'écriture sans job. Le worker appelle les mêmes services métier, sous `withAgency`.

## Considered options
- Cron HTTP (Vercel Cron ou crontab qui appelle une route) — rejeté : la route serait exposée, sans file ni réessai, et la plateforme n'est pas choisie.
- Tâches dans le process web — rejeté : liées au cycle de vie des requêtes et au nombre d'instances.
- BullMQ et Redis — rejeté : un service en plus, et la mise en file ne serait plus transactionnelle avec Postgres.

## Consequences
L'hébergement doit faire tourner un process permanent (voir `docs/deployment.md`). Points ouverts : l'essai pg-boss avec le RLS (s63), et l'anti-doublon de l'envoi SMTP (ADR 009). Les tests pilotent le temps par une horloge simulée, jamais en attendant.
