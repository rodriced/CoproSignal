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
La boucle centrale est « Signaler et suivre » : un résident signale, le gestionnaire traite, le résident suit. Le regroupement des stories en lots de livraison relève de `docs/lots.md`, pas de ce PRD.

| Feature | Complexity (1-5) | Why this score |
|---|---|---|
| Inscription par email et mot de passe avec le code de l'immeuble, choix du lot ; connexion, déconnexion | 3 | Authentification, code d'immeuble, rattachement à la résidence |
| Signalement avec titre, description, catégorie, lieu et une photo, dans son lot ou dans toute partie commune de sa résidence (jamais le lot d'un autre) | 3 | Envoi de fichier, servi uniquement aux personnes autorisées |
| Visibilité selon le lieu de l'incident (tableau « Qui le voit » du brief) et isolation entre cabinets | 4 | Plusieurs rôles, trois niveaux de lieu, multi-tenant ; c'est le cœur de la valeur et de l'AuthZ |
| Suivi : « Mes incidents », « Incidents de ma résidence », page de détail avec frise des statuts | 2 | Lecture |
| File du gestionnaire, filtrée par résidence et par statut | 2 | Liste limitée au portefeuille |
| Qualification et premiers statuts du cycle de vie (Signalé → Qualifié → Résolu, ou Hors périmètre) avec commentaire obligatoire | 3 | Machine à états, transitions autorisées par rôle |
| Commentaires publics et commentaires internes (gestionnaire et artisan) | 2 | Visibilité selon le rôle |
| Administration : résidences, immeubles, lots, parties communes ; import CSV des lots ; adresse validée par l'API Adresse | 3 | Formulaires, import, un service externe |
| Gestionnaires invités et portefeuille ; validation du lot du résident par le gestionnaire | 3 | Rôles et périmètres |
| Invitation d'un résident par le gestionnaire ; code d'immeuble régénérable | 2 | Invitation par email, renouvellement du code |
| Paramètres du cabinet, dont le seuil de validation des devis de chaque résidence | 2 | Formulaire de configuration |
| File du gestionnaire complète : tri par urgence et ancienneté, filtres par immeuble et par catégorie | 2 | Tri et filtres supplémentaires |
| Double authentification obligatoire pour gestionnaires, admins et super-admin, avec réinitialisation journalisée d'un second facteur perdu | 3 | Second facteur à l'inscription et à la connexion |
| Mot de passe oublié : réinitialisation par un lien envoyé par email (décision du 2026-12-04) | 3 | Jeton à usage unique et à durée limitée, sessions fermées |
| Création d'un cabinet par le super-admin | 2 | CRUD réservé à la plateforme |
| Référencement des artisans (métiers, zone d'intervention) | 2 | Formulaire et invitation |
| Cycle de vie complet (11 statuts) : assignation, acceptation ou refus motivé, relance à 48 h ; l'artisan perd l'accès à l'incident 30 jours après sa clôture | 4 | Machine à états complète, travail asynchrone, accès limité dans le temps |
| Devis PDF, validation par le gestionnaire, seuil de la résidence | 3 | Règles métier sur les montants |
| Clôture de l'intervention avec photos avant/après et rapport | 2 | Fichiers |
| Connexion par lien magique | 2 | Jeton à usage unique et à durée limitée |
| Plusieurs photos, doublons du même lieu proposés avant l'envoi, « Moi aussi », fusion de doublons | 3 | Regroupement des abonnés et des pièces jointes |
| Urgence : désignation du gestionnaire d'astreinte, SMS envoyé à ce gestionnaire, numéro d'urgence affiché au résident | 4 | Intégration externe |
| Temps réel : file du gestionnaire, statut de l'incident, commentaires | 5 | Gardé malgré sa note : c'est la valeur « suivi en direct » promise aux résidents et au gestionnaire |
| Notifications email, push et SMS, avec préférences par canal et par événement | 4 | Plusieurs canaux, asynchrone |
| Confirmation ou réouverture par le résident, confirmation automatique à 7 jours | 3 | Tâches planifiées |
| Conseil syndical : désignation de ses membres, accès aux devis de la résidence, avis sur les devis au-dessus du seuil | 3 | Nouveau rôle, vote majoritaire avec un délai |
| Relances sur les délais cibles par priorité | 3 | Tâche planifiée |
| Créneau d'intervention, résidents notifiés, fichier .ics | 3 | Notification et pièce jointe calendrier |
| Historique par résidence pour l'AG, exports PDF et CSV | 3 | Génération de documents |
| Un même compte artisan pour plusieurs cabinets | 4 | Isolation entre tenants pour un compte partagé |
| Notation interne des artisans | 1 | CRUD |
| Accès support en lecture seule, accordé temporairement par l'admin du cabinet et journalisé | 3 | Droit temporaire, audit |
| RGPD : durée de conservation des photos et données, suppression sur demande | 3 | Purge planifiée, effacement cohérent |
| Tableau de bord du cabinet (délai moyen, incidents ouverts, coût par résidence) | 3 | Agrégats recalculés chaque nuit |
| Serveur MCP : utiliser l'application depuis un harnais d'agent, d'abord avec des outils de lecture pour tous les rôles, puis avec les outils d'écriture du gestionnaire, toujours avec les mêmes droits que l'utilisateur | 4 | Authentification par utilisateur, mêmes règles d'autorisation, contenu non fiable en entrée d'agent |
| Suggestion de catégorie et d'urgence par IA à partir de la photo et de la description | 5 | Service externe non déterministe. Gardé malgré sa note : il réduit la friction du signalement (promesse « signaler en 30 secondes »). Il ne doit pas retarder la boucle centrale ; toujours modifiable, son échec n'empêche jamais un signalement |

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
  - isolation entre cabinets dès la première story livrée, même avec un seul cabinet ;
  - aucun fichier servi par une URL publique ;
  - double authentification pour les gestionnaires, les admins et le super-admin ;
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
**Livraison, à chaque story livrée :**
- La story est déployée à une URL accessible, avec des données de démonstration chargées par seed, et le smoke test passe en production.
- Le scénario de démonstration de la boucle centrale, celui du brief (Marie, Paul et le gestionnaire), se déroule de bout en bout sur l'URL déployée.
- Le projet se lance en local en une commande.

**Sécurité, vérifiée par des tests automatisés :**
- un test par ligne du tableau « Qui le voit » ;
- un test d'isolation entre deux cabinets ;
- les mêmes règles vérifiées via le serveur MCP : un agent connecté comme résident ne voit jamais un incident privatif d'un autre résident.

**Mesurables :**
- **Urgence :** un signalement d'urgence déclenche le SMS (en mode test) en moins de 30 s.
- **Temps réel :** un changement de statut apparaît chez le résident, sans recharger la page, en moins de 3 s.
- **Suggestion par IA :** une suggestion arrive en moins de 5 s ; sinon elle est ignorée et le signalement n'est jamais bloqué.

**Hypothèse :** sur une résidence pilote, au moins 70 % des signalements passent par CoproSignal après 2 mois, et le gestionnaire met à jour au moins 90 % des statuts dans l'outil, avec un registre des signalements hors outil tenu par le gestionnaire comme dénominateur. Ce critère n'est mesurable qu'avec une résidence pilote ; d'ici là, il reste explicitement non vérifié.
