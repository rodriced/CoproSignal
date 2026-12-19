# Rules index — which rule to read, and when

Nouvelle feature CRUD : lire d'abord `docs/reference/crud.md` (chaque couche, sa règle, un extrait).

Un fichier de règles se charge seul quand un fichier de ses `paths` est lu. Cet index sert à
le lire **avant** de créer un fichier qui n'existe pas encore (nouvelle page, nouvelle feature,
nouvelle table) : aucun fichier correspondant n'a alors été lu, donc rien ne s'est chargé.

| Couche | Fichier | Lire quand… |
|---|---|---|
| général | `00-general/naming.md` | tu crées un fichier, un dossier de feature, une fonction de service, une action, un schéma d'entrée, ou tu importes depuis une autre feature |
| général | `00-general/errors.md` | un service refuse ou échoue ; une action, une page ou une route traduit une erreur |
| général | `00-general/logging.md` | tu écris un log, ou une story parle de journalisation / d'audit |
| général | `00-general/patterns.md` | tu ajoutes une dépendance externe, un état au niveau module, un singleton, une abstraction de repository |
| général | `00-general/i18n-format.md` | tu affiches un texte, un statut, une date ou un nombre ; tu stockes une date ou un statut |
| général | `00-general/lib.md` | tu écris un helper partagé dans `src/lib/` |
| présentation | `01-presentation/routes.md` | tu crées ou modifies une page, un layout, un route handler, un groupe de routes, ou tu touches au cache |
| présentation | `01-presentation/components.md` | tu écris un composant React, client ou serveur, ou tu affiches un `ActionResult` |
| présentation | `01-presentation/forms.md` | tu ajoutes un formulaire, un champ, une Server Action ou un schéma `*.input.ts` |
| présentation | `01-presentation/ui-shadcn.md` | tu ajoutes ou adaptes un composant shadcn/ui |
| services | `02-services/services.md` | tu écris une règle métier, un contrôle CASL, une transaction, une transition d'état (`*.rules.ts`) |
| services | `02-services/auth.md` | tu as besoin de l'acteur, de la session, des rôles |
| services | `02-services/jobs.md` | tu envoies un job, ajoutes une queue, un handler, un délai |
| services | `02-services/integrations.md` | tu appelles un service externe (email, API Adresse…) ou écris un template d'email |
| données | `03-data/db.md` | tu touches au client, aux rôles, à `withAgency`, à un repository ou à une migration |
| données | `03-data/schema.md` | tu ajoutes ou modifies une table |
| données | `03-data/storage.md` | tu stockes, sers ou supprimes un fichier |
| tests | `04-tests/tests.md` | tu écris un test, quel qu'il soit (nommage `AC<n> — …`, tests d'abord et figés, budget, commandes) — `**/*.test.ts`, `**/*.test.tsx`, `**/e2e/**` |
| tests | `04-tests/policy.md` | tu ajoutes un cas à la matrice des rôles — `**/src/server/auth/access-policy.test.ts`, `**/src/server/auth/ability*.ts` |
| tests | `04-tests/rules.md` | tu testes une fonction pure — `**/*.rules.test.ts`, `**/src/lib/**/*.test.ts`, `**/src/server/storage/signed-link.test.ts` |
| tests | `04-tests/services.md` | tu testes une règle métier d'un service, repository mocké — `**/*.service.test.ts` |
| tests | `04-tests/data.md` | tu testes une clause SQL sur Postgres — `**/*.repository.test.ts`, `**/src/server/db/**/*.test.ts` |
| tests | `04-tests/adapters.md` | tu testes une Server Action, un route handler, un outil MCP ou un handler de job — `**/*.actions.test.ts`, `**/src/app/**/route.test.ts`, `**/src/features/mcp/**/*.test.ts`, `**/src/server/jobs/**/*.test.ts` |
| tests | `04-tests/integrations.md` | tu testes une intégration externe ou son faux — `**/src/server/integrations/**/*.test.ts` |
| tests | `04-tests/e2e.md` | tu écris la spec end-to-end d'une story — `**/e2e/**` |

Combinaisons fréquentes : un champ de formulaire → `forms.md` + `services.md` ; une table →
`schema.md` + `db.md` ; une erreur affichée → `errors.md` + `components.md`.

## Parcours types

- **Nouvelle page de lecture** : `routes.md` (URL, groupe, page fine, lecture directe, cache)
  → `auth.md` (`requireActor()`) → `services.md` (service `list…`/`get…`, CASL) → `db.md`
  (repository sur le `tx`, ADR 020) → `components.md` → `i18n-format.md` (dates, statuts) →
  `errors.md` (`notFound()`) → `tests.md` + `services.md` / `data.md` de `04-tests/`.
- **Nouveau formulaire** : `forms.md` (`*.input.ts`, Conform, `ActionResult`) → `naming.md`
  (`<verbe><Nom>Action`) → `services.md` (revalidation Zod, CASL, `withAgency`) →
  `errors.md` (`toActionResult()`) → `components.md` (feuille `"use client"`) → `schema.md`
  si une table change → `tests.md` + `services.md` de `04-tests/`.
- **Nouveau job** : `jobs.md` (queue, envoi dans la transaction, handler → service,
  idempotence) → `services.md` (le service appelé par le handler) → `integrations.md` s'il
  envoie un email → `logging.md` (ids seulement) → `tests.md` (`now` injecté) + `adapters.md`
  et `data.md` de `04-tests/` (handler, idempotence).
