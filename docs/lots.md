## Prérequis
La fondation (/ztp-architect), chiffrée 10 j sans IA · 4 j avec IA dans docs/chiffrage.md.

## Lot initial
s01-resident-signup, s02-report-incident, s03-incident-visibility, s04-manager-queue, s05-update-incident-status, s06-public-comments, s07-staff-two-factor, s08-create-agency, s09-manage-residences, s11-common-areas, s12-invite-managers, s14-validate-resident-unit, s61-staff-report-incident, s16-qualify-incident, s56-incident-lifecycle

### Pourquoi
Le lot traite 2 types de risque :
- Le risque premier est l'adoption (risque produit). Le gestionnaire saisit dans l'outil les signalements reçus par téléphone ou email (s61), marqués comme tels : numérateur et dénominateur de la mesure sont dans l'outil, et l'outil devient son canal principal. Les commentaires (s06) évitent que le résident rappelle pour une question.
- Les risques techniques qui coûtent le plus cher une fois des données réelles en place : la règle de visibilité unique (s03, s61), l'isolation entre cabinets et la 2FA (s07), le rattachement au lot validé (s14), les intégrations email (s08) et API Adresse (s09), et la migration du cycle de vie (s56), faite avant l'ouverture du pilote, donc sur des données de démonstration seulement.

### Sortie
En production, le super-admin crée le cabinet pilote, l'admin crée la résidence et invite son gestionnaire ; un résident s'inscrit, son lot est validé, il signale ; le gestionnaire saisit un appel téléphonique pour un résident, qualifie, résout ou met hors périmètre ; les résidents suivent et commentent.

## Lots supplémentaires (optionnels)
Lot 2 · Artisan : s13, s17, s18, s19, s20, s21, s22, s23, s24
Lot 3 · Intégrations externes : s27, s28, s30, s31, s35, s36, s52, s62
Lot 4 · Isolation, rôles et RGPD : s39, s44, s59, s46, s50, s51, s37, s38, s43, s29, s47, s48
Lot 5 · Confort et pilotage : s10, s15, s54, s25, s26, s32, s33, s34, s55, s40, s41, s42, s45, s49, s60, s53
