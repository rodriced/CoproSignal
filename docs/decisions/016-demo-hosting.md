# ADR 016 — Hébergement de la phase démo : Vercel Hobby et Supabase Free, dans l'UE

- Status: accepted
- Date: 2026-12-13
- Scope: framing

## Context
Il faut une URL déployée pour chaque story livrée (critère du PRD), avec un budget nul. Le PRD n'impose l'UE et le sérieux commercial qu'en production réelle ; il n'impose rien aux environnements de démonstration. Aucun client ni pilote n'est en cours.

## Decision
Jusqu'au pilote, l'environnement déployé (la « production » de `/ztp-ship`) est :
- **Vercel Hobby** : application Next.js, région `cdg1` (Paris), déployée à chaque push sur `dev` ; aucune preview n'est construite (`ignoreCommand`).
- **Supabase Free**, région Paris (`eu-west-3`) : PostgreSQL 17 (ADR 015), Storage (bucket privé, ADR 018), pg_cron et pg_net (déclencheur des jobs, ADR 017). La Data API de Supabase est désactivée : l'application n'y passe jamais.
Avant le pilote, une nouvelle décision choisit la production réelle (VPS OVH, ou offres payantes Vercel Pro et Supabase Pro).

## Considered options
- VPS OVH dès maintenant — rejeté pour l'instant : payant, à provisionner et à exploiter avant d'avoir un client.
- Vercel avec un Postgres Neon et un stockage S3 séparé — rejeté : trois fournisseurs au lieu de deux, sans déclencheur de jobs intégré.

## Consequences
- L'offre Hobby de Vercel est réservée à un usage non commercial : **interdite dès qu'un client ou un pilote utilise la démo**.
- Le projet Supabase gratuit est mis en pause après une semaine sans activité et n'a pas de sauvegarde automatique ; base limitée à 0,5 Go. Les données de démo viennent du seed.
- Pas de worker permanent : les jobs passent par une route déclenchée chaque minute (ADR 017).
- Une requête vers une fonction Vercel est limitée à 4,5 Mo par défaut : l'envoi des photos (s02) devra en tenir compte.
