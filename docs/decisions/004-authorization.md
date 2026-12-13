# ADR 004 — Autorisation : CASL dans la couche métier, RLS par cabinet en second filet

- Status: accepted
- Date: 2026-12-10
- Scope: framing

## Context
La visibilité d'un incident dépend du lieu et du lien avec l'incident (auteur, abonné, résident désigné), pas du rôle seul. L'isolation entre cabinets est exigée dès la première story. Une même règle doit servir au web et au MCP. Choix posé dans `docs/choix.md`.

## Decision
- **Règles :** RBAC limité au cabinet pour les actions, conditions sur les attributs et les relations pour la visibilité, déclarées avec CASL (`@casl/ability`) dans la couche métier. Une même règle donne `can()` pour une action et, avec `rulesToAST` et `@ucast/sql` (interpréteur Drizzle `@ucast/sql/drizzle-orm/v0.x`), le filtre SQL des listes. Le tableau « Qui le voit » vit uniquement dans CASL. Les paquets sont installés par s03.
- **Second filet :** RLS sur l'`agency_id` des tables métier uniquement. Chaque table métier est déclarée avec `.enableRLS()` et `agencyIsolationPolicy()` (`src/server/db/tenant.ts`), et une migration SQL personnalisée la passe en `FORCE ROW LEVEL SECURITY`. Le cabinet est posé à chaque transaction par `withAgency()` (`set_config('app.agency_id', …, true)`). Rôles d'exécution sans propriété ni BYPASSRLS : `coprosignal_app` (web), `coprosignal_worker` (worker), créés par `drizzle/0000_roles.sql`.

## Considered options
- ReBAC (OpenFGA, SpiceDB) — rejeté : un service en plus, une double écriture base et moteur, et le filtrage des listes est difficile.
- ABAC externe (Cerbos, OPA) — rejeté : un service en plus, et le filtrage SQL des listes n'est pas vérifié.
- Contrôle d'accès de Better Auth — rejeté : il n'a pas de conditions.
- RLS pour « qui le voit » — rejeté : la règle serait écrite deux fois (SQL et CASL).

## Consequences
Point ouvert, à traiter dans s03 : l'essai sur la règle la plus dure (partie commune d'immeuble : résidents de l'immeuble, auteur, abonnés). Si `@ucast/sql` ne traduit pas ces jointures, les prédicats sont écrits à la main pour cette règle, avec un nouvel ADR. Un oubli de `withAgency` ne renvoie rien (RLS) plutôt que les données d'un autre cabinet.
