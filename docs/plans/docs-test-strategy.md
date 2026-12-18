---
validated: yes
track: chore
---
# Plan — Chore docs-test-strategy

Branch: `chore/docs-test-strategy`

## Goal
Remplir `.claude/rules/04-tests/strategie.md` (aujourd'hui un gabarit non suivi sur `dev`) avec la stratégie de tests validée par l'humain le 2026-12-18.

## Source
`/Users/rod/.claude/plans/lis-le-prd-docs-stories-md-hazy-metcalfe-of-3a63603e-c673-402a-b275-7a9610c9beaa.md` — sections 1, 2 et 3, reprises telles quelles, avec les recommandations acceptées :
- Lint = `pnpm exec lint-staged` (hook pre-commit) ; `pnpm lint` existe mais n'est pas déclaré au manifeste.
- Smoke test et Secret scan = « — » (non déclarés au manifeste ; le hook lance gitleaks : incohérence signalée).
- SMS < 30 s (s31 AC2) = test humain sur l'URL déployée.

## Done when
- La grille « Définition de fini » a 7 lignes (tests, typage, lint, build, E2E, smoke, scan de secrets), chacune avec la commande du manifeste ou « — » et son moment.
- « Règles à protéger » contient les 27 lignes P, 6 lignes C, 47 lignes R et 4 lignes E du plan source, chacune avec : si elle casse, couche, niveau, fichier de test, état (`existe` seulement pour R10, R47, E04).
- « Ce qu'on ne teste pas » contient les 11 lignes du plan source avec leur raison.
- « Données de test » et « Test humain » sont remplis (Postgres 17 via `compose.yaml`, `pnpm db:reset`, comptes du seed ; SMS < 30 s, push sur appareil, coupure réseau).
- Aucun placeholder `<…>` restant.

## Files
- `.claude/rules/04-tests/strategie.md` (créé dans la branche)
- `docs/plans/docs-test-strategy.md`

## Escalation check
- Code produit qui change de comportement : non
- Migration de schéma : non
- Autorisation : non (documentation de la stratégie, aucun code)
- Contrat d'API : non
- Règle métier : non
- Dépendance d'exécution ajoutée ou mise à jour : non

## Verification
`grep -c` des identifiants P/C/R/E et des lignes non testées contre les nombres de « Done when » ; `grep '<'` pour les placeholders ; relecture. Aucune suite de tests : rien d'exécutable ne change.

## Tasks (ordered)
1. [x] Écrire `.claude/rules/04-tests/strategie.md` depuis le plan source.
2. [x] Vérifier les comptes et l'absence de placeholder.
