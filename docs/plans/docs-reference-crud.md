---
validated: yes
track: chore
---
# Plan — Chore docs-reference-crud

Branch: `chore/docs-reference-crud`

## Goal
Un CRUD de référence, de la route à la base, suivant les rules par couche, pour servir de modèle aux stories — sous forme de guide documenté (entité fictive `Note`), sans code produit.

## Done when
- `docs/reference/crud.md` existe, avec en tête le bandeau « Entité fictive, hors périmètre : ne pas créer. Copier la forme, pas le contenu. »
- Il contient 10 sections : arborescence, données, entrée, règles pures, service, action, pages, composants, tests, checklist (12 cases). Les sections 2 à 9 donnent chacune le chemin du fichier, un extrait TypeScript/SQL et le lien vers la ou les rules appliquées.
- Le service couvre `listNotes`, `getNote`, `createNote`, `updateNote`, `publishNote`, `deleteNote` ; la transition interdite lève `ConflictError` ; un refus CASL lève `NotFoundError`.
- Rules citées au moins une fois : naming, errors, patterns, i18n-format, routes, components, forms, services, auth, db, schema, tests. Les 6 autres (ui-shadcn, jobs, storage, integrations, logging, lib) listées en fin de guide « Pour aller plus loin ».
- Chaque symbole absent de `src/` porte une annotation `// lands with s01`, `// lands with s03`, `// ADR needed (Conform)` ou `// unverified: …`.
- Chaque symbole présenté comme existant (`withAgency`, `agencyIsolationPolicy`, `appDatabase`, `workerDatabase`, `serverEnv`, `Database`, `Transaction`) est trouvé dans `src/`.
- `.claude/rules/RULES-INDEX.md` renvoie au guide pour toute nouvelle feature CRUD.

## Files
- `docs/reference/crud.md` (nouveau)
- `.claude/rules/RULES-INDEX.md` (une ligne)
- `docs/plans/docs-reference-crud.md`

## Escalation check
- Code produit qui change de comportement : non (rien sous `src/`, `drizzle/`, `e2e/`).
- Migration de schéma : non (la migration est un extrait dans le guide, aucun fichier créé).
- Autorisation : non (règle CASL illustrée seulement).
- Contrat d'API : non.
- Règle métier : non (entité fictive, hors périmètre).
- Dépendance d'exécution : non (Conform cité comme futur, avec ADR).

## Verification
- Avant d'écrire les extraits : syntaxe vérifiée via Context7 pour Drizzle 0.45 (`pgTable`, `pgPolicy`, `enableRLS`), Next 16.5 (`revalidatePath`, `redirect`, `notFound`, Server Actions) et Conform (`@conform-to/zod/v4`).
- Grep des 7 symboles « existants » dans `src/` : tous trouvés.
- Grep des liens `.claude/rules/…` du guide : tous les fichiers existent.
- `pnpm prettier --check docs/reference/crud.md .claude/rules/RULES-INDEX.md`.
- Ni suite de tests, ni build : aucun code exécutable ne change.

## Tasks (ordered)
1. [x] Vérifier la syntaxe des API citées (Context7) et relire les rules de couche.
2. [x] Écrire `docs/reference/crud.md` (10 sections, annotations des symboles futurs).
3. [x] Ajouter le renvoi dans `RULES-INDEX.md`.
4. [x] Lancer la vérification et cocher le Done when.
