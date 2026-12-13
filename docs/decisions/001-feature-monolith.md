# ADR 001 — Monolithe full-stack Next.js organisé par feature

- Status: accepted
- Date: 2026-12-10
- Scope: framing

## Context
Le PRD veut une seule règle d'autorisation pour le web et le serveur MCP, toute la logique métier accessible hors du front web (futur client natif), un budget nul et un lancement local en une commande. Choix posé dans `docs/choix.md`.

## Decision
Un seul dépôt et une seule application Next.js, organisée par feature (`src/features/<feature>/`). Chaque feature a une couche métier (service) qui porte l'autorisation. Les pages, les Server Actions, les route handlers et le serveur MCP appellent ce service, sans réimplémenter de règle. Les tâches de fond tournent dans un process worker issu du même code (ADR 008).

## Considered options
- Front et API séparés — rejeté : deux déploiements, et presque chaque story changerait un contrat d'API.
- Microservices — rejeté : incompatible avec un budget nul, et l'isolation entre cabinets serait à refaire dans chaque service.

## Consequences
Un seul déploiement et une seule transaction par opération ; `/ztp-flow` reste utilisable. En contrepartie, la discipline des couches repose sur des conventions et sur les règles de zone, sans frontière réseau : une page ne parle jamais directement à la base.
