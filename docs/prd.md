# PRD — CoproSignal

## Idea validation
### Problem
Les résidents d'une copropriété n'ont pas de canal commun pour signaler les problèmes de leur immeuble au syndic, ni pour suivre leur traitement. Aujourd'hui, un résident signale une fuite par email ou par téléphone. Ce que cela coûte :
- le syndic reçoit plusieurs fois le même signalement ;
- le gestionnaire relance l'artisan à la main ;
- ni le résident ni le gestionnaire ne savent où en est l'intervention, d'où des relances et de la frustration ;
- aucun historique exploitable n'existe pour l'assemblée générale.

### Target users
Segment : les syndics de copropriété. Ce sont des cabinets professionnels, chacun étant un tenant qui gère plusieurs résidences, mais aussi des syndics bénévoles. Un syndic bénévole est traité comme un cabinet d'une seule résidence, dont le syndic est à la fois admin, gestionnaire et résident.

| Profil | Contexte d'usage |
|---|---|
| Résident (propriétaire ou locataire) | Se connecte rarement, surtout sur mobile, au moment où il constate un problème |
| Membre du conseil syndical | Résident élu ; suit les parties communes et les devis importants de sa résidence |
| Gestionnaire (salarié du cabinet, ou syndic bénévole) | Utilise l'outil tous les jours, au bureau ; traite la file d'incidents de son portefeuille de résidences |
| Admin du cabinet | Configure les résidences, les gestionnaires et les artisans référencés |
| Artisan (prestataire externe) | Sur le terrain, sur mobile, éventuellement pour plusieurs cabinets |
| Super-admin | Exploite la plateforme : crée les cabinets, assure le support |

### Hypothesis to verify
Les résidents utiliseront l'outil plutôt que l'email ou le téléphone pour signaler, et le gestionnaire s'en servira comme canal principal plutôt que comme une saisie de plus.

Signal mesurable : sur une résidence pilote, au moins 70 % des signalements passent par CoproSignal après 2 mois, et le gestionnaire met à jour le statut d'au moins 90 % des incidents dans l'outil. Dénominateur : pendant le pilote, le gestionnaire tient un registre des signalements reçus hors outil (email, téléphone), qui s'ajoutent à ceux reçus dans l'outil.

État : **non vérifiée avant de construire.** Les scénarios de démonstration prouvent le fonctionnement, pas l'usage.

## Starting point
- Situation: new project
- Product type: web application — PWA, sur mobile pour les résidents et les artisans, sur desktop pour les gestionnaires. Une application mobile native est envisagée plus tard et ne doit pas être bloquée (voir Constraints).

## Reference
`docs/brief.md`, le dossier projet de Copro'Signal. Il sert de spécification vivante du comportement attendu : rôles, organisation résidence / immeuble / lot, règles de visibilité, cycle de vie d'un incident, matrice rôles × permissions, user stories.

Les critères d'acceptation des user stories du brief s'appliquent aux features du périmètre, sauf mention contraire dans ce PRD.

Ce qu'on n'en reprend pas tel quel :
- ses parties « comment » (architecture technique, stack suggérée, modèle de données, choix des briques) restent des suggestions, que `/ztp-architect` tranchera ;
- l'API REST et les webhooks de l'US-30 sont remplacés par un serveur MCP (voir Perimeter).

