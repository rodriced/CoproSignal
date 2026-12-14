---
validated: yes
track: chore
---
# Plan — Chore rules-by-layer

Branch: `chore/rules-by-layer`

## Goal
Ranger `.claude/rules/` par couche avec un `RULES-INDEX.md` qui dit quelle règle lire et quand, et y ajouter les règles de code validées (structure, flux, qualité, patterns).

## Done when
- `.claude/rules/` ne contient à plat que `RULES-INDEX.md` ; 17 fichiers de règles sous `00-general/` (6), `01-presentation/` (4), `02-services/` (4), `03-data/` (3), `04-tests/` (1), chacun avec frontmatter `paths`, puces et ligne `Anchor:`.
- Chaque puce des 7 anciens fichiers (`app`, `db`, `features`, `jobs`, `storage`, `tests`, `ui`) se retrouve dans un nouveau fichier (aucune perte).
- Chaque règle validée S1–S6, F1–F5, Q1–Q5, P1–P4 apparaît dans exactement un fichier de règles.
- `RULES-INDEX.md` (sans `paths`) : tableau `Couche | Fichier | Lire quand…` couvrant les 17 fichiers, et 3 parcours types (page de lecture, formulaire, job).
- Tableau « Zone rules » d'`AGENTS.local.md` : 17 lignes aux nouveaux chemins + renvoi à `RULES-INDEX.md` ; « Project conventions » complété par les principes d'une ligne (S4, F2, Q1, Q5, P1).
- `AGENTS.md` réassemblé par `install.sh` ; plus aucun ancien chemin `.claude/rules/<nom>.md` hors `docs/plans/` et `.claude/commands/`.

## Files
- `.claude/rules/**` (déplacements via `git mv`, nouveaux fichiers, `RULES-INDEX.md`)
- `AGENTS.local.md`, `AGENTS.md` (réassemblé par `install.sh`, jamais édité à la main)
- `eslint.config.mjs` (commentaire ligne 41 seulement)
- `docs/foundation.md` (ligne 13 : liste des zones)
- `docs/plans/rules-by-layer.md`

## Escalation check
- Code produit qui change de comportement : non (aucun fichier sous `src/`).
- Migration de schéma : non.
- Autorisation : non (les règles décrivent CASL/RLS existants, rien ne change dans le code).
- Contrat d'API : non.
- Règle métier : non.
- Dépendance d'exécution ajoutée ou mise à jour : non (Conform, `server-only`, `next-intl` sont seulement mentionnés pour plus tard, avec ADR).

## Verification
- `install.sh --check` puis `install.sh` (depuis la racine du worktree) : les nouvelles conventions et le tableau atteignent `AGENTS.md`. Limite connue : `check_zone_rules` ne voit pas les sous-dossiers (seul `RULES-INDEX.md` est contrôlé).
- `pnpm lint` : seul un commentaire change dans `eslint.config.mjs`.
- `grep -rn "claude/rules/[a-z]*\.md"` hors `docs/plans/` et `.claude/commands/` : aucun ancien chemin.
- Script de comptage : 17 fichiers sous-dossiers, chacun avec `paths:` et `Anchor:`.

## Tasks (ordered)
1. [x] Créer les sous-dossiers et déplacer/découper les 7 fichiers existants (`git mv` quand un fichier garde son rôle).
2. [x] Écrire les nouveaux fichiers et compléter les existants avec S1–S6, F1–F5, Q1–Q5, P1–P4 (spec validée : /Users/rod/.claude/plans/propose-moi-des-r-gles-mets-dynamic-penguin-of-2c2bf0d1-aeb8-4531-bb43-e085c67afb44.md, sections Structure à Où les écrire).
3. [x] Écrire `RULES-INDEX.md`.
4. [x] Mettre à jour `AGENTS.local.md` (Zone rules + conventions), `eslint.config.mjs:41`, `docs/foundation.md`.
5. [x] Lancer `install.sh`, puis la vérification.
