# Deployment — CoproSignal

> Defined once by /ztp-architect. Read by /ztp-ship after every merge. The commands quoted
> here are the ones in the "Project commands" block of AGENTS.local.md.

**Phase démo** (ADR 016) : Vercel Hobby et Supabase Free, dans l'UE, jusqu'au pilote. **État : non vérifié** tant que la mise en place ci-dessous n'est pas faite et que le premier déploiement n'a pas été contrôlé (voir les points ouverts).

## Environments

| Environment | URL / access point / registry | Deployed from | Configuration and secrets |
|---|---|---|---|
| production (démo) | URL Vercel du projet (point ouvert tant qu'il n'est pas créé) ; Supabase région Paris | `dev` (Target branch) | variables d'environnement du projet Vercel (environnement Production) ; le secret du tick est aussi dans Supabase Vault ; aucune valeur dans le dépôt |
| local | http://localhost:3000 (pour une story : port 3000 + numéro de la story) | arbre de travail | `.env.local` (ignoré par git), créé à partir de `.env.example` |

Aucune preview Vercel n'est construite (`ignoreCommand` de `vercel.json`) : une preview partagerait la base de démo.

### Mise en place, une seule fois (à faire par toi)
**Supabase**
1. Créer le projet : région **West EU (Paris)**, Postgres 17.
2. **Désactiver la Data API** (PostgREST) dans les réglages de l'API du projet. Bloquant : Supabase expose sinon le schéma `public` par HTTP avec la clé publique, et les tables de Better Auth n'ont pas de RLS.
3. Storage : créer un bucket **privé** `coprosignal-files`, puis générer une paire de clés S3 (Storage > S3) et noter l'endpoint et la région.
4. Noter trois chaînes de connexion : propriétaire (`postgres`, session pooler, port 5432) ; web, `coprosignal_app.<project-ref>` par le **transaction pooler** (port 6543) ; worker, `coprosignal_worker.<project-ref>` par le **session pooler** (port 5432). Les mots de passe des deux rôles d'exécution sont ceux que tu choisis : `pnpm db:migrate` les applique.

**Vercel**
1. Importer le dépôt GitHub ; Production Branch : `dev`. Le build vient de `vercel.json` (`pnpm vercel:build`, région `cdg1`).
2. Variables de l'environnement Production : `APP_URL`, `DATABASE_OWNER_URL`, `DATABASE_URL`, `WORKER_DATABASE_URL`, `SIGNED_LINK_SECRET`, `STORAGE_DRIVER=s3`, `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET=coprosignal-files`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `JOBS_TICK_SECRET` (`openssl rand -base64 32`, pour les deux secrets).

**Déclencheur des jobs** (après le premier déploiement), dans l'éditeur SQL de Supabase :
```sql
create extension if not exists pg_cron;
create extension if not exists pg_net;
select vault.create_secret('<JOBS_TICK_SECRET>', 'jobs_tick_secret');
select cron.schedule('coprosignal-jobs-tick', '* * * * *', $$
  select net.http_post(
    url := '<APP_URL>/api/jobs/tick',
    headers := jsonb_build_object('Authorization', 'Bearer ' ||
      (select decrypted_secret from vault.decrypted_secrets where name = 'jobs_tick_secret')),
    timeout_milliseconds := 55000
  );
$$);
```

## Deployment trigger
Automatique : un push sur `dev` (le merge d'une PR) déclenche le déploiement Vercel. Le build lance `pnpm db:migrate` (rôle propriétaire) **seulement** quand `VERCEL_ENV=production`, puis `pnpm build`. Une migration en échec fait échouer le build, et la version précédente reste en ligne.

## Smoke test
`E2E_BASE_URL=<APP_URL> pnpm exec playwright test e2e/smoke.spec.ts` : la page d'accueil répond et le manifeste PWA est servi. Puis le tick répond : `curl -s -X POST -H "Authorization: Bearer $JOBS_TICK_SECRET" <APP_URL>/api/jobs/tick` renvoie `{"processed":…,"failed":…,"timedOut":false}`. Chaque story qui ajoute un parcours central (connexion, signalement) étend le smoke test.

## Rollback
Dans Vercel, Deployments → le déploiement précédent → **Instant Rollback** (sur Hobby, peut-être limité au déploiement immédiatement précédent : non vérifié). Les variables d'environnement ne changent pas.

What a rollback does NOT undo:
- **les migrations de schéma :** jamais annulées ; le code restauré doit encore fonctionner avec le schéma migré, sinon une nouvelle migration corrige (on ne fait qu'avancer) ;
- **les données écrites** entre-temps (incidents, commentaires, fichiers dans le bucket) : elles restent ;
- **les emails envoyés** (Brevo) et, plus tard, les SMS et les notifications push : impossibles à rappeler ;
- **les jobs pg-boss** déjà en file : le prochain tick les exécute avec le code restauré ; vérifier que leur contenu est encore compris.

## Open points
- **Mise en place non faite :** projets Supabase et Vercel, variables, pg_cron (bloque le premier déploiement).
- **URL de la démo :** connue après la création du projet Vercel ; elle remplit `Smoke test` dans `AGENTS.local.md`.
- **Non vérifié :** choix de la région `cdg1` des fonctions sur Hobby ; utilisation des rôles personnalisés par le pooler Supabase (`<rôle>.<project-ref>`) ; pilote S3 face à Supabase Storage. Tout cela se vérifie au premier déploiement.
- **Planifications cron de pg-boss** non évaluées en démo (ADR 017) : à trancher dans s47 ou s49.
- **Limites de l'offre gratuite :** mise en pause après une semaine sans activité, pas de sauvegarde automatique, et Hobby interdit dès qu'un client utilise la démo.
- **Production réelle avant le pilote** (VPS OVH, ou Vercel Pro et Supabase Pro), domaine et domaine d'envoi `mail.<domaine>` (SPF, DKIM, DMARC), création du compte super-admin sans seed (s08), sauvegardes.