Écarts au brief, décidés le 2026-12-03 :
- **Cycle de vie :** un gestionnaire peut passer un incident « Qualifié » à « Résolu » sans artisan ni devis (résolution sans intervention), et un devis refusé ramène l'incident à « Assigné ». Ces deux transitions ne figurent pas dans le diagramme.
- **Visibilité des doublons :** avant de signaler dans une partie commune, un résident voit un aperçu (titre, statut, date) des incidents ouverts de ce lieu, même s'ils concernent un autre immeuble. Un abonné « Moi aussi » a ensuite la même visibilité que l'auteur. Le tableau « Qui le voit » du brief gagne ces deux lignes.
- **Signalement par le personnel :** un gestionnaire, dans son portefeuille, ou l'admin du cabinet peut signaler un incident et désigner le résident pour le compte duquel il le fait. Ce résident a sur l'incident les mêmes droits que l'auteur. Le tableau « Qui le voit » du brief gagne cette ligne.
- **Réouverture :** l'auteur peut rouvrir un incident jusqu'à 15 jours après « Résolu », y compris après sa clôture automatique à 7 jours. La transition Clôturé → Assigné (ou Qualifié) ne figure pas dans le diagramme.

## Perimeter
### In scope (core loop)
Le produit complet est livré par lots. Chaque lot ajoute une boucle de valeur complète à la précédente. Le lot 1, « Signaler et suivre », est la boucle centrale : un résident signale, le gestionnaire traite, le résident suit.

