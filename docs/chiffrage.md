# Chiffrage · CoproSignal

## Grille

| Complexité | Jours-homme sans IA | Jours-homme avec IA | Pourquoi |
|---|---|---|---|
| 1 | 0,5 j | 0,25 j | Valeurs de référence du guide, adoptées comme point de départ. Niveau 1 du PRD : CRUD simple, un formulaire sans règle métier. |
| 2 | 1 j | 0,5 j | Valeurs de référence du guide, adoptées comme point de départ. Niveau 2 du PRD : formulaire, enregistrement, liste. |
| 3 | 2 j | 0,75 j | Valeurs de référence du guide, adoptées comme point de départ. Niveau 3 du PRD : logique métier, plusieurs états. |
| 4 | 4 j | 1,5 j | Valeurs de référence du guide, adoptées comme point de départ. Niveau 4 du PRD : intégrations, paiement, rôles. |
| 5 | Interdite : à découper avant de chiffrer (règle de Zero to Prod) | — | — |

Forfaits : aucun
Écart toléré au recalcul : 10 % · au-delà, une complexité au moins diverge entre les deux lectures de docs/stories.md et doit être corrigée.

## Stories

| Story | Complexité | Raison | Jours-homme sans IA | Jours-homme avec IA |
|---|---|---|---|---|
| Fondation | hors grille | Hors grille, voir la note sous le tableau | 10 j | 4 j |
| s01-resident-signup | 3 | Logique métier : code d'immeuble, rattachement au lot, session | 2 j | 0,75 j |
| s02-report-incident | 3 | Logique métier : lieux autorisés contrôlés côté serveur, photo protégée | 2 j | 0,75 j |
| s03-incident-visibility | 4 | Rôles : trois niveaux de lieu, isolation entre cabinets | 4 j | 1,5 j |
| s04-manager-queue | 3 | Liste, avec périmètre par rôle (portefeuille, admin) | 2 j | 0,75 j |
| s05-update-incident-status | 3 | Plusieurs états : machine à états, historique des statuts | 2 j | 0,75 j |
| s06-public-comments | 2 | Formulaire, enregistrement, liste | 1 j | 0,5 j |
| s07-staff-two-factor | 3 | Plusieurs états : enrôlement, vérification, verrouillage | 2 j | 0,75 j |
| s08-create-agency | 3 | Invitation par email, jeton qui expire | 2 j | 0,75 j |
| s64-password-reset | 3 | Logique métier : jeton à usage unique, sessions fermées, second facteur préservé | 2 j | 0,75 j |
| s09-manage-residences | 4 | Intégration : API Adresse | 4 j | 1,5 j |
| s54-hide-building-level | 2 | Affichage conditionnel, sans nouvelle règle | 1 j | 0,5 j |
| s10-import-units-csv | 2 | Formulaire, enregistrement (import) | 1 j | 0,5 j |
| s11-common-areas | 2 | Formulaire, enregistrement, liste | 1 j | 0,5 j |
| s12-invite-managers | 4 | Rôles : portefeuille, cumul des rôles, journal | 4 j | 1,5 j |
| s13-quote-threshold | 1 | CRUD simple | 0,5 j | 0,25 j |
| s14-validate-resident-unit | 3 | Plusieurs états : en attente, validé, refusé | 2 j | 0,75 j |
| s15-invite-resident | 2 | Formulaire, enregistrement (invitation, code) | 1 j | 0,5 j |
| s61-staff-report-incident | 4 | Rôles : nouvelle ligne de visibilité (résident désigné) | 4 j | 1,5 j |
| s63-status-email | 4 | Intégration : premier envoi d'emails asynchrone | 4 j | 1,5 j |
| s16-qualify-incident | 3 | Logique métier : qualification, droits du portefeuille | 2 j | 0,75 j |
| s17-manager-queue-full | 2 | Liste : tri et filtres | 1 j | 0,5 j |
| s18-reference-contractor | 4 | Rôles : nouveau rôle artisan, isolé | 4 j | 1,5 j |
| s19-assign-contractor | 4 | Rôles : visibilité de l'artisan ; email | 4 j | 1,5 j |
| s20-accept-mission | 3 | Plusieurs états, tâche planifiée (relance à 48 h) | 2 j | 0,75 j |
| s21-internal-comments | 3 | Visibilité selon le rôle | 2 j | 0,75 j |
| s22-submit-quote | 3 | Logique métier : montants, visibilité du devis | 2 j | 0,75 j |
| s23-validate-quote | 3 | Plusieurs états, seuil, journal | 2 j | 0,75 j |
| s24-intervention-report | 3 | Plusieurs états, visibilité par pièce jointe | 2 j | 0,75 j |
| s25-magic-link | 3 | Logique métier : jeton à usage unique, double authentification | 2 j | 0,75 j |
| s26-multiple-photos | 2 | Formulaire, enregistrement | 1 j | 0,5 j |
| s27-duplicate-suggestions | 4 | Rôles : nouvelle règle de visibilité (aperçu, abonné) | 4 j | 1,5 j |
| s28-email-notifications | 3 | Logique métier : nouveaux destinataires, envoi asynchrone de s63 réutilisé | 2 j | 0,75 j |
| s29-merge-duplicates | 3 | Logique métier, plusieurs états (fusion) | 2 j | 0,75 j |
| s30-on-call-setup | 2 | Formulaire, enregistrement | 1 j | 0,5 j |
| s31-emergency-sms | 4 | Intégration : fournisseur SMS | 4 j | 1,5 j |
| s32-realtime-incident-status | 2 | Liste, interrogation régulière (décision du 2026-12-03) | 1 j | 0,5 j |
| s33-realtime-manager-queue | 2 | Liste, interrogation régulière | 1 j | 0,5 j |
| s34-realtime-comments | 2 | Liste, interrogation régulière | 1 j | 0,5 j |
| s35-notification-preferences | 2 | Formulaire, enregistrement | 1 j | 0,5 j |
| s36-push-notifications | 4 | Intégration : FCM | 4 j | 1,5 j |
| s37-confirm-resolution | 3 | Plusieurs états, tâche planifiée | 2 j | 0,75 j |
| s38-contractor-access-expiry | 3 | Logique métier : accès limité dans le temps | 2 j | 0,75 j |
| s39-council-members | 4 | Rôles : nouveau rôle conseil syndical | 4 j | 1,5 j |
| s40-council-quote-opinion | 3 | Plusieurs états, vote avec délai | 2 j | 0,75 j |
| s41-target-delay-reminders | 3 | Tâche planifiée | 2 j | 0,75 j |
| s42-intervention-slot | 3 | Logique métier, notification, fichier .ics | 2 j | 0,75 j |
| s43-residence-history | 3 | Logique métier, exports PDF et CSV | 2 j | 0,75 j |
| s44-multi-agency-contractor | 4 | Rôles : un compte sur plusieurs cabinets ; reprise des données | 4 j | 1,5 j |
| s59-contractor-all-missions | 3 | Logique métier : lecture de plusieurs cabinets | 2 j | 0,75 j |
| s45-contractor-rating | 1 | CRUD simple | 0,5 j | 0,25 j |
| s46-support-access | 4 | Rôles : accès temporaire d'un autre tenant | 4 j | 1,5 j |
| s47-data-retention | 3 | Tâche planifiée, purge | 2 j | 0,75 j |
| s48-account-erasure | 3 | Logique métier : effacement et anonymisation | 2 j | 0,75 j |
| s65-staff-contractor-erasure | 4 | Rôles : compte artisan sur plusieurs cabinets, anonymisation des documents | 4 j | 1,5 j |
| s55-sms-notifications | 3 | Logique métier ; fournisseur SMS déjà intégré | 2 j | 0,75 j |
| s49-agency-dashboard | 3 | Logique métier : agrégats, tâche planifiée | 2 j | 0,75 j |
| s50-mcp-read-tools | 4 | Intégration : OAuth, mêmes règles d'autorisation | 4 j | 1,5 j |
| s51-mcp-manager-tools | 3 | Logique métier : réutilise l'existant, journal | 2 j | 0,75 j |
| s52-ai-text-suggestion | 3 | Logique métier : règles de correspondance (voir plus bas) | 2 j | 0,75 j |
| s62-ai-llm-suggestion | 4 | Intégration : LLM | 4 j | 1,5 j |
| s60-ai-urgency-suggestion | 3 | Logique métier ; LLM déjà intégré | 2 j | 0,75 j |
| s53-ai-photo-suggestion | 4 | Intégration : modèle multimodal | 4 j | 1,5 j |
| Total | 62 stories | | 153 j | 59,25 j |

