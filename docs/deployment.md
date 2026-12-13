# Deployment — CoproSignal

> Defined once by /ztp-architect. Read by /ztp-ship after every merge. The commands quoted
> here are the ones in the "Project commands" block of AGENTS.local.md.

**État : non déployable.** L'hébergement est un point ouvert (ta décision du 2026-12-10) : tant qu'il le reste, `/ztp-ship` s'arrête après le merge.

## Environments

| Environment | URL / access point / registry | Deployed from | Configuration and secrets |
|---|---|---|---|
| production | point ouvert (UE requise) | `dev` (Target branch) | point ouvert ; les variables sont listées dans `.env.example`, et les valeurs ne vont jamais dans le dépôt |
| local | http://localhost:3000 (pour une story : port 3000 + numéro de la story) | arbre de travail | `.env.local` (ignoré par git), créé à partir de `.env.example` |

Ce que la plateforme doit fournir, quelle qu'elle soit (d'après les ADR) :
- un process Node.js 24 ou plus pour l'application web (`pnpm build`, puis `pnpm start`), et un process **permanent** pour le worker (`pnpm worker`) — ADR 008 ;
- PostgreSQL 18 dans l'UE, avec un rôle propriétaire qui a `CREATEROLE`, pour `pnpm db:migrate` — ADR 005 et 007 ;
- un disque persistant et sauvegardé pour `STORAGE_DIR` — ADR 010 (sinon, un pilote S3 et un nouvel ADR) ;
- le SMTP sortant vers `smtp-relay.brevo.com:587` — ADR 009.

## Deployment trigger
Point ouvert : il dépend de l'hébergement. Quelle que soit la plateforme, l'ordre des étapes est : `pnpm install --frozen-lockfile` → `pnpm build` → `pnpm db:migrate` (rôle propriétaire) → redémarrage du web et du worker.

## Smoke test
Une fois la production définie : `E2E_BASE_URL=<URL de production> pnpm exec playwright test e2e/smoke.spec.ts`. Il vérifie que la page d'accueil répond et que le manifeste PWA est servi. Chaque story qui ajoute un parcours central (connexion, signalement) l'étend.

## Rollback
Point ouvert : il dépend de l'hébergement (redéployer le commit ou l'image précédente).

What a rollback does NOT undo:
- **les migrations de schéma :** jamais annulées automatiquement ; une migration fautive se corrige par une nouvelle migration (on ne fait qu'avancer) ;
- **les données écrites** entre-temps (incidents, commentaires, fichiers) : elles restent ;
- **les emails envoyés** (Brevo) et, plus tard, les SMS et les notifications push : impossibles à rappeler ;
- **les jobs pg-boss** déjà en file : ils s'exécutent avec le code restauré ; vérifier que leur contenu est encore compris.

## Open points
- **Hébergement** (bloque tout déploiement) : commercial, dans l'UE, budget nul. Deux options :
  - un petit VPS OVH avec Docker Compose (application, worker, Postgres, disque) ; payant, prix non vérifié ;
  - Vercel : l'offre Hobby serait non commerciale (non vérifié) ; sans worker ni disque, il faut un Postgres, un stockage S3 et un worker externes.
- **Domaine**, et domaine d'envoi `mail.<domaine>` (SPF, DKIM, DMARC).
- **Gestion des secrets** de production (variables de la plateforme, fichiers sur le VPS…).
- **Création du compte super-admin** en production, sans seed ni mot de passe connu (procédure d'exploitation, voir s08).
- **Sauvegardes** de la base et de `STORAGE_DIR`.
