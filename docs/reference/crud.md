# CRUD de référence — de la route à la base

Une nouvelle feature CRUD copie la forme de `Note`, un CRUD réel et testé, gardé dans `dev`
comme modèle ([ADR 021](../decisions/021-reference-crud.md)). Ce guide dit, couche par couche,
quel fichier lire et quelle règle de `.claude/rules/` il applique, dans l'ordre où une story
les écrit. Le code fait foi : ici ne reste que ce qu'il ne dit pas.

`Note` : `title`, `body`, `status` (`draft` → `published` → `archived`), `authorId`,
horodatages. Elle se crée, se liste et se lit ; publier, archiver, modifier et supprimer ne sont
pas implémentés (voir « Ce qui manque encore à la référence »).

**Fermée hors des tests.** `/notes` répond 404 tant que `REFERENCE_CRUD_ENABLED` n'est pas
`true` ; seul `.env.test` l'ouvre. L'acteur est un bouchon (l'auteur du seed) jusqu'à s01.
Ces deux points sont propres à la référence : une vraie feature n'a ni drapeau ni bouchon.

## 1. Arborescence

Règle : [naming](../../.claude/rules/00-general/naming.md).

| Fichier | Rôle |
|---|---|
| [`notes.schema.ts`](../../src/features/notes/notes.schema.ts) | table + enum, réexportée dans [`src/server/db/schema.ts`](../../src/server/db/schema.ts) |
| [`notes.input.ts`](../../src/features/notes/notes.input.ts) | schémas Zod des entrées (isomorphe) |
| [`notes.rules.ts`](../../src/features/notes/notes.rules.ts) + test | transitions de statut, pures |
| [`notes.repository.ts`](../../src/features/notes/notes.repository.ts) + test | requêtes Drizzle sur le `tx` (ADR 020) |
| [`notes.service.ts`](../../src/features/notes/notes.service.ts) + test | `listNotes`, `getNote`, `createNote` |
| [`notes.actions.ts`](../../src/features/notes/notes.actions.ts) | `createNoteAction` |
| [`components/`](../../src/features/notes/components/) | `note-list.tsx`, `note-detail.tsx` (serveur), `note-form.tsx` (`"use client"`), `note-status.ts` |
| [`src/app/(app)/notes/`](../../src/app/(app)/notes/) | `page.tsx` (`/notes`), `new/page.tsx`, `[noteId]/page.tsx` |
| [`drizzle/0001_jittery_thanos.sql`](../../drizzle/0001_jittery_thanos.sql) | généré par `pnpm db:generate` |
| [`drizzle/0002_notes-force-rls.sql`](../../drizzle/0002_notes-force-rls.sql) | `pnpm drizzle-kit generate --custom --name=notes-force-rls` |
| [`e2e/crud-reference.spec.ts`](../../e2e/crud-reference.spec.ts) | le seul end-to-end |

Socle partagé posé par la référence : [`src/server/errors.ts`](../../src/server/errors.ts)
(erreurs typées, `ActionResult`, `toActionResult`), [`src/lib/format.ts`](../../src/lib/format.ts)
(dates en `fr-FR`, `Europe/Paris`), [`src/server/auth/actor.ts`](../../src/server/auth/actor.ts)
(`Actor`, `requireActor()` bouchon).

## 2. Données — schéma, migrations, repository

Règles : [schema](../../.claude/rules/03-data/schema.md), [db](../../.claude/rules/03-data/db.md).

- La table porte `agency_id uuid not null`, `.enableRLS()` et `agencyIsolationPolicy("notes")` ;
  la migration générée contient la politique, la migration personnalisée le
  `FORCE ROW LEVEL SECURITY` que drizzle-kit ne sait pas écrire.
- Aucun `GRANT` : `drizzle/0000_roles.sql` donne déjà par défaut `SELECT, INSERT, UPDATE,
  DELETE` aux deux rôles d'exécution sur toute nouvelle table.
- Pas de clé étrangère vers `agencies` ni `users` : ces tables arrivent avec s01. Une feature
  écrite après s01 les déclare.
- Une migration commitée sur `dev` ne se modifie plus : une correction est une nouvelle migration.
- Le repository n'a aucun filtre de cabinet : c'est la RLS, via `withAgency`, qui le porte.
  Après s03, une requête de liste reçoit le filtre CASL du service en paramètre
  (`where(visible)`), sans jamais l'écrire elle-même.

## 3. Entrée et règles pures

Règles : [forms](../../.claude/rules/01-presentation/forms.md),
[services](../../.claude/rules/02-services/services.md).

- `notes.input.ts` n'a aucun message français : les codes Zod (`too_small`…) sont traduits par
  `toActionResult()`.
- `notes.rules.ts` n'importe rien de serveur : un composant client peut en importer le type
  `NoteStatus`. Le service l'appellera pour publier ou archiver (`ConflictError` si
  `canTransition` refuse).

