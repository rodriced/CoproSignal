# ADR 002 — Next.js, TypeScript, Tailwind et shadcn/ui

- Status: accepted
- Date: 2026-12-10
- Scope: framing

## Context
PWA : mobile pour les résidents et les artisans, desktop pour les gestionnaires. Tu connais TypeScript et React. La stack souhaitée est Next.js avec les composants shadcn, sans boilerplate.

## Decision
Next.js 16.5 (App Router, généré par `create-next-app`), React 19, TypeScript en mode strict, Tailwind CSS 4, shadcn/ui initialisé avec ses valeurs par défaut (style `base-nova`, primitives Base UI, icônes lucide, utilitaire `cn`). PWA limitée pour l'instant au manifeste `src/app/manifest.ts` ; le service worker arrive avec le push (s36). Le thème visuel relève de `/ztp-design-system`.

## Considered options
- Remix / React Router, ou Vite + une API séparée — rejeté : stack souhaitée Next.js, et front/API séparés sont écartés (ADR 001).
- shadcn sur primitives Radix — rejeté : ce n'est plus le défaut de l'outil, et rien dans le PRD ne justifie de s'en écarter.
- Bibliothèque de composants clé en main (MUI, Mantine) — rejeté : shadcn est demandé, et son code vit dans le dépôt.

## Consequences
`next lint` n'existe plus : le lint passe par l'ESLint CLI (ADR 012). Le build récupère les polices Google au moment du build : il faut un accès réseau en CI.
