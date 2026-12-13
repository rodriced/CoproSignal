# ADR 010 — Stockage privé des fichiers sur disque, liens signés

- Status: accepted
- Date: 2026-12-10
- Scope: framing

## Context
Le PRD interdit de servir un fichier par une URL publique. Les photos peuvent montrer l'intérieur d'un logement (RGPD). Le budget est nul et l'hébergement n'est pas choisi.

## Decision
- Une interface `FileStorage` (`src/server/storage/file-storage.ts`) avec un pilote disque, `LocalDiskStorage`, dans `STORAGE_DIR`, hors de `public/` et ignoré par git.
- Un fichier n'est servi que par une route de l'application, après la règle de visibilité (CASL, ADR 004).
- Les liens temporaires sont signés en HMAC-SHA256 avec une expiration (`signed-link.ts`, `SIGNED_LINK_SECRET`). La signature prouve seulement que le lien vient de l'application et qu'il n'a pas expiré : la route vérifie à nouveau les droits.

## Considered options
- Stockage objet S3 (OVH, Scaleway, MinIO, Garage) avec des URL pré-signées — rejeté pour l'instant : un service en plus en local, payant en production, et une URL pré-signée sert le fichier sans repasser par la règle de visibilité.
- Fichiers en base (bytea) — rejeté : base plus lourde et sauvegardes plus lentes.

## Consequences
L'hébergement doit fournir un disque persistant et sauvegardé. Si l'hébergement retenu n'en a pas (Vercel, par exemple), un pilote S3 implémente la même interface, avec un nouvel ADR. Le scan antivirus cité par le brief n'est pas un critère du PRD : c'est un point ouvert.
