# ADR 012 — ESLint, Prettier et Zod

- Status: accepted
- Date: 2026-12-10
- Scope: framing

## Context
Plusieurs agents écrivent le code : formatage et règles doivent être mécaniques. Chaque entrée externe (formulaire, outil MCP, variable d'environnement) doit être validée côté serveur.

## Decision
ESLint 10 (`eslint-config-next` : core-web-vitals et typescript), plus `eslint-config-prettier` ; Prettier 3 (`printWidth` 110). Zod 4 pour valider les variables d'environnement (`src/server/env.ts`), les entrées des Server Actions, des route handlers et des outils MCP.

## Considered options
- Biome — rejeté : ne couvre pas toutes les règles propres à Next.js et à React d'`eslint-config-next`.
- Valibot, ArkType — rejeté : Zod est le plus répandu, et l'écosystème (Better Auth, SDK MCP) le parle déjà.

## Consequences
`eslint-config-next` 16.5.1 déclare des peer dependencies limitées à ESLint 9 (`eslint-plugin-react`, `-import`, `-jsx-a11y`) ; le lint passe avec ESLint 10. À surveiller lors des mises à jour.
