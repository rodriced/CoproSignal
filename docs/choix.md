## Architecture
Choix : monolithe full-stack Next.js, organisé par feature. Chaque feature a une couche métier qui porte l'autorisation ; pages, Server Actions et MCP l'appellent sans réimplémenter de règle.
Tâches de fond (s20, s37, s47, s49, s63) : depuis le même code, par cron ou worker, à trancher par /ztp-architect.
Raison : une seule règle d'autorisation pour le web et le MCP, une transaction par opération, un seul déploiement pour mes agents, /ztp-flow reste utilisable.
Options écartées :
- front + API séparés : deux déploiements, presque chaque story change un contrat d'API ;
- microservices : incompatibles avec un budget nul, isolation à répéter dans chaque service.
Point ouvert : hébergement commercial, gratuit et dans l'UE ; l'offre gratuite de Vercel serait non commerciale (non vérifié).

## Authentification
Choix : Better Auth dans l'application Next.js (sessions, 2FA TOTP, lien magique, fournisseur OAuth pour le MCP).
Raison : couvre les besoins du PRD par plugins, sans service en plus ; budget nul et lancement en une commande préservés.
Option écartée : IdP auto-hébergé (Keycloak, Zitadel) : service lourd en plus, inscription par code d'immeuble mal adaptée.

## Autorisation
Choix : RBAC limité au cabinet pour les actions, conditions sur attributs et relations pour la visibilité, déclarées avec CASL dans la couche métier. Une même règle donne le contrôle d'une action (`can()`) et le filtre SQL des listes. À valider par un essai sur la règle la plus dure (partie commune d'immeuble : résidents de l'immeuble, auteur, abonnés) ; si les jointures ne passent pas, prédicats écrits à la main.
Second filet (si Postgres) : RLS sur l'`agency_id` des tables métier uniquement, en `FORCE ROW LEVEL SECURITY`, rôle applicatif non propriétaire, cabinet posé à chaque transaction, rôle dédié pour le worker. « Qui le voit » reste dans CASL seul.
Raison : la visibilité dépend du lieu et du lien avec l'incident, pas du rôle seul ; une seule règle pour le web et le MCP ; le contrôle d'accès de Better Auth n'a pas de conditions.
Options écartées :
- ReBAC (OpenFGA, SpiceDB) : service en plus, double écriture base et moteur, filtrage des listes difficile ;
- ABAC externe (Cerbos, OPA) : service en plus, filtrage SQL des listes non vérifié.

## Base de données
Choix : PostgreSQL.
Raison : RLS natif (second filet d'isolation), gratuit, auto-hébergeable dans l'UE.
Options écartées : SQLite, MySQL : pas de RLS natif.

## ORM
Choix : Drizzle, version (v0 ou v1) figée par /ztp-architect et écrite dans les conventions.
Raison : interpréteur CASL officiel pour le filtre SQL des listes ; RLS déclaré dans le schéma ; adaptateur Better Auth ; requêtes proches du SQL, sans génération de code.
Options écartées :
- Prisma : syntaxe RLS récente non vérifiée, SQL brut hors filtre CASL, génération du client à chaque worktree ;
- Kysely : aucune intégration CASL, traduction des règles en SQL à écrire et tester soi-même.

## Migration
Choix : drizzle-kit, migrations SQL générées depuis le schéma et versionnées ; `FORCE ROW LEVEL SECURITY` et rôles en migration SQL personnalisée.
Raison : fichiers SQL relisibles en revue, RLS inclus dans les migrations générées.
Options écartées : Prisma Migrate (lié à Prisma) ; migrations SQL écrites à la main (sans schéma déclaratif, erreurs plus probables avec des agents).

## E-mails
- E-mails transactionnels : confirmation de compte, mot de passe oublié, invitations (cabinet, gestionnaire, résident, artisan), changement de statut d'un incident, relances
- E-mails marketing : non
- Domaine d'envoi : mail.<domaine> (domaine à choisir) ; SPF, DKIM, DMARC à configurer
- Fournisseur : Brevo (société française), relais SMTP `smtp-relay.brevo.com:587` via Nodemailer, avec une clé SMTP (pas une clé API) dans `.env.local`
- Gabarits : React Email, rendus en HTML et en texte
- Envoi : asynchrone, par une file de jobs dans Postgres (pg-boss, à valider par un essai avec le RLS) traitée par le worker, avec réessai
- En local : faux serveur SMTP (Mailpit), aucun envoi réel ; les tests lisent les emails capturés
- Quota : offre gratuite de Brevo limitée à 300 emails/jour
- Point ouvert : en SMTP, pas de protection anti-doublon documentée chez Brevo (elle n'existe que par son API HTTP) ; si une confirmation d'envoi se perd, le réessai peut envoyer l'email deux fois
