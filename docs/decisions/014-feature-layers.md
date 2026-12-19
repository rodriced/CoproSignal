# ADR 014 — Couches d'une feature : service obligatoire, repository à la demande

- Status: superseded by 020
- Date: 2026-12-13
- Scope: framing

## Context
L'ADR 001 veut une couche métier qui porte l'autorisation, appelée par le web, le MCP et le worker. La première convention imposait trois couches à chaque feature (actions → service → repository). Or la règle la plus risquée du produit, « Qui le voit », passe par le filtre SQL produit par CASL : elle vit dans la requête, et un test du service avec un repository mocké resterait vert même si elle était cassée.

## Decision
- **Adaptateurs** (pages, route handlers, `<feature>.actions.ts`, outils MCP, handlers du worker) : ils parsent l'entrée, résolvent l'`Actor`, appellent le service et traduisent ses erreurs. Aucune règle, aucun accès à la base.
- **Service** (`<feature>.service.ts`, obligatoire) : validation Zod, contrôle CASL, `withAgency`, et les requêtes Drizzle sur le `tx`.
- **Repository** (`<feature>.repository.ts`, à la demande) : seulement pour une requête partagée par plusieurs services, ou qui dépasse quelques lignes (jointures du filtre CASL, agrégats). Il reçoit le `tx` et n'ouvre jamais de transaction.
- Les tests du service tournent sur le Postgres local avec le rôle `coprosignal_app` ; seuls les tests des adaptateurs mockent le service.

## Considered options
- Trois couches strictes partout — rejeté : un repository qui ne fait que transmettre pour les features simples (s13, s45), et des tests de service mockés sur le filtre de visibilité.
- Une tranche par cas d'usage (un fichier par cas d'usage, plus un `policies.ts` par feature) — rejeté : du code dupliqué entre cas d'usage, et une autorisation plus facile à contourner hors de `policies.ts`.

## Consequences
Les tests de service ont besoin de Postgres en local (`compose.yaml`). Le critère « partagée ou complexe » se juge en revue : une requête copiée dans deux services doit passer dans un repository.