## 4. Service

Règles : [services](../../.claude/rules/02-services/services.md),
[errors](../../.claude/rules/00-general/errors.md), [db](../../.claude/rules/03-data/db.md).

- Signature `(ctx: { db, actor }, input)`, plus `now: Date` dès qu'une règle dépend du temps ;
  `new Date()` se lit à l'entrée (action, handler), jamais dans le service.
- Ordre : Zod → (CASL, à partir de s03) → `withAgency(ctx.db, ctx.actor.agencyId, tx => …)` →
  repository sur ce `tx`. Aucune requête Drizzle dans le service.
- Le service fixe ce que le client ne choisit pas : `status: "draft"`, `authorId` et `agencyId`
  viennent de l'acteur, jamais de l'entrée.
- Il lève des **codes** (`note.not_found`, `validation.invalid`), jamais une phrase. Invisible =
  introuvable : avec CASL, un refus de lecture lève le même `NotFoundError` qu'une ligne absente.
- `import "server-only"` n'est pas mis : le paquet n'est pas installé, et l'ajouter est une
  dépendance (ADR). La règle [services](../../.claude/rules/02-services/services.md) le garde
  « non vérifié ».

## 5. Action

Règles : [forms](../../.claude/rules/01-presentation/forms.md),
[auth](../../.claude/rules/02-services/auth.md),
[errors](../../.claude/rules/00-general/errors.md).

- Re-résout l'acteur (`requireActor()`), passe `{ db: appDatabase(), actor }`, traduit l'erreur
  par `toActionResult()` ; une erreur inconnue est relancée vers `error.tsx`.
- `revalidatePath` et `redirect` **hors** du `try` : `redirect` lève `NEXT_REDIRECT`.
- Sans Conform, l'action lit le `FormData` en chaînes et laisse le service valider. L'ADR
  Conform tranchera comment `lastResult` et `ActionResult` se rejoignent.

## 6. Pages

Règles : [routes](../../.claude/rules/01-presentation/routes.md),
[components](../../.claude/rules/01-presentation/components.md).

- Page fine : acteur → service → composant. La lecture vit dans un composant `async` sous
  `<Suspense>` ; la page elle-même n'est pas `async` (`cacheComponents`).
- `params` est une donnée de requête : passé tel quel et attendu sous la frontière `Suspense`.
- Jamais `"use cache"` : les données dépendent de l'acteur et du cabinet.
- `NotFoundError` → `notFound()`. Un `notFound()` appelé sous `Suspense` rend la page 404 mais
  le statut HTTP reste 200 (le shell est déjà parti) ; seul un appel pendant le prérendu du
  build donne un vrai 404 — c'est pourquoi le drapeau de la référence est lu en haut de page.

## 7. Composants

Règles : [components](../../.claude/rules/01-presentation/components.md),
[i18n-format](../../.claude/rules/00-general/i18n-format.md).

- `"use client"` sur `note-form.tsx` seulement ; il n'importe que l'action, rien de
  `@/server/*` à l'exécution.
- Statuts via `noteStatusLabel`, dates via `formatDateTime` : jamais de `toLocaleString()`.
- `<input>`/`<textarea>` bruts : les composants shadcn `input`, `textarea`, `label` ne sont pas
  installés (`pnpm dlx shadcn@latest add input textarea label`, à la story qui en a besoin).
- `data-testid` sur ce que l'end-to-end lit ou remplit (`note-row-<id>`, `note-title`,
  `note-status`, `note-title-input`, `note-body-input`, `note-submit`) : un changement de
  libellé ne casse pas la spec.

## 8. Tests

Règles : [tests](../../.claude/rules/04-tests/tests.md),
[rules](../../.claude/rules/04-tests/rules.md),
[services](../../.claude/rules/04-tests/services.md),
[data](../../.claude/rules/04-tests/data.md), [e2e](../../.claude/rules/04-tests/e2e.md).
Un test par critère, nommé `AC<n> — …`, à la couche où vit la règle.