| Feature | Complexity (1-5) | Why this score |
|---|---|---|
| **Lot 1** — Inscription par email et mot de passe avec le code de l'immeuble, choix du lot ; connexion, déconnexion | 3 | Authentification, code d'immeuble, rattachement à la résidence |
| **Lot 1** — Signalement avec titre, description, catégorie, lieu et une photo, dans son lot ou dans toute partie commune de sa résidence (jamais le lot d'un autre) | 3 | Envoi de fichier, servi uniquement aux personnes autorisées |
| **Lot 1** — Visibilité selon le lieu de l'incident (tableau « Qui le voit » du brief) et isolation entre cabinets | 4 | Plusieurs rôles, trois niveaux de lieu, multi-tenant ; c'est le cœur de la valeur et de l'AuthZ |
| **Lot 1** — Suivi : « Mes incidents », « Incidents de ma résidence », page de détail avec frise des statuts | 2 | Lecture |
| **Lot 1** — File du gestionnaire, filtrée par résidence et par statut | 2 | Liste limitée au portefeuille |
| **Lot 1** — Qualification et statuts simples (Signalé → En cours → Résolu, ou Rejeté hors périmètre) avec commentaire obligatoire | 3 | Machine à états, transitions autorisées par rôle |
| **Lot 1 → 2** — Commentaires publics, puis commentaires internes (gestionnaire et artisan) | 2 | Visibilité selon le rôle |
| **Lot 2** — Administration : résidences, immeubles, lots, parties communes ; import CSV des lots ; adresse validée par l'API Adresse | 3 | Formulaires, import, un service externe |
| **Lot 2** — Gestionnaires invités et portefeuille ; validation du lot du résident par le gestionnaire | 3 | Rôles et périmètres |
| **Lot 2** — Invitation d'un résident par le gestionnaire ; code d'immeuble régénérable | 2 | Invitation par email, renouvellement du code |
| **Lot 2** — Paramètres du cabinet, dont le seuil de validation des devis de chaque résidence | 2 | Formulaire de configuration |
| **Lot 2** — File du gestionnaire complète : tri par urgence et ancienneté, filtres par immeuble et par catégorie | 2 | Tri et filtres supplémentaires |
| **Lot 2** — Double authentification obligatoire pour gestionnaires et admins | 3 | Second facteur à l'inscription et à la connexion |
| **Lot 2** — Création d'un cabinet par le super-admin | 2 | CRUD réservé à la plateforme |
| **Lot 2** — Référencement des artisans (métiers, zone d'intervention) | 2 | Formulaire et invitation |
| **Lot 2** — Cycle de vie complet (11 statuts) : assignation, acceptation ou refus motivé, relance à 48 h ; l'artisan perd l'accès à l'incident 30 jours après sa clôture | 4 | Machine à états complète, travail asynchrone, accès limité dans le temps |
| **Lot 2** — Devis PDF, validation par le gestionnaire, seuil de la résidence | 3 | Règles métier sur les montants |
| **Lot 2** — Clôture de l'intervention avec photos avant/après et rapport | 2 | Fichiers |
| **Lot 3** — Connexion par lien magique | 2 | Jeton à usage unique et à durée limitée |
| **Lot 3** — Plusieurs photos, doublons du même lieu proposés avant l'envoi, « Moi aussi », fusion de doublons | 3 | Regroupement des abonnés et des pièces jointes |
| **Lot 3** — Urgence : désignation du gestionnaire d'astreinte, SMS envoyé à ce gestionnaire, numéro d'urgence affiché au résident | 4 | Intégration externe |
| **Lot 3** — Temps réel : file du gestionnaire, statut de l'incident, commentaires | 5 | Gardé malgré sa note : c'est la valeur « suivi en direct » promise aux résidents et au gestionnaire |
| **Lot 3** — Notifications email, push et SMS, avec préférences par canal et par événement | 4 | Plusieurs canaux, asynchrone |
| **Lot 3** — Confirmation ou réouverture par le résident, confirmation automatique à 7 jours | 3 | Tâches planifiées |
| **Lot 4** — Conseil syndical : désignation de ses membres, accès aux devis de la résidence, avis sur les devis au-dessus du seuil | 3 | Nouveau rôle, vote majoritaire avec un délai |
| **Lot 4** — Relances sur les délais cibles par priorité | 3 | Tâche planifiée |
| **Lot 4** — Créneau d'intervention, résidents notifiés, fichier .ics | 3 | Notification et pièce jointe calendrier |
| **Lot 4** — Historique par résidence pour l'AG, exports PDF et CSV | 3 | Génération de documents |
| **Lot 4** — Un même compte artisan pour plusieurs cabinets | 4 | Isolation entre tenants pour un compte partagé |
| **Lot 4** — Notation interne des artisans | 1 | CRUD |
| **Lot 4** — Accès support en lecture seule, accordé temporairement par l'admin du cabinet et journalisé | 3 | Droit temporaire, audit |
| **Lot 4** — RGPD : durée de conservation des photos et données, suppression sur demande | 3 | Purge planifiée, effacement cohérent |
| **Lot 5** — Tableau de bord du cabinet (délai moyen, incidents ouverts, coût par résidence) | 3 | Agrégats recalculés chaque nuit |
| **Lot 5** — Serveur MCP : utiliser l'application depuis un harnais d'agent, d'abord avec des outils de lecture pour tous les rôles, puis avec les outils d'écriture du gestionnaire, toujours avec les mêmes droits que l'utilisateur | 4 | Authentification par utilisateur, mêmes règles d'autorisation, contenu non fiable en entrée d'agent |
| **Lot 5** — Suggestion de catégorie et d'urgence par IA à partir de la photo et de la description | 5 | Service externe non déterministe. Gardé malgré sa note : il réduit la friction du signalement (promesse « signaler en 30 secondes »). Placé au dernier lot, il ne retarde pas la boucle centrale ; toujours modifiable, son échec n'empêche jamais un signalement |

Scale: 1 trivial CRUD · 2 form + persistence + list · 3 business logic / several states · 4 integrations, payments, roles · 5 real-time, migrations, external systems. A 5 is an out-of-scope candidate — keep it only if it IS the core value.

### Out of scope
Hors produit à ce jour ; il faudrait une nouvelle décision, via `/ztp-intent` :
- application mobile native (la PWA ne doit pas l'empêcher, voir Constraints) ;
- syndicats secondaires par bâtiment, avec leur propre conseil ;
- fonctionnement hors-ligne ;
- API REST publique et webhooks pour synchroniser le logiciel de gestion du cabinet (US-30 du brief, remplacée par le serveur MCP) ;
- supervision de l'usage de la plateforme par le super-admin (statistiques inter-cabinets) ;
- détection des doublons par IA ou par similarité sémantique (les doublons sont proposés selon le lieu).

### Differentiation
Par rapport à la situation actuelle (email, téléphone, relances à la main) :
- **Un seul circuit pour tous les acteurs.** Le résident, le gestionnaire, l'artisan et le conseil syndical travaillent sur le même incident.
- **La transparence au bon niveau.** Chaque résident voit l'état des problèmes des parties communes qui le concernent, sans jamais voir le logement d'un autre.
- **Moins de bruit pour le syndic.** Les doublons sont proposés avant l'envoi, puis fusionnés, et un seul suivi remplace dix signalements.
- **Une preuve de bout en bout.** Devis, photos avant/après et rapport restent dans l'outil, et l'historique est prêt pour l'AG.
- **Utilisable depuis un agent.** Le serveur MCP permet de piloter le syndic depuis un harnais. À notre connaissance, sans étude de marché, les logiciels de syndic classiques ne le proposent pas.

## Constraints
- **Contexte :** produit commercial destiné aux syndics. La qualité doit tenir pour de vrais clients.
- **Délai :** aucun.
- **Budget :** nul. On utilise des solutions gratuites, de préférence open source ou auto-hébergées ; à défaut, des modes test des services payants (SMS, email, LLM…).
- **Plateforme :** PWA, sur mobile pour les résidents et les artisans, sur desktop pour les gestionnaires. Aucun choix ne doit bloquer un futur client natif : toute la logique métier doit être accessible hors du front web.
- **Sécurité :**
  - isolation entre cabinets dès le lot 1, même avec un seul cabinet ;
  - aucun fichier servi par une URL publique ;
  - double authentification pour les gestionnaires et les admins ;
  - journalisation des actions sensibles (validation de devis, accès support, changement de rôle).
- **MCP :** l'agent agit au nom d'un utilisateur authentifié, avec exactement ses droits. Le contenu écrit par les résidents (descriptions, commentaires) est non fiable : les actions sensibles restent explicites et tracées.
- **Réglementation :** RGPD. Les photos peuvent montrer des personnes ou l'intérieur d'un logement ; il faut une durée de conservation et la suppression sur demande.
- **Hébergement :** dans l'UE en production ; aucune contrainte pour le développement et les environnements de démonstration.
- **Dépendances externes :**
  - un fournisseur SMS avec mode test ;
  - un fournisseur d'email ;
  - FCM pour les notifications push ;
  - l'API Adresse (data.gouv.fr) ;
  - un LLM pour les suggestions.

## Success criteria
**Livraison, à chaque lot :**
- Le lot est déployé à une URL accessible, avec des données de démonstration chargées par seed, et le smoke test passe en production.
- Le scénario de démonstration du lot se déroule de bout en bout sur l'URL déployée. Pour le lot 1, c'est le scénario du brief : Marie, Paul et le gestionnaire.
- Le projet se lance en local en une commande.

**Sécurité, vérifiée par des tests automatisés :**
- un test par ligne du tableau « Qui le voit » ;
- un test d'isolation entre deux cabinets ;
- les mêmes règles vérifiées via le serveur MCP : un agent connecté comme résident ne voit jamais un incident privatif d'un autre résident.

**Mesurables :**
- **Lot 3 :** un signalement d'urgence déclenche le SMS (en mode test) en moins de 30 s ; un changement de statut apparaît chez le résident, sans recharger la page, en moins de 3 s.
- **Lot 5 :** une suggestion par l'IA arrive en moins de 5 s ; sinon elle est ignorée et le signalement n'est jamais bloqué.

**Hypothèse :** sur une résidence pilote, au moins 70 % des signalements passent par CoproSignal après 2 mois, et le gestionnaire met à jour au moins 90 % des statuts dans l'outil, avec un registre des signalements hors outil tenu par le gestionnaire comme dénominateur. Ce critère n'est mesurable qu'avec une résidence pilote ; d'ici là, il reste explicitement non vérifié.
