## Prérequis
La fondation, posée au jalon 04.

## Lot initial
s01-resident-signup, s02-report-incident, s03-incident-visibility, s04-manager-queue, s05-update-incident-status, s06-public-comments, s07-staff-two-factor, s08-create-agency, s64-password-reset, s09-manage-residences, s11-common-areas, s12-invite-managers, s14-validate-resident-unit, s61-staff-report-incident, s63-status-email, s16-qualify-incident

### Pourquoi
Le lot traite deux types de risque :
- Le risque premier est l'adoption (risque produit). Le gestionnaire saisit dans l'outil les signalements reçus par téléphone ou email (s61) : la part des signalements faits par les résidents se lit dans l'outil, et le registre hors outil prévu par le PRD ne sert plus qu'à contrôler ce qu'il n'a pas saisi. Le résident est prévenu par email quand son incident avance (s63), et les commentaires (s06) répondent à ses questions : il n'a plus de raison de ne pas utiliser l'outil.
- Les risques techniques qui coûtent le plus cher une fois des données réelles en place : la règle de visibilité unique (s03, s61), l'isolation entre cabinets et la 2FA (s07), et le rattachement au lot validé (s14).

Le reste rend le lot utilisable seul en production, sans seed : création du cabinet (s08), de la résidence et de ses parties communes (s09, s11), du gestionnaire (s12), et récupération d'un mot de passe oublié (s64). La qualification (s16) ne sert pas à mesurer l'hypothèse ; elle est gardée pour que le gestionnaire voie, dès le pilote, la priorité de chaque incident.

### Sortie
En production, le super-admin crée le cabinet pilote, l'admin crée la résidence et invite son gestionnaire ; un résident s'inscrit, son lot est validé, il signale ; le gestionnaire saisit un appel téléphonique pour un résident, qualifie, résout ou met hors périmètre ; les résidents suivent et commentent.

## Lots supplémentaires (optionnels)
Lot 2 · Artisan : s13, s17, s18, s19, s20, s21, s22, s23, s24
Lot 3 · Intégrations externes : s27, s28, s29, s30, s31, s35, s36, s52, s62
Lot 4 · Isolation, rôles et RGPD : s39, s44, s59, s46, s50, s51, s37, s38, s43, s47, s48, s65
Lot 5 · Confort et pilotage : s10, s15, s54, s25, s26, s32, s33, s34, s55, s40, s41, s42, s45, s49, s60, s53