| AC | Fichier | Ce qu'il prouve, et pourquoi à cette couche |
|---|---|---|
| AC3 | [`notes.rules.test.ts`](../../src/features/notes/notes.rules.test.ts) | transitions légales + un refus représentatif, jamais toutes les paires |
| AC1, AC4 | [`notes.service.test.ts`](../../src/features/notes/notes.service.test.ts) | ce que le service demande au repository (mocké), et qu'un refus n'écrit rien |
| AC5 | [`notes.repository.test.ts`](../../src/features/notes/notes.repository.test.ts) | la RLS cache la ligne d'un autre cabinet, par id et en liste ; contrôle positif dans son propre cabinet |
| AC2 | [`e2e/crud-reference.spec.ts`](../../e2e/crud-reference.spec.ts) | créée par le formulaire, retrouvée après rechargement (URL atteinte, ligne relue) |

- Le mock de `@/server/db/tenant` garde le module réel (`importOriginal`) et ne remplace que
  `withAgency` : le schéma, importé par le repository, a besoin d'`agencyIsolationPolicy`.
- Le test de repository tourne sur `coprosignal_test` (rôle `coprosignal_app`), un `agencyId`
  aléatoire par test, sans nettoyage. Le contrôle positif empêche qu'un insert raté passe pour
  la RLS.
- L'end-to-end démarre lui-même l'app : `playwright.config.ts` charge `.env.test`, build et
  sert sur le port 3900, base `coprosignal_test`. Avant : `pnpm test:db:reset`.
- Pas de test de composant ni d'action : ni l'un ni l'autre ne porte de logique testée nulle
  part ailleurs ; l'écran est couvert par l'end-to-end et le `UI check`.

## 9. Ce qui manque encore à la référence

| Quand | Ce qui change |
|---|---|
| s01 | `requireActor()` lit la session Better Auth ; clés étrangères vers `agencies` et `users` ; l'end-to-end se connecte avec un compte du seed |
| s03 | CASL : `defineAbilityFor(actor)`, `ability.cannot(...)` → `NotFoundError`, filtre de liste passé au repository ; matrice dans `access-policy.test.ts` seulement |
| ADR Conform | `useForm` + `parseWithZod` dans le formulaire et l'action |
| une story qui publie ou modifie | service `publishNote(ctx, input, now)` : `selectNoteForUpdate`, `canTransition`, `updateNoteById` sur le même `tx` |

## 10. Checklist d'une story CRUD

- [ ] Table dans `<feature>.schema.ts` : `agency_id uuid not null`, `.enableRLS()`, `agencyIsolationPolicy("<table>")`
- [ ] Migration générée (`pnpm db:generate`) + migration personnalisée `FORCE ROW LEVEL SECURITY`
- [ ] Schéma réexporté dans `src/server/db/schema.ts`
- [ ] Schémas d'entrée `<x>InputSchema` dans `<feature>.input.ts`, sans texte français
- [ ] Transitions et délais dans `<feature>.rules.ts`, pur, testé seul
- [ ] Repository `<feature>.repository.ts` : toutes les requêtes, sur le `tx` reçu, sans transaction ni règle métier (ADR 020)
- [ ] Service `(ctx: { db, actor }, input)` (+ `now`) : Zod → CASL → `withAgency` → repository, codes d'erreur
- [ ] Règle « qui le voit » dans CASL seulement ; refus = `NotFoundError`
- [ ] Server Action `<verbe><Nom>Action` : `requireActor()`, `appDatabase()`, `ActionResult`, `revalidatePath` / `redirect` hors `try`
- [ ] Page fine sous `src/app/(app)/`, lecture sous `<Suspense>`, `notFound()`, jamais `"use cache"` sur des données du cabinet
- [ ] Composants : `"use client"` sur la feuille seulement, statuts et dates via un libellé et `src/lib/format.ts`
- [ ] Tests : `AC<n> — …`, règles pures, service repository mocké, repository sur Postgres réel avec deux cabinets, un seul end-to-end
- [ ] Nouvelle variable → schéma de `serverEnv()` + `.env.example` ; nouvelle dépendance → ADR

## Pour aller plus loin

- [ui-shadcn](../../.claude/rules/01-presentation/ui-shadcn.md) — ajouter ou adapter un composant shadcn/ui.
- [jobs](../../.claude/rules/02-services/jobs.md) — envoyer un job dans la transaction, handler → service avec `workerDatabase()`.
- [storage](../../.claude/rules/03-data/storage.md) — une pièce jointe passe par `FileStorage`.
- [integrations](../../.claude/rules/02-services/integrations.md) — email, API externe : interface, fabrique, faux.
- [logging](../../.claude/rules/00-general/logging.md) — `src/server/logger.ts`, ids seulement (arrive avec la première story qui journalise).
- [lib](../../.claude/rules/00-general/lib.md) — helpers purs et isomorphes dans `src/lib/`.
