# ADR 021 — Un CRUD de référence `Note` vivant dans `dev`, hors périmètre du PRD

- Status: accepted
- Date: 2026-12-19
- Scope: framing (chore crud-reference)

## Context
`docs/reference/crud.md` montrait chaque couche d'un CRUD sur une entité inventée, `Note`, avec
des extraits jamais exécutés : des lignes `// unverified`, des symboles à venir (`requireActor`,
`errors.ts`, `format.ts`), aucune preuve que la chaîne page → action → service → repository →
RLS tienne de bout en bout. Un agent qui copie ces extraits copie aussi leurs erreurs possibles.
Le PRD ne demande pas de notes ; la première story qui écrit une table (s01) arrive avec
Better Auth, CASL et le seed des comptes, trop de choses à la fois pour servir de modèle.

## Decision
- `Note` est implémentée pour de vrai dans `src/features/notes/` et `src/app/(app)/notes/`, avec
  ses migrations, ses tests (AC1–AC5) et une spec end-to-end, et reste dans `dev` comme
  référence exécutée. Exception assumée au périmètre du PRD, décidée par l'humain le 2026-12-19.
- Fermée par défaut : `REFERENCE_CRUD_ENABLED` (booléen, `false` par défaut, lu par
  `referenceCrudEnabled()` dans `src/server/env.ts`). Les trois pages appellent `notFound()`
  quand il est faux, et l'action refuse. Seul `.env.test` le met à `true`.
- Le drapeau est lu au rendu de la page pendant que `next build` la prérend : avec Cache
  Components, c'est le seul moment où `notFound()` répond un vrai statut 404 (après l'envoi du
  shell, le statut reste 200). Il est donc lu seul, sans exiger le reste de l'environnement au
  build.
- Acteur bouchon : `requireActor()` (`src/server/auth/actor.ts`) rend toujours l'auteur et le
  cabinet fixes exportés par `src/server/db/seed.ts`, sans session ni rôle. s01 remplace son
  corps par la session Better Auth ; la signature et ses appelants restent.
- Pas de CASL (s03) ni de Conform (dépendance, ADR à venir) : la seule règle d'accès est la RLS
  par cabinet ; la seule validation, le schéma Zod revalidé par le service.

## Considered options
- Garder le guide en extraits non exécutés — rejeté : rien ne vérifie qu'ils compilent ni que
  la RLS cache bien une ligne d'un autre cabinet.
- Une base dédiée au CRUD de référence — rejeté : `coprosignal_test` et `.env.test` existent
  déjà pour les tests ; une base de plus est un environnement de plus à migrer et à oublier.
- Attendre s01 pour poser la référence — rejeté : s01 mêle authentification, tables métier et
  seed ; la référence doit précéder les stories qui la copient.
- Supprimer `notes` à l'arrivée de s01 — non tranché ici : la référence reste tant qu'elle sert
  de modèle ; son retrait sera un chore.

## Consequences
- Le guide pointe vers des fichiers qui compilent et dont les tests tournent dans `pnpm test`.
- Une table `notes` existe en production, vide et inaccessible (404) tant que le drapeau n'y est
  pas mis.
- Un build fait avec le drapeau à `true` sert `/notes` même si le serveur démarre sans : le
  drapeau du build fait foi (sur Vercel, build et exécution partagent les variables).
- Le bouchon d'acteur donne à quiconque atteint `/notes` l'identité de l'auteur du seed : il ne
  doit jamais être ouvert hors des tests. s01 le supprime.
- `notes.agency_id` et `notes.author_id` n'ont pas de clé étrangère : `agencies` et `users`
  arrivent avec s01, qui les ajoutera par une nouvelle migration.