Fondation : architecture, setup, CI, design system, environnements et déploiement, avec ce que le PRD impose dès le départ : PWA, isolation multi-tenant dès la première story, hébergement UE, solutions gratuites ou open source, socle d'authentification prêt pour la double authentification, fichiers jamais servis par une URL publique (stockage privé, liens temporaires), seed de démonstration et lancement local en une commande.

Sans Fondation : 143 j sans IA · 55,25 j avec IA.

## Complexités à vérifier

- **s52-ai-text-suggestion (3)** : la suggestion par mots-clés est déterministe, sans service externe ni nouvel état ; elle ressemble plus à un 2 (formulaire et règle de correspondance). Le 3 ne se justifie que si le parcours de suggestion construit ici porte l'essentiel du travail réutilisé par s62.

Prix client : forfait 90 j · TJM : 500 € HT · soit 45 000 € HT
Raison du forfait : on part de 59,25 j avec IA, qui ne comptent que le temps de l'agent. On ajoute 15,5 j pour ton temps de validation, soit 0,25 j par story : valider le plan et le design, lire la revue, fusionner la PR et lancer le déploiement. Ces 0,25 j sont une estimation à vérifier sur les premières stories. On ajoute enfin environ 20 % d'aléa pour les boucles de correction, les 17 stories notées 4 et les points encore ouverts du jalon 04. Le forfait représente environ 59 % du chiffre sans IA (153 j).
