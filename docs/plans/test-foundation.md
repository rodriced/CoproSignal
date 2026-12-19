---
validated: yes
track: chore
---
# Plan — Chore test-foundation

Branch: `chore/test-foundation`

## Goal
Poser le socle de tests en deux niveaux (unitaire sans base ni réseau, intégration sur la couche
données contre un vrai PostgreSQL 17 local), avec base de test décrite dans un fichier versionné,
seed déterministe, commande de reset et une commande par niveau dans le manifeste.

Décisions humaines (2026-12-19) : l'exemple unitaire de service et les deux comptes fictifs du
seed sont reportés à s01 (aucun service ni table utilisateurs n'existe) ; `.env.test` est versionné.

## Done when
- `pnpm test:db:reset` recrée `coprosignal_test` sur le Postgres local de `compose.yaml`, applique
  les migrations puis lance le seed, et refuse un hôte non local ou une base sans suffixe `_test`.
- `pnpm test:unit` passe et exécute exactement les 2 fichiers existants (`tick`, `signed-link`),
  aucun fichier d'intégration.
- `pnpm test:integration` passe et exécute `src/server/db/tenant.repository.test.ts`, qui appelle
  `withAgency` + `readAgencyScope` sous le rôle `coprosignal_app` (`DATABASE_URL` de `.env.test`)
  et prouve : le cabinet est posé dans la transaction ; hors transaction, il est vide. Aucune
  requête SQL écrite dans le test.
- Le test d'intégration devient rouge si `withAgency` ne pose plus le paramètre (vérifié une fois
  en neutralisant `set_config`, puis restauré).
- `pnpm vitest run src/server/db/tenant.repository.test.ts` lance ce seul fichier dans le projet
  `integration`.
- `seed.ts` documenté déterministe (UUID fixes, ni horloge ni aléa) et réexécutable ; vide jusqu'à s01.
- `AGENTS.local.md` › Project commands porte `Test unit`, `Test integration`, `Test reset`,
  `Test focused: pnpm vitest run {files}` ; `strategie.md` › Données de test cite `coprosignal_test`
  et `pnpm test:db:reset`.

## Files
- `vitest.config.ts` — `test.projects` `unit` / `integration`, intégration sans parallélisme de fichiers.
- `src/server/db/test-setup.ts` — globalSetup intégration : charge `.env.test`, garde-fou local + `_test`.
- `src/server/db/tenant.repository.ts` — `readAgencyScope(tx)`.
- `src/server/db/tenant.repository.test.ts`
- `src/server/db/seed.ts` — commentaire de déterminisme.
- `.env.test` — valeurs locales uniquement, base `coprosignal_test`.
- `compose.yaml` — commentaire décrivant la base de test.
- `scripts/db-reset.ts` — option de garde-fou `_test` si nécessaire.
- `package.json` — scripts `test:unit`, `test:integration`, `test:db:reset`.
- `AGENTS.local.md`, `.claude/rules/04-tests/strategie.md`, `docs/plans/test-foundation.md`.

## Escalation check
- Code produit qui change un comportement : non (`readAgencyScope` n'a aucun appelant produit).
- Migration de schéma : non. Autorisation : non (lecture seule du périmètre existant).
- Contrat d'API : non. Règle métier : non. Dépendance d'exécution ajoutée : non (Vitest, Drizzle, `pg`, `tsx` déjà présents).

## Verification
Une fois chacun : `pnpm test:db:reset`, `pnpm test:unit`, `pnpm test:integration`,
`pnpm vitest run src/server/db/tenant.repository.test.ts`, la neutralisation ponctuelle,
`pnpm typecheck`, `pnpm lint`. Pas d'E2E ni de build : ni route ni packaging touchés.
Prérequis : Postgres local démarré (`pnpm services:up`).

## Tasks (ordered)
1. [x] `.env.test` + commentaire `compose.yaml` ; garde-fou `_test` (reset et globalSetup).
2. [x] Scripts `test:db:reset`, `test:unit`, `test:integration` ; vérifier quel fichier d'env l'emporte quand `.env.local` existe aussi.
3. [x] `vitest.config.ts` en deux projets + `test-setup.ts`.
4. [x] `tenant.repository.ts` + test d'intégration ; neutralisation ponctuelle.
5. [x] `seed.ts` déterministe documenté.
6. [x] `AGENTS.local.md` + `strategie.md` ; rappeler de relancer `install.sh`.
7. [x] Vérification ci-dessus, enregistrée dans `docs/verif/test-foundation.md`.
