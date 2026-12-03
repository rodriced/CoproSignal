# Copro'Signal — Dossier projet

Gestion d'incidents en copropriété · 3 décembre 2026

## Sommaire

1. [Vision et concept](#vision-et-concept)
2. [Résidence, immeuble, lot](#résidence-immeuble-lot)
3. [Rôles, AuthN et AuthZ](#rôles-authn-et-authz)
4. [Cycle de vie d'un incident](#cycle-de-vie-dun-incident)
5. [User stories](#user-stories)
6. [Matrice rôles × permissions](#matrice-rôles--permissions)
7. [Architecture technique](#architecture-technique)
8. [Briques techniques et intégrations externes](#briques-techniques-et-intégrations-externes)
9. [Modèle de données](#modèle-de-données)
10. [Lot 1 — Première boucle de valeur](#lot-1--première-boucle-de-valeur)
11. [Découpage en lots](#découpage-en-lots)

## Vision et concept

**Copro'Signal** est une plateforme où les résidents signalent les problèmes de leur immeuble, où le syndic les dispatche aux artisans et où chacun suit l'avancement en direct.

**Le problème** : aujourd'hui, un résident signale une fuite par email ou par téléphone. Le syndic reçoit dix fois le même signalement, relance l'artisan à la main et personne ne sait où en est l'intervention.

**La promesse** :

- un signalement en 30 secondes, avec photo et localisation dans l'immeuble ;
- les doublons regroupés automatiquement ;
- un suivi visible par tous les résidents concernés ;
- des artisans qui déposent devis et preuves d'intervention directement dans l'outil ;
- un historique complet par résidence et par immeuble, utile pour l'assemblée générale.

**Organisation** : un **cabinet de syndic** est un tenant. Il gère plusieurs **résidences**, chacune composée d'un ou plusieurs **immeubles** (voir [Résidence, immeuble, lot](#résidence-immeuble-lot)). Les artisans sont des prestataires externes, invités par un ou plusieurs cabinets.

**Briques techniques retenues** : multi-tenant, fichiers, temps réel, asynchrone, et IA en option.

## Résidence, immeuble, lot

Les lieux sont organisés en trois niveaux. La **résidence** est la copropriété : c'est elle qui a un syndic, un conseil syndical, une assemblée générale et un seuil de validation des devis.

| Niveau | Exemples | Contient |
| --- | --- | --- |
| Résidence | « Les Jardins du Parc » | Un ou plusieurs immeubles, et ses propres parties communes : parking, espaces verts, portail, local vélos, voirie, éclairage extérieur |
| Immeuble | Bâtiment A, bâtiment B | Des lots, et ses propres parties communes : hall, cage d'escalier, ascenseur, caves, toiture |
| Lot | Appartement A-12, box 7 | La partie privative d'un résident |

Une résidence peut ne compter qu'un seul immeuble. Dans ce cas, l'interface masque le niveau immeuble.

**Où un résident peut-il signaler, et qui voit l'incident ?**

| Lieu de l'incident | Qui peut le signaler | Qui le voit |
| --- | --- | --- |
| Partie commune de la résidence (parking, portail…) | Tout résident de la résidence, quel que soit son immeuble | Tous les résidents de la résidence |
| Partie commune d'un immeuble (hall, ascenseur…) | Tout résident de la résidence : un habitant du bâtiment B peut signaler la porte cassée du hall A | Les résidents de cet immeuble, plus l'auteur du signalement |
| Lot (partie privative) | Le résident du lot | L'auteur, les gestionnaires et l'artisan assigné |

Dans tous les cas, le conseil syndical, les gestionnaires du portefeuille et l'admin du cabinet voient les incidents des parties communes de toute la résidence.

Certaines grandes résidences ont un syndicat secondaire par bâtiment, avec son propre conseil. Ce cas est hors du MVP.

## Rôles, AuthN et AuthZ

Les droits dépendent du rôle, mais aussi du **périmètre** : la résidence, l'immeuble, le lot ou l'incident assigné. Un gestionnaire ne voit que les résidences de son portefeuille, un artisan que les incidents qui lui sont confiés.

| Rôle | Périmètre | Description |
| --- | --- | --- |
| Résident | Son lot, son immeuble, sa résidence | Propriétaire ou locataire. Signale dans son lot et dans toutes les parties communes de sa résidence, commente, suit les incidents qui le concernent. |
| Membre du conseil syndical | Sa résidence | Résident élu. Voit tous les incidents des parties communes et les devis de la résidence, donne un avis sur les travaux importants. |
| Gestionnaire | Les résidences de son portefeuille | Salarié du cabinet. Qualifie, priorise, assigne les incidents, valide les devis. |
| Admin du cabinet | Tout le cabinet | Gère les gestionnaires, les résidences et leurs immeubles, les artisans référencés et les paramètres. |
| Artisan | Les incidents qui lui sont assignés | Prestataire externe. Accepte la mission, dépose devis, photos et rapport d'intervention. |
| Super-admin | Plateforme | Crée les cabinets, supervise l'usage et le support. |

**Authentification**

- Email + mot de passe, ou lien magique par email : beaucoup de résidents se connecteront rarement.
- Invitation obligatoire : un résident rejoint son immeuble via le code de son immeuble (qui le rattache aussi à la résidence) ou une invitation du gestionnaire, puis est rattaché à un lot après validation.
- Les artisans reçoivent une invitation du cabinet et peuvent travailler pour plusieurs cabinets avec un seul compte.
- Double authentification obligatoire pour les gestionnaires et les admins.

**Règles d'autorisation notables**

- La visibilité d'un incident dépend de son lieu (voir [Résidence, immeuble, lot](#résidence-immeuble-lot)) : un incident privatif n'est visible que par son auteur, les gestionnaires et l'artisan assigné ; un incident d'immeuble par les résidents de cet immeuble et son auteur ; un incident de résidence par tous les résidents de la résidence.
- Un résident peut signaler dans les parties communes de n'importe quel immeuble de sa résidence, mais jamais dans le lot d'un autre.
- Un artisan perd l'accès à l'incident 30 jours après sa clôture.
- Seul un gestionnaire du portefeuille peut valider un devis ; au-delà d'un seuil fixé par la résidence, l'avis du conseil syndical est requis.

## Cycle de vie d'un incident

![Cycle de vie d'un incident : 11 statuts, du signalement à la clôture](brief-diagrams/cycle-de-vie-incident.png)

Le gestionnaire qualifie chaque signalement : il le fusionne s'il s'agit d'un doublon, le clôture s'il relève d'une partie privative hors de sa responsabilité, sinon il l'assigne à un artisan. Un devis au-dessus du seuil de la résidence passe par l'avis du conseil syndical. Chaque transition est enregistrée dans `status_event` et autorisée seulement pour certains rôles.

## User stories

31 user stories réparties en 7 épiques, dont 22 dans le MVP.

### Épique 1 — Comptes et accès

| ID | User story | Critères d'acceptation | MVP |
| --- | --- | --- | --- |
| US-01 | En tant que résident, je veux rejoindre ma résidence avec le code de mon immeuble afin d'accéder aux incidents qui me concernent. | Code propre à chaque immeuble, régénérable ; il rattache le résident à l'immeuble et à sa résidence ; compte en attente jusqu'à validation du lot par le gestionnaire. | Oui |
| US-02 | En tant que résident, je veux me connecter par lien magique afin de ne pas retenir de mot de passe. | Lien valable 15 min, à usage unique. | Oui |
| US-03 | En tant qu'admin du cabinet, je veux inviter des gestionnaires et leur attribuer des immeubles afin de répartir le portefeuille. | Un immeuble a au moins un gestionnaire ; réaffectation possible. | Oui |
| US-04 | En tant qu'admin du cabinet, je veux référencer un artisan par email afin de pouvoir lui confier des interventions. | Invitation envoyée ; métiers (plomberie, électricité…) et zone d'intervention renseignés. | Oui |

### Épique 2 — Cabinets, résidences et immeubles (multi-tenant)

| ID | User story | Critères d'acceptation | MVP |
| --- | --- | --- | --- |
| US-05 | En tant qu'admin du cabinet, je veux créer une résidence avec ses immeubles, étages et lots afin de localiser les incidents. | Au moins un immeuble par résidence ; import CSV des lots possible ; adresse validée par l'API Adresse. | Oui |
| US-06 | En tant qu'admin du cabinet, je veux définir les parties communes de la résidence (parking, portail, espaces verts) et de chaque immeuble (hall, cave, ascenseur, toiture) afin de classer les signalements. | Chaque partie commune est rattachée soit à la résidence, soit à un immeuble ; liste modifiable. | Oui |
| US-07 | En tant qu'artisan, je veux travailler pour plusieurs cabinets avec un seul compte afin de centraliser mes missions. | Missions de chaque cabinet séparées ; aucune donnée d'un cabinet visible par un autre. | Non |

### Épique 3 — Signalement

| ID | User story | Critères d'acceptation | MVP |
| --- | --- | --- | --- |
| US-08 | En tant que résident, je veux signaler un incident avec photos, catégorie et localisation afin que le syndic intervienne. | Jusqu'à 5 photos de 10 Mo ; lieu choisi parmi mon lot, les parties communes de mon immeuble et celles de la résidence ; accusé de réception immédiat. | Oui |
| US-31 | En tant que résident, je veux signaler un incident dans les parties communes de la résidence ou d'un autre immeuble que le mien afin de faire remonter ce que je constate en passant. | Lieux proposés : parties communes de la résidence et de chacun de ses immeubles, jamais les lots des autres ; l'incident suit les règles de visibilité du lieu choisi. | Oui |
| US-09 | En tant que résident, je veux voir les incidents déjà signalés au même endroit avant de valider afin d'éviter les doublons. | Incidents ouverts du même lieu proposés, y compris ceux signalés par des résidents d'autres immeubles ; bouton « Moi aussi » qui m'abonne au suivi. | Oui |
| US-10 | En tant que résident, je veux qu'une catégorie et une urgence me soient suggérées à partir de ma photo et de ma description afin d'aller plus vite. | Suggestion par l'IA, toujours modifiable ; traitement en moins de 5 s ou ignoré. | Non |
| US-11 | En tant que résident, je veux signaler une urgence (dégât des eaux, panne d'ascenseur, porte bloquée) afin que le gestionnaire soit alerté tout de suite. | SMS au gestionnaire d'astreinte ; numéro d'urgence affiché au résident. | Oui |

### Épique 4 — Traitement par le syndic

| ID | User story | Critères d'acceptation | MVP |
| --- | --- | --- | --- |
| US-12 | En tant que gestionnaire, je veux une file des nouveaux incidents triée par urgence et ancienneté afin de prioriser. | Filtres par résidence, immeuble, catégorie, statut ; mise à jour en temps réel. | Oui |
| US-13 | En tant que gestionnaire, je veux qualifier un incident (catégorie, priorité, partie commune ou privative) afin de décider qui le prend en charge. | Un incident privatif peut être clôturé avec le motif « hors périmètre du syndic ». | Oui |
| US-14 | En tant que gestionnaire, je veux fusionner deux incidents en doublon afin de garder un suivi unique. | Abonnés et pièces jointes regroupés ; l'auteur du doublon est notifié. | Oui |
| US-15 | En tant que gestionnaire, je veux assigner un incident à un artisan référencé afin de lancer l'intervention. | Artisans filtrés par métier et zone ; l'artisan a 48 h pour accepter, sinon relance automatique. | Oui |
| US-16 | En tant que gestionnaire, je veux valider ou refuser un devis afin d'autoriser les travaux. | Au-delà du seuil de la résidence, avis du conseil syndical requis avant validation. | Oui |
| US-17 | En tant que gestionnaire, je veux être relancé quand un incident dépasse son délai cible afin de ne rien oublier. | Délais par priorité (24 h, 72 h, 15 jours) ; relance quotidienne par email. | Non |

### Épique 5 — Intervention de l'artisan

| ID | User story | Critères d'acceptation | MVP |
| --- | --- | --- | --- |
| US-18 | En tant qu'artisan, je veux accepter ou refuser une mission afin de gérer mon planning. | Refus motivé ; le gestionnaire est notifié en temps réel. | Oui |
| US-19 | En tant qu'artisan, je veux déposer un devis en PDF afin de le faire valider. | PDF de 10 Mo max ; montant HT et TTC saisis à part pour le seuil. | Oui |
| US-20 | En tant qu'artisan, je veux proposer un créneau d'intervention afin de prévenir les résidents concernés. | Créneau visible sur l'incident ; résidents abonnés notifiés ; événement ajouté au calendrier de l'artisan. | Non |
| US-21 | En tant qu'artisan, je veux clôturer mon intervention avec photos avant/après et un rapport afin de prouver le travail fait. | Au moins une photo après ; facture jointe optionnelle. | Oui |

### Épique 6 — Suivi et communication

| ID | User story | Critères d'acceptation | MVP |
| --- | --- | --- | --- |
| US-22 | En tant que résident, je veux suivre l'état de mon incident en direct afin de savoir où il en est. | Frise des étapes ; changement de statut visible sans recharger la page. | Oui |
| US-23 | En tant que participant à un incident, je veux commenter dans un fil de discussion afin d'échanger des précisions. | Commentaires publics ou internes (gestionnaire et artisan seulement). | Oui |
| US-24 | En tant que résident, je veux choisir mes notifications (email, push, SMS pour les urgences) afin de ne pas être submergé. | Préférences par canal et par type d'événement. | Oui |
| US-25 | En tant que résident, je veux confirmer que le problème est résolu ou le rouvrir afin que la clôture soit fiable. | Rouverture possible pendant 15 jours ; confirmé automatiquement après 7 jours sans réponse. | Oui |
| US-26 | En tant que membre du conseil syndical, je veux donner mon avis sur un devis au-dessus du seuil afin de participer à la décision. | Avis favorable ou défavorable avec commentaire ; décision prise à la majorité des avis rendus sous 5 jours. | Non |

### Épique 7 — Pilotage et historique

| ID | User story | Critères d'acceptation | MVP |
| --- | --- | --- | --- |
| US-27 | En tant que gestionnaire, je veux consulter l'historique des incidents d'une résidence afin de préparer l'assemblée générale. | Filtres par immeuble, période et catégorie ; export PDF et CSV. | Non |
| US-28 | En tant qu'admin du cabinet, je veux un tableau de bord (délai moyen, incidents ouverts, coût par résidence) afin de piloter l'activité. | Indicateurs recalculés chaque nuit. | Non |
| US-29 | En tant qu'admin du cabinet, je veux noter les artisans après chaque intervention afin de choisir les meilleurs. | Note visible uniquement en interne au cabinet. | Non |
| US-30 | En tant qu'admin du cabinet, je veux connecter notre logiciel de gestion via une API afin d'éviter la double saisie. | API REST avec clé par cabinet ; webhooks sur création et clôture d'incident. | Non |

## Matrice rôles × permissions

« Résidence » = limité à sa résidence ; « Immeuble » = limité à son immeuble ; « Portefeuille » = limité aux résidences assignées ; « Assigné » = limité aux incidents confiés ; « Propre » = limité à ses propres signalements.

| Action | Résident | Conseil syndical | Gestionnaire | Admin cabinet | Artisan | Super-admin |
| --- | --- | --- | --- | --- | --- | --- |
| Signaler dans une partie commune (résidence ou n'importe quel immeuble) | Résidence | Résidence | Portefeuille | Oui | Non | Non |
| Signaler dans une partie privative | Propre lot | Propre lot | Portefeuille | Oui | Non | Non |
| Voir les incidents des parties communes de la résidence | Résidence | Résidence | Portefeuille | Oui | Assigné | Support |
| Voir les incidents des parties communes d'un immeuble | Immeuble, ou si auteur | Résidence | Portefeuille | Oui | Assigné | Support |
| Voir un incident privatif | Propre | Propre | Portefeuille | Oui | Assigné | Support |
| Commenter (public) | Incidents visibles | Incidents visibles | Portefeuille | Oui | Assigné | Non |
| Voir et écrire les commentaires internes | Non | Non | Portefeuille | Oui | Assigné | Non |
| Qualifier, prioriser, fusionner | Non | Non | Portefeuille | Oui | Non | Non |
| Assigner un artisan | Non | Non | Portefeuille | Oui | Non | Non |
| Déposer un devis, un rapport | Non | Non | Non | Non | Assigné | Non |
| Voir les devis | Non | Résidence | Portefeuille | Oui | Assigné | Non |
| Donner un avis sur un devis au-dessus du seuil | Non | Résidence | Non | Non | Non | Non |
| Valider un devis | Non | Non | Portefeuille | Oui | Non | Non |
| Confirmer la résolution ou rouvrir | Propre | Propre | Portefeuille | Oui | Non | Non |
| Gérer résidences, immeubles, lots, gestionnaires | Non | Non | Non | Oui | Non | Oui |
| Référencer et noter les artisans | Non | Non | Non | Oui | Non | Non |
| Exporter l'historique | Non | Résidence | Portefeuille | Oui | Non | Non |
| Créer une clé d'API | Non | Non | Non | Oui | Non | Non |
| Créer un cabinet | Non | Non | Non | Non | Non | Oui |

« Support » signifie un accès en lecture seule, accordé temporairement par l'admin du cabinet et journalisé. Ces règles se prêtent bien à une approche ABAC (attributs de l'utilisateur et de la ressource) avec une bibliothèque comme CASL ou Casbin.

## Architecture technique

![Architecture : PWA, passerelle temps réel, API, Redis, worker, PostgreSQL et services externes](brief-diagrams/architecture.png)

La PWA envoie les photos directement au stockage avec une URL signée fournie par l'API, ce qui évite de faire transiter les fichiers par le serveur. L'API gère l'authentification, les droits et le géocodage des adresses. Le worker prend en charge tout ce qui est lent ou planifié : relances, SMS, emails, miniatures et scan antivirus.

## Briques techniques et intégrations externes

| Brique | Usage dans l'application | Choix proposé |
| --- | --- | --- |
| Multi-tenant | Un cabinet = un tenant ; les artisans sont partagés entre cabinets | Base partagée, `agency_id` sur chaque table métier + Row Level Security PostgreSQL |
| Fichiers | Photos d'incident, devis PDF, photos avant/après, rapports | Stockage S3 compatible (MinIO en local), upload direct par URL signée, miniatures générées par le worker, scan antivirus (ClamAV) |
| Temps réel | File du gestionnaire, statut de l'incident, fil de commentaires | WebSocket ou Server-Sent Events ; Redis Pub/Sub entre instances |
| Asynchrone | Relances artisan à 48 h, dépassement de délai, confirmation auto à 7 jours, envoi SMS et emails, export PDF | File de jobs BullMQ (Redis), jobs planifiés, service worker séparé |
| IA (option) | Catégorie et urgence suggérées depuis la photo et le texte ; détection de doublons | LLM multimodal via API, appelé en asynchrone ; similarité par embeddings (pgvector) |
| API (option) | Synchronisation avec le logiciel de gestion du cabinet | REST documenté OpenAPI, clés par cabinet, webhooks signés HMAC |

**Intégrations externes**

| Service | Rôle | Remarque |
| --- | --- | --- |
| Twilio ou Brevo SMS | Alerte SMS pour les urgences, au gestionnaire d'astreinte | Intégration principale du cahier des charges, dès le MVP |
| API Adresse (data.gouv.fr) | Validation et géolocalisation des immeubles | Gratuite, sans clé |
| Brevo, Resend ou SendGrid | Emails transactionnels, liens magiques, relances | Envoyés par le worker |
| Firebase Cloud Messaging | Notifications push sur mobile ou PWA | Itération 2 |
| Google Calendar ou fichier .ics | Créneau d'intervention dans l'agenda de l'artisan | Le fichier .ics évite une connexion OAuth |
| API d'un LLM | Suggestions de catégorie et d'urgence | Itération 3 |

Le SMS d'urgence est une bonne intégration de démo : on déclare un dégât des eaux et le téléphone du gestionnaire sonne quelques secondes plus tard. Twilio propose un mode test pour développer sans envoyer de vrais SMS.

## Modèle de données

Les tables métier portent un `agency_id` (le cabinet). `user` et `contractor` sont globaux, car un artisan travaille pour plusieurs cabinets.

| Table | Champs principaux | Remarque |
| --- | --- | --- |
| `agency` | id, name, siret, settings | Le tenant |
| `user` | id, email, password_hash, phone, mfa_enabled, is_super_admin | Compte global |
| `agency_member` | agency_id, user_id, role (manager/admin) | Personnel du cabinet |
| `residence` | agency_id, name, address, lat, lon, quote_threshold | La copropriété : conseil syndical, seuil de devis |
| `residence_manager` | residence_id, user_id | Portefeuille du gestionnaire |
| `building` | residence_id, name, address (optionnelle), join_code | Un immeuble de la résidence ; `join_code` rattache le résident |
| `unit` | building_id, label, floor, staircase | Le lot |
| `resident` | user_id, unit_id, type (propriétaire/locataire), is_council_member, status | Immeuble et résidence déduits du lot ; conseil syndical au niveau résidence |
| `location` | residence_id, building_id (nullable), label, kind (résidence/immeuble/privatif) | Partie commune de résidence quand `building_id` est vide |
| `contractor` | user_id, company_name, trades, service_area | Profil artisan global |
| `agency_contractor` | agency_id, contractor_id, internal_rating, active | Référencement par cabinet |
| `incident` | agency_id, residence_id, building_id (nullable), unit_id (nullable), location_id, reporter_id, title, description, category, priority, status, due_at, merged_into_id, embedding | `residence_id` et `building_id` dénormalisés pour filtrer et appliquer la visibilité sans jointure |
| `incident_follower` | incident_id, user_id | Abonnés au suivi (bouton « Moi aussi ») |
| `assignment` | incident_id, contractor_id, status, accepted_at, scheduled_at | Une ou plusieurs par incident |
| `quote` | assignment_id, amount_ht, amount_ttc, file_id, status, decided_by | Seuil lu sur la résidence |
| `council_vote` | quote_id, resident_id, opinion, comment | Unique (quote_id, resident_id) |
| `attachment` | incident_id, uploader_id, kind (photo/devis/rapport/facture), storage_key, mime, size, scan_status | Fichiers dans S3, métadonnées ici |
| `comment` | incident_id, author_id, body, visibility (public/interne) | |
| `status_event` | incident_id, from_status, to_status, actor_id, created_at | Historique complet, sert à la frise de suivi |
| `notification_pref` | user_id, channel, event_type, enabled | |
| `api_key`, `webhook` | agency_id, hash, url, secret, events | Itération 3 |
| `audit_log` | agency_id, actor_id, action, target, created_at | Validations de devis, accès support, changements de rôle |

## Lot 1 — Première boucle de valeur

Le lot 1 se livre et s'utilise seul : un résident signale un problème avec une photo, le gestionnaire le prend en charge et le résout, le résident suit l'avancement. Il n'y a encore ni artisan, ni devis, ni temps réel : le gestionnaire met lui-même le statut à jour.

**Scénario de démonstration**

1. Marie, qui habite le bâtiment B, se connecte et signale l'éclairage du parking en panne, avec une photo.
2. Paul, qui habite le bâtiment A, voit cet incident dans la liste de la résidence. Il ne voit pas la fuite sous l'évier que Marie a signalée dans son appartement.
3. Le gestionnaire trouve les deux incidents dans sa file. Il passe celui du parking « En cours » avec le commentaire « Électricien prévu jeudi », et rejette la fuite privative comme hors périmètre du syndic.
4. Marie recharge la page et voit les deux nouveaux statuts avec leur commentaire.
5. Le gestionnaire passe l'incident du parking « Résolu ».

**Périmètre**

| Sujet | Dans le lot 1 | Plus tard |
| --- | --- | --- |
| Comptes | Inscription par email et mot de passe avec le code de l'immeuble ; le résident choisit son lot | Lien magique (lot 3), validation du lot par le gestionnaire (lot 2) |
| Données de référence | Cabinet, résidence, immeubles, lots et parties communes créés par un script de seed | Interfaces d'administration (lot 2) |
| Rôles | Résident, gestionnaire | Admin du cabinet et artisan (lot 2), conseil syndical (lot 4) |
| Signalement | Titre, description, catégorie, lieu, une photo | Plusieurs photos, doublons, urgence par SMS (lot 3) |
| Statuts | Signalé → En cours → Résolu, ou Rejeté (hors périmètre) | Cycle complet avec artisan et devis (lot 2) |
| Suivi | Listes « Mes incidents » et « Incidents de ma résidence », page de détail, commentaires publics | Temps réel et notifications (lot 3) |
| Visibilité | Règles complètes du tableau « Qui le voit » | — |

**User stories du lot 1**, en version simplifiée :

- **US-01** : inscription par email et mot de passe avec le code de l'immeuble ; le résident choisit son lot, sans validation.
- **US-08** : signalement avec une seule photo.
- **US-31** : signalement dans les parties communes de la résidence ou d'un autre immeuble (version complète).
- **US-12** : file du gestionnaire triée par date, filtrée par résidence et par statut, sans temps réel.
- **US-13** : le gestionnaire passe l'incident « En cours », « Résolu » ou « Rejeté », avec un commentaire obligatoire.
- **US-22** : frise des statuts, mise à jour au rechargement de la page.
- **US-23** : commentaires publics uniquement.

**Contraintes de la formation couvertes**

- AuthN : inscription, connexion, déconnexion, mot de passe haché.
- AuthZ : deux rôles et des règles de visibilité qui dépendent du lieu de l'incident.
- Briques : fichiers (photo stockée dans S3 ou MinIO, servie par URL signée) et multi-tenant (`agency_id` et Row Level Security dès le départ, même avec un seul cabinet).
- Intégration externe : pas encore. Si elle doit figurer dès le lot 1, l'option la plus légère est un email envoyé au résident quand le statut change, via l'API de Brevo, appelée directement sans worker.

**Définition de « terminé »**

- L'application est déployée à une URL accessible, avec les données de démonstration chargées par le seed.
- Trois comptes de démonstration existent : deux résidents de deux immeubles différents et un gestionnaire.
- Les règles de visibilité sont couvertes par des tests automatisés, un test par ligne du tableau « Qui le voit ».
- Le README permet de lancer le projet en local en une commande (Docker Compose).

## Découpage en lots

Chaque lot ajoute une boucle de valeur complète à la précédente. Les lots 1 à 3 forment le MVP (les 22 user stories marquées « Oui »). À la fin du lot 3, toutes les contraintes de la formation sont couvertes : AuthN, rôles, intégration externe (SMS d'urgence) et quatre briques (multi-tenant, fichiers, temps réel, asynchrone).

| Lot | Boucle de valeur | User stories | Ce que le lot ajoute |
| --- | --- | --- | --- |
| 1 — Signaler et suivre | Un résident signale, le gestionnaire traite, le résident suit | US-01, 08, 31, 12, 13, 22, 23 (versions simplifiées) | AuthN, deux rôles et visibilité par lieu, fichiers, multi-tenant |
| 2 — Faire intervenir un artisan | Le gestionnaire confie l'incident à un artisan, qui fait un devis, intervient et le prouve ; le cabinet administre ses résidences | US-03, 04, 05, 06, 15, 16, 18, 19, 21, et versions complètes des US du lot 1 | Rôles admin et artisan, cycle de vie complet, devis PDF |
| 3 — Réagir vite | Une urgence déclenche un SMS ; chacun voit les changements en direct et reçoit ses notifications | US-02, 09, 11, 14, 24, 25 | Intégration SMS, temps réel, asynchrone (relances, confirmation automatique) |
| 4 — Gouverner et piloter | Le conseil syndical donne son avis, le gestionnaire prépare l'assemblée générale | US-07, 17, 20, 26, 27, 29 | Rôle conseil syndical, agenda, push |
| 5 — Intelligence et ouverture | Suggestions automatiques, tableau de bord, connexion au logiciel du cabinet | US-10, 28, 30 | IA, API |

**Stack suggérée** : front Next.js en PWA (les résidents signalent depuis leur téléphone) ; API NestJS (ou Spring Boot, Django) ; PostgreSQL ; Redis pour BullMQ et le Pub/Sub ; MinIO en local, S3 compatible en production ; Docker Compose.

**Points d'attention**

- Tester l'isolation à deux niveaux : entre cabinets (tenant) et, à l'intérieur d'une résidence, entre immeubles et entre lots. Un test par ligne du tableau « Qui le voit » est un bon point de départ.
- Ne jamais servir un fichier par une URL publique : URLs signées de courte durée, générées après contrôle d'accès.
- Modéliser les statuts comme une machine à états explicite, avec transitions autorisées par rôle : c'est là que se concentrent la plupart des bugs d'autorisation.
- RGPD : les photos peuvent montrer des personnes ou l'intérieur d'un logement. Prévoir une durée de conservation et la suppression à la demande.
