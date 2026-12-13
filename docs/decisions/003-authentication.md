# ADR 003 — Better Auth dans l'application

- Status: accepted
- Date: 2026-12-10
- Scope: framing

## Context
Le PRD demande l'inscription par code d'immeuble, la 2FA TOTP pour le personnel, le lien magique, la réinitialisation par email, et un fournisseur OAuth pour le MCP. Un futur client natif ne doit pas dépendre d'un cookie de session (s01). Choix posé dans `docs/choix.md`.

## Decision
Better Auth, intégré à l'application Next.js, avec son adaptateur Drizzle (compatible `drizzle-orm ^0.45.2`). Il est installé et configuré par s01, la première story à s'en servir. Les plugins s'ajoutent dans les stories qui en ont besoin : 2FA (s07), lien magique (s25), `@better-auth/mcp` comme serveur d'autorisation OAuth 2.1 pour le MCP (s50). Pour le client natif : le web utilise le cookie de session ; un client non web utilisera le plugin `bearer`, ajouté le jour où ce client existe. La couche métier reçoit un `Actor` (utilisateur, cabinet, rôles), jamais un cookie ni une requête.

## Considered options
- IdP auto-hébergé (Keycloak, Zitadel) — rejeté : un service lourd en plus, et l'inscription par code d'immeuble s'y prête mal.
- Auth.js — rejeté : à ma connaissance, ni la 2FA TOTP ni un fournisseur OAuth pour le MCP ne sont intégrés (non vérifié en détail).

## Consequences
Les tables d'authentification arrivent par une migration de s01. Le contrôle d'accès de Better Auth n'a pas de conditions : l'autorisation est confiée à CASL (ADR 004).
