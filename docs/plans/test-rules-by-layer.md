---
validated: yes
track: chore
---
# Plan — Chore test-rules-by-layer

Branch: `chore/test-rules-by-layer`

## Goal
Une règle de test par couche dans `.claude/rules/04-tests/`, avec l'option A décidée le 2026-12-19 : un service qui lit ou écrit passe par son repository, se teste repository mocké ; seul le repository (et la policy, qui produit du SQL) se teste sur Postgres.

## Done when
- `docs/decisions/020-repository-per-data-service.md` existe (format `templates/adr.md`, Status accepted, Scope framing). Son contexte répond à l'argument de l'ADR 014 (le filtre CASL vit dans la requête) : ce filtre est couvert par le test de policy et les tests de repository. L'ADR 014 passe `Status: superseded by 020`, rien d'autre ne change dans l'ADR 014.
- 8 fichiers sous `.claude/rules/04-tests/` (hors `strategie.md`) : `tests.md` (commun, réduit) et `policy.md`, `rules.md`, `services.md`, `data.md`, `adapters.md`, `integrations.md`, `e2e.md`. Chacun a un frontmatter `paths`, puis 4 parties : ce qu'on teste et comment ; ce qu'on n'y teste pas → quelle couche ; un exemple court ; une ligne `Anchor:`. Les exemples tirés du code citent `signed-link.test.ts`, `tick.test.ts` ou `smoke.spec.ts` ; les autres sont marqués « illustratif ».
- `tests.md` contient : nommage `AC<n> — …`, tests d'abord / figés, `Test budget: 25` (un cas d'`it.each` compte), une règle une couche, `now` injecté, Test focused `pnpm vitest run {files}`, `pnpm test`, `pnpm test:e2e`.
- `RULES-INDEX.md` et le tableau « Zone rules » d'`AGENTS.local.md` listent les 7 règles de couche avec les mêmes `paths`.
- Plus aucune mention de « repository à la demande » / « seulement si une requête est partagée » ni de « service testé sur le Postgres réel » dans : `AGENTS.local.md`, `docs/architecture.md`, `.claude/rules/02-services/services.md`, `03-data/db.md`, `00-general/patterns.md`, `00-general/naming.md`, `docs/reference/crud.md` (§2 et §9 réécrits : `notes.repository.ts` + test service repository mocké + test repository sur Postgres).
- `strategie.md` : chaque ligne R de niveau I sur un `*.service.test.ts` passe au niveau **S** (service, repository mocké), sauf les clauses SQL, qui passent en I sur un `*.repository.test.ts`. La légende des niveaux ajoute S. P01–P27 restent en I (la policy produit le SQL).
- `AGENTS.md` réassemblé par `install.sh` et contient les nouvelles conventions.

## Files
- `docs/decisions/020-repository-per-data-service.md` (nouveau), `docs/decisions/014-feature-layers.md` (ligne Status seulement)
- `.claude/rules/04-tests/{tests,policy,rules,services,data,adapters,integrations,e2e,strategie}.md`
- `.claude/rules/RULES-INDEX.md`, `.claude/rules/02-services/services.md`, `.claude/rules/03-data/db.md`, `.claude/rules/00-general/patterns.md`, `.claude/rules/00-general/naming.md`
- `AGENTS.local.md`, `AGENTS.md` (via `install.sh`), `docs/architecture.md`, `docs/reference/crud.md`
- `docs/plans/test-rules-by-layer.md`

## Escalation check
- Code produit qui change de comportement : non (aucune feature n'existe encore)
- Migration de schéma : non
- Autorisation : non (aucun code ; la règle « qui le voit » reste dans CASL)
- Contrat d'API : non
- Règle métier : non
- Dépendance d'exécution : non

## Verification
- `grep -rn` des formulations supprimées sur les fichiers de la liste : zéro résultat.
- Les `paths` de chaque règle sont identiques dans la règle, `RULES-INDEX.md` et `AGENTS.local.md` (comparaison à la main).
- `/Users/rod/Work/AI/MikeCodeur/zero-to-prod/install.sh --check` puis `install.sh` depuis la racine du worktree ; `git status` ne montre que les fichiers de la liste.
- `pnpm exec prettier --check` sur les `.md` touchés. Aucune suite : aucun code ne change.

## Tasks (ordered)
1. [x] Écrire l'ADR 020 et passer l'ADR 014 en superseded.
2. [x] Réécrire `tests.md` et écrire les 7 règles de couche.
3. [x] Mettre à jour `RULES-INDEX.md`, les règles services/db/patterns/naming, `architecture.md`, `crud.md`.
4. [x] Mettre à jour `AGENTS.local.md` (conventions + Zone rules), puis lancer `install.sh`.
5. [x] Mettre à jour la colonne Niveau de `strategie.md`.
6. [x] Vérifier (grep, paths, prettier, git status).
