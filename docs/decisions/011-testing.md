# ADR 011 — Vitest et Playwright

- Status: accepted
- Date: 2026-12-10
- Scope: framing

## Context
La doctrine de test demande des tests au niveau où vit la règle : service, persistance sur une vraie base, bout en bout. Le PRD exige des tests automatisés pour chaque ligne du tableau « Qui le voit » et pour l'isolation entre cabinets.

## Decision
Vitest 5 pour les tests unitaires et d'intégration (`src/**/*.test.ts`, à côté du code), sur un vrai PostgreSQL pour la persistance et le RLS. Playwright pour le bout en bout (`e2e/`), sur chromium, contre un build de production servi sur le port de la story ; `E2E_BASE_URL` le pointe sur une URL déployée pour le smoke test.

## Considered options
- Jest — rejeté : configuration ESM et TypeScript plus lourde, plus lent.
- Cypress — rejeté : plus lent, et un seul onglet par test complique les scénarios à plusieurs acteurs (résident, gestionnaire).
- PGlite ou base mockée pour la persistance — rejeté : ni les rôles ni le RLS ne seraient testés comme en production.

## Consequences
Les tests de persistance ont besoin de Postgres en local (`compose.yaml`).
