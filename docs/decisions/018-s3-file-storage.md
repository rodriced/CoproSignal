# ADR 018 — Pilote S3 de FileStorage (Supabase Storage)

- Status: accepted
- Date: 2026-12-13
- Scope: framing

## Context
L'ADR 010 stocke les fichiers sur disque, derrière l'interface `FileStorage`, et prévoit un pilote S3 si l'hébergement n'a pas de disque. Vercel n'en a pas (ADR 016).

## Decision
Complète l'ADR 010 : `S3Storage` (`src/server/storage/s3-storage.ts`, AWS SDK v3 `@aws-sdk/client-s3`, `forcePathStyle`) implémente `FileStorage` sur un bucket privé. Sur la démo, c'est l'API compatible S3 de Supabase Storage, avec des clés S3 dédiées. `createFileStorage()` choisit le pilote selon `STORAGE_DRIVER` (`disk` en local, `s3` en démo). La règle de l'ADR 010 ne change pas : aucune URL de lecture signée par le stockage, la lecture passe par une route de l'application, après la règle de visibilité.

## Considered options
- SDK `@supabase/supabase-js` — rejeté : lie le code à Supabase, alors que l'API S3 sert aussi chez OVH, Scaleway ou MinIO.
- Vercel Blob — rejeté : hors de l'UE garantie, et un fournisseur de plus.

## Consequences
Le pilote S3 n'a pas de test automatisé (pas de service S3 en local) : il est vérifié au premier déploiement de la démo, puis par s02. L'envoi direct du navigateur vers le bucket (URL d'upload signée) reste possible pour s02, si la limite de 4,5 Mo d'une requête Vercel le demande : écrire n'est pas lire.
