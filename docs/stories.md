# User Stories — CoproSignal

> One story = one shippable slice, written to be executed by an agent.
> Id format: `s<number>-<short-slug>` — reused in every pipeline file and in the branch name.

Source de toutes les stories : `docs/prd.md` (découpage initial). Référence vivante : `docs/brief.md`. Ses critères d'acceptation s'appliquent sauf mention contraire.

Les stories sont ordonnées par dépendance. Leur regroupement en lots de livraison relève de `docs/lots.md`, pas de ce fichier. Les ids s54 et s55, ajoutés après la première relecture, sont placés à leur rang de dépendance (s54 après s09, s55 après s48 depuis la revue du 2026-12-04) : un id ne se renumérote pas. De même, les ids s56, s59 et s60 viennent du recalibrage des notes du 2026-12-03, qui a découpé les stories notées 5 : s59 suit s44, s60 suit s62. s56, retirée le 2026-12-04 (ses transitions sont passées en s05 et s16, ce qui supprime la reprise des données), n'est pas réutilisée. s62, ajoutée par le découpage de s52 le 2026-12-03, suit s52. L'id s57 n'a jamais été attribué (le découpage prévu a été fusionné dans s56) et s58, retirée du périmètre le 2026-12-03 après relecture, n'est pas réutilisé. s61, ajoutée après cette même relecture, suit s15. s63 et s64 viennent de l'audit du lot initial du 2026-12-04 : s63 (email de changement de statut, séparé de s28) suit s61, s64 (mot de passe oublié) suit s08. s65 (suppression du compte d'un artisan ou d'un membre du personnel), ajoutée à la revue du même jour, suit s48.

## Story s01-resident-signup — Inscription avec le code de l'immeuble
Source: docs/prd.md

**As a** résident **I want** créer mon compte avec le code de mon immeuble et choisir mon lot **so that** j'accède aux incidents de ma résidence.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Une inscription avec un email, un mot de passe et un code d'immeuble valide crée un compte résident, rattaché à cet immeuble et à sa résidence.
- [ ] AC2 — À l'inscription, le résident choisit son lot parmi les lots de cet immeuble uniquement.
- [ ] AC3 — Un code d'immeuble inconnu refuse l'inscription et ne crée aucun compte.
- [ ] AC4 — Un email déjà utilisé refuse l'inscription.
- [ ] AC5 — Après une inscription, la valeur enregistrée pour le mot de passe est un hachage, différent du mot de passe saisi, et la connexion avec ce mot de passe réussit.
- [ ] AC6 — Un résident et le gestionnaire du seed peuvent se connecter avec leur email et leur mot de passe ; des identifiants faux sont refusés avec un message qui ne dit pas lequel est faux.
- [ ] AC7 — Après déconnexion, aucune page authentifiée n'est accessible avec l'ancienne session.

### Dependencies
Aucune. Première story.

### Agentic notes
- **Le seed :** la Fondation pose le mécanisme de seed (`docs/chiffrage.md`). Cette story y ajoute le jeu de démonstration, en tâche de la story. Il contient un cabinet, la résidence « Les Jardins du Parc » avec les bâtiments A et B, leurs lots, les parties communes de la résidence (parking, portail…) et de chaque immeuble (hall, ascenseur…), un gestionnaire rattaché à la résidence, et deux résidents (Marie en B, Paul en A). C'est le scénario de la boucle centrale dans le brief.
- **Multi-tenant** (contrainte du PRD) : le socle d'isolation vient de la Fondation ; cette story l'applique à ses propres données, qui portent chacune leur cabinet.
- **Pas de validation du lot** par le gestionnaire ici : elle arrive en s14.
- **PWA :** les écrans résident sont pensés mobile d'abord.
- **Futur client natif** (contrainte du PRD) : l'authentification ne doit pas dépendre uniquement d'un cookie de session lié au front web. À trancher par `/ztp-architect`.

## Story s02-report-incident — Signaler un incident avec une photo
Source: docs/prd.md

**As a** résident **I want** signaler un incident avec un titre, une description, une catégorie, un lieu et une photo **so that** le syndic intervienne.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Un signalement valide (titre, description, catégorie, lieu, une photo) est enregistré au statut « Signalé », et le résident voit un accusé de réception immédiat.
- [ ] AC2 — Les lieux proposés sont : son propre lot, les parties communes de la résidence, et les parties communes de **chaque** immeuble de la résidence (US-31). Les lots des autres résidents ne sont jamais proposés.
- [ ] AC3 — Une requête qui vise le lot d'un autre résident, ou un lieu d'une autre résidence, est refusée côté serveur, même forgée hors de l'interface.
- [ ] AC4 — Un champ obligatoire manquant affiche une erreur sur ce champ et n'enregistre rien.
- [ ] AC5 — Une photo de plus de 10 Mo, ou un fichier qui n'est pas une image, est refusé.
- [ ] AC6 — « Mes incidents » liste les incidents que j'ai signalés, du plus récent au plus ancien, avec leur statut.
- [ ] AC7 — La photo n'est jamais servie par une URL publique : elle n'est accessible que par un lien temporaire délivré après contrôle d'accès.

### Dependencies
s01.

### Agentic notes
- Le brief (US-08, US-31) décrit l'organisation résidence / immeuble / lot dans sa section « Résidence, immeuble, lot ».
- La liste des catégories n'est pas définie dans le brief. Il faut une liste fixe, à proposer en research.
- Une seule photo ici. Plusieurs photos arrivent en s26.
- **Piège :** contrôler le lieu côté serveur, pas seulement dans le formulaire.
- **Stockage privé :** le stockage sans URL publique et les liens temporaires viennent de la Fondation. Cette story les utilise ; AC7 vérifie qu'elle ne les contourne pas.

## Story s03-incident-visibility — Voir les incidents de ma résidence selon leur lieu
Source: docs/prd.md

**As a** résident **I want** voir les incidents des parties communes qui me concernent, et seulement eux **so that** je sache ce qui est déjà signalé sans voir le logement des autres.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Un incident d'une partie commune de la résidence est visible par tous les résidents de la résidence, quel que soit leur immeuble.
- [ ] AC2 — Un incident d'une partie commune d'un immeuble est visible par les résidents de cet immeuble.
- [ ] AC3 — Un incident d'une partie commune d'un immeuble est visible par son auteur, même s'il habite un autre immeuble.
- [ ] AC4 — Un incident d'une partie commune d'un immeuble est invisible pour un résident d'un autre immeuble qui n'en est pas l'auteur, en liste comme en accès direct par identifiant.
- [ ] AC5 — Un incident privatif (lot) est visible par son auteur.
- [ ] AC6 — Un incident privatif est invisible pour tout autre résident, y compris un voisin du même immeuble, en liste comme en accès direct.
- [ ] AC7 — Isolation entre cabinets : un utilisateur d'un cabinet n'accède à aucun incident d'un autre cabinet, même avec un identifiant valide.
- [ ] AC8 — Le lien vers la photo d'un incident n'est délivré qu'à un utilisateur qui voit cet incident.
- [ ] AC9 — « Incidents de ma résidence » liste exactement les incidents que AC1 à AC6 rendent visibles, avec leur page de détail.

### Dependencies
s02.

### Agentic notes
- **Risque (complexité 4).** C'est le cœur de l'autorisation du produit, et la plupart des fuites viennent d'ici. Le tableau « Qui le voit » du brief est la spécification. Le PRD exige un test par ligne de ce tableau et un test d'isolation entre deux cabinets.
- **Piège :** la règle doit s'appliquer au même endroit pour la liste, le détail et les fichiers, pas recopiée à chaque écran. Le brief suggère une approche par attributs (ABAC) ; le choix revient à `/ztp-architect`.
- Le seed doit contenir un second cabinet pour tester AC7.
- **Stockage privé :** les liens temporaires viennent de la Fondation. AC8 vérifie seulement qu'ils ne sont délivrés qu'après la règle de visibilité.
- La visibilité du gestionnaire et de l'admin du cabinet est traitée en s04, celle de l'abonné « Moi aussi » en s27, celle du conseil syndical en s39, celle de l'artisan en s19.
- Scénario du brief : Paul (A) voit l'éclairage du parking signalé par Marie (B), mais pas la fuite sous l'évier de Marie.

## Story s04-manager-queue — File des incidents du gestionnaire
Source: docs/prd.md

**As a** gestionnaire **I want** une file des incidents de mon portefeuille, filtrable **so that** je les prenne en charge.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — La file liste les incidents de toutes les résidences de mon portefeuille, y compris les incidents privatifs, du plus récent au plus ancien.
- [ ] AC2 — Un incident d'une résidence hors de mon portefeuille n'apparaît pas dans la file et n'est pas accessible en accès direct.
- [ ] AC3 — Le filtre par résidence ne garde que les incidents de la résidence choisie.
- [ ] AC4 — Le filtre par statut ne garde que les incidents du statut choisi.
- [ ] AC5 — Le gestionnaire ouvre la page de détail d'un incident de sa file, photo comprise.
- [ ] AC6 — Un résident n'a pas accès à la file du gestionnaire.
- [ ] AC7 — L'admin du cabinet voit, dans la même file, les incidents de toutes les résidences de son cabinet, et d'aucun autre cabinet.

### Dependencies
s03.

### Agentic notes
- Le portefeuille est défini par le seed ; il devient administrable en s12.
- Pas de temps réel ici : il arrive en s33. Le tri par urgence et les autres filtres arrivent en s17.
- Il faut un second gestionnaire et une seconde résidence dans le seed pour tester AC2. Le seed ajoute un admin du cabinet pour AC7 ; l'admin n'a pas encore d'écran d'administration avant s09.

## Story s05-update-incident-status — Faire avancer un incident et suivre sa frise
Source: docs/prd.md

**As a** gestionnaire **I want** prendre en charge un incident, le résoudre ou le déclarer hors périmètre, avec un commentaire **so that** le résident sache où il en est.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Les statuts sont ceux du cycle de vie du brief. Les transitions ouvertes par cette story sont exactement : Signalé → Qualifié (prise en charge), Qualifié → Résolu (résolution sans intervention), Qualifié → Hors périmètre (motif « hors périmètre du syndic »), Hors périmètre → Clôturé. Toute autre transition est refusée tant que la story qui l'ouvre n'est pas livrée.
- [ ] AC2 — Un changement de statut sans commentaire est refusé.
- [ ] AC3 — Seul un gestionnaire du portefeuille de l'incident ou l'admin du cabinet peut changer son statut. Un résident, ou un gestionnaire hors portefeuille, est refusé.
- [ ] AC4 — Chaque changement de statut est enregistré avec l'ancien statut, le nouveau, son auteur, sa date et son commentaire.
- [ ] AC5 — La page de détail affiche la frise des statuts, avec leurs dates et leurs commentaires, à toute personne qui voit l'incident.
- [ ] AC6 — Après un changement de statut, le résident voit le nouveau statut au rechargement de la page.

### Dependencies
s04.

### Agentic notes
- **Décision humaine du 2026-12-04** (revue du découpage) : cette story utilise d'emblée les statuts définitifs du brief, au lieu de statuts provisoires (Signalé, En cours, Résolu, Rejeté) remplacés plus tard. Il n'y a donc jamais de reprise de données de statut. L'ancienne s56 (cycle de vie complet, complexité 5) est retirée : ses transitions sont ici, et la qualification qui accompagne « Qualifié » est en s16.
- **Machine à états explicite**, pilotée par la table ci-dessous : chaque story n'active que ses propres transitions, sans réécrire le modèle. Source : le diagramme du brief (`docs/brief-diagrams/cycle-de-vie-incident.png`) plus les écarts décidés les 2026-12-03 et 2026-12-04.

  | De | Vers | Story |
  |---|---|---|
  | Signalé | Qualifié | s05 (prise en charge) ; s16 y ajoute la qualification |
  | Signalé | Fusionné | s29 |
  | Qualifié | Hors périmètre | s05 |
  | Hors périmètre | Clôturé | s05 |
  | Qualifié | Résolu | s05 — **écart au diagramme**, résolution sans intervention |
  | Qualifié | Assigné | s19 |
  | Assigné | Qualifié | s20, refus de l'artisan |
  | Assigné | Devis déposé | s22 |
  | Devis déposé | Devis validé | s23 |
  | Devis déposé | Assigné | s23 — **écart au diagramme**, devis refusé |
  | Devis déposé | Avis du conseil | s40 |
  | Avis du conseil | Devis validé | s40 |
  | Avis du conseil | Assigné | s40 — **écart au diagramme**, devis refusé (même écart que Devis déposé → Assigné) |
  | Devis validé | Travaux faits | s24 |
  | Travaux faits | Résolu | s24 |
  | Résolu | Clôturé | s37 |
  | Résolu | Assigné | s37, réouverture (vers Qualifié si aucun artisan n'était assigné) |
  | Clôturé | Assigné | s37 — **écart au diagramme**, réouverture jusqu'à J+15 après « Résolu » (vers Qualifié si aucun artisan n'était assigné) |

- **Affichage :** « Qualifié » remplace l'ancien « En cours ». Son libellé côté résident (par exemple « Pris en charge ») se tranche au design ; le statut stocké reste celui du brief.
- **Hors périmètre** correspond au motif « hors périmètre du syndic » (US-13). Le brief le vise surtout pour le privatif ; la nature commune ou privative n'existe qu'avec s16, donc ici aucun filtre sur la nature.
- Hors périmètre → Clôturé : immédiat ou par une action du gestionnaire ? Le diagramme ne le précise pas ; à trancher en research.
- Sans Qualifié → Résolu, aucune résolution ne serait possible avant s24 : c'est ce qui garde la boucle signaler → traiter → suivre en état de marche.
- Scénario : parking « Qualifié » avec le commentaire « Électricien prévu jeudi », fuite privative « Hors périmètre », puis parking « Résolu ».

## Story s06-public-comments — Commenter un incident
Source: docs/prd.md

**As a** participant à un incident **I want** écrire un commentaire public **so that** on échange des précisions.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — Un utilisateur qui voit un incident peut y publier un commentaire non vide, affiché avec son auteur et sa date.
- [ ] AC2 — Un utilisateur qui ne voit pas l'incident ne peut ni lire ni écrire ses commentaires.
- [ ] AC3 — Les commentaires s'affichent dans l'ordre chronologique sur la page de détail.
- [ ] AC4 — Un commentaire vide est refusé.

### Dependencies
s05.

### Agentic notes
- Le droit de commenter réutilise exactement la règle de visibilité de s03 et s04.
- Les commentaires internes arrivent en s21, le temps réel en s34.
- Le contenu des commentaires est saisi par les utilisateurs : il faut l'échapper à l'affichage.

## Story s07-staff-two-factor — Double authentification du personnel
Source: docs/prd.md

**As a** gestionnaire, admin du cabinet ou super-admin **I want** une double authentification obligatoire **so that** un mot de passe volé ne suffise pas à accéder au portefeuille.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — À sa première connexion, un gestionnaire, un admin ou le super-admin sans second facteur doit en enrôler un avant d'accéder à quoi que ce soit.
- [ ] AC2 — Une fois enrôlé, la connexion exige un code valide en plus du mot de passe.
- [ ] AC3 — Un code faux ou expiré refuse la connexion.
- [ ] AC4 — Une connexion d'un résident ne demande pas de second facteur.
- [ ] AC5 — Après 5 codes faux d'affilée, toute tentative est refusée pendant 15 minutes, même avec un code valide.
- [ ] AC6 — L'admin du cabinet réinitialise le second facteur d'un gestionnaire de son cabinet, et le super-admin celui d'un admin de cabinet. Le compte réinitialisé doit en enrôler un nouveau à sa connexion suivante.
- [ ] AC7 — Chaque réinitialisation est journalisée avec son auteur, le compte visé et sa date. Un admin ne peut pas réinitialiser un compte d'un autre cabinet.

### Dependencies
s04.

### Agentic notes
- Le type de second facteur (TOTP par application d'authentification, probablement) est à trancher en research. Il doit être gratuit et sans service externe payant (contrainte de budget).
- Les comptes du seed doivent pouvoir s'enrôler pour la démonstration.
- **Super-admin :** cette story ajoute au seed de démonstration un compte super-admin (s08 s'en sert ensuite), et lui donne l'écran qui liste les admins de cabinet pour AC6. Cet écran ne montre que les comptes, jamais de donnée métier (s08 AC7).
- **Cette story modifie le comportement de s01 :** pour un gestionnaire ou un admin, la connexion de s01 AC6 exige désormais aussi le second facteur. Le test de s01 AC6 sur le gestionnaire du seed est à adapter dans le plan de cette story, comme un changement de comportement voulu ; la partie résident de ce test reste inchangée (AC4).
- Le seuil de 5 essais et la durée de 15 minutes sont des valeurs proposées par l'agent, à confirmer à la validation du plan.
- Codes de secours : non demandés par le PRD. À signaler en research, sans les ajouter d'office.
- **Décision humaine du 2026-12-04** (audit du lot initial) : le super-admin, compte le plus puissant, est soumis à la 2FA (AC1), et un second facteur perdu se réinitialise (AC6, AC7). La réinitialisation de celui du super-admin lui-même est une procédure d'exploitation, à décrire dans `docs/deployment.md`.
- L'admin n'a pas d'écran d'administration avant s09 : AC6 apporte le sien, limité à la liste des gestionnaires du cabinet.

## Story s08-create-agency — Création d'un cabinet par le super-admin
Source: docs/prd.md

**As a** super-admin **I want** créer un cabinet et inviter son admin **so that** un nouveau syndic utilise la plateforme.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Le super-admin crée un cabinet avec son nom et son SIRET, et invite son premier admin par email.
- [ ] AC2 — L'admin invité définit son mot de passe et enrôle son second facteur via le lien d'invitation, puis accède à son cabinet.
- [ ] AC3 — Un lien d'invitation expiré ou déjà utilisé est refusé.
- [ ] AC4 — Seul le super-admin peut créer un cabinet.
- [ ] AC5 — Un SIRET mal formé est refusé.
- [ ] AC6 — Un syndic bénévole peut être créé comme un cabinet sans SIRET.
- [ ] AC7 — Le super-admin ne voit aucune donnée métier d'un cabinet (résidences, résidents, incidents, fichiers), même par accès direct.

### Dependencies
s07.

### Agentic notes
- C'est le premier envoi d'email du produit, sauf si s64 est livrée avant : le fournisseur d'email doit être gratuit ou en mode test. Le choix revient à `/ztp-architect`.
- Le compte super-admin vient du seed de démonstration. Sa création en production, sans seed ni mot de passe connu, est une procédure d'exploitation qui relève de `docs/deployment.md` (jalon 04).
- AC6 découle du PRD (syndics bénévoles traités comme un cabinet d'une seule résidence). Le caractère facultatif du SIRET pour un bénévole est à confirmer en research.

## Story s64-password-reset — Réinitialiser un mot de passe oublié
Source: docs/prd.md

**As a** utilisateur **I want** réinitialiser mon mot de passe par un lien reçu par email **so that** je retrouve l'accès sans appeler le syndic.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Une demande de réinitialisation envoie à l'adresse du compte un lien qui permet de choisir un nouveau mot de passe ; l'ancien est ensuite refusé.
- [ ] AC2 — La demande pour un email inconnu affiche le même message que pour un email connu.
- [ ] AC3 — Un lien de plus de 30 minutes, ou déjà utilisé, est refusé.
- [ ] AC4 — Après la réinitialisation, les sessions déjà ouvertes du compte sont fermées.
- [ ] AC5 — La réinitialisation ne contourne pas le second facteur d'un gestionnaire, d'un admin ou du super-admin : il reste exigé à la connexion suivante.

### Dependencies
s07.

### Agentic notes
- **Décision humaine du 2026-12-04** (audit du lot initial) : absente du brief, ajoutée au périmètre du PRD. Sans elle, un utilisateur qui oublie son mot de passe n'a aucun recours dans l'outil.
- La durée de 30 minutes est une valeur proposée par l'agent, à confirmer à la validation du plan.
- Le lien magique (s25) reste une story à part : il évite le mot de passe, il ne le remplace pas.
- **Futur client natif :** comme pour s25, l'URL du lien ne doit pas empêcher un jour d'ouvrir l'application.
- Si cette story est livrée avant s08, c'est elle qui branche le fournisseur d'email (choix de `/ztp-architect`).

## Story s09-manage-residences — Gérer résidences, immeubles et lots
Source: docs/prd.md

**As a** admin du cabinet **I want** créer une résidence avec ses immeubles et ses lots **so that** les incidents y soient localisés.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — L'admin crée une résidence avec son nom et son adresse, et au moins un immeuble. Une résidence sans immeuble est refusée.
- [ ] AC2 — Une adresse trouvée par l'API Adresse est enregistrée avec sa position géographique ; une adresse introuvable est refusée.
- [ ] AC3 — Si l'API Adresse ne répond pas, l'admin voit une erreur explicite, et rien n'est enregistré avec une adresse non validée.
- [ ] AC4 — L'admin ajoute, modifie et supprime des lots (libellé, étage, escalier) dans un immeuble.
- [ ] AC5 — Un lot rattaché à un résident ou à un incident ne peut pas être supprimé.
- [ ] AC6 — L'admin ajoute un immeuble à une résidence existante. Chaque immeuble reçoit un code d'adhésion unique.
- [ ] AC7 — Un admin ne voit et ne modifie que les résidences de son cabinet.
- [ ] AC8 — L'admin, et le gestionnaire pour les résidences de son portefeuille, voient le code d'adhésion de chaque immeuble, à transmettre aux résidents.

### Dependencies
s08.

### Agentic notes
- **Risque (complexité 4).** Première intégration d'un service externe (API Adresse). Sa panne ne doit jamais laisser une adresse non validée en base.
- Brief : US-05 et la section « Résidence, immeuble, lot ».
- L'API Adresse (data.gouv.fr) est gratuite et sans clé. Il faut la simuler dans les tests.
- **Super-admin :** la matrice du brief lui donne « Gérer résidences, immeubles, lots, gestionnaires », mais s08 AC7 lui interdit toute donnée métier d'un cabinet, et seul s46 l'ouvre temporairement. Décision de l'agent, à confirmer en research : hors de cette story et de s12, le super-admin ne gère que la création du cabinet et de son premier admin (s08).
- Le masquage du niveau immeuble pour une résidence d'un seul immeuble est en s54.
- **AC8, ajouté le 2026-12-04** (audit du lot initial) : sans lui, personne ne connaît le code que le résident saisit en s01. La régénération du code reste en s15.
- **Fenêtre d'invariant :** une résidence créée ici n'a pas encore de gestionnaire. Ses incidents ne sont vus que de l'admin (s04 AC7) jusqu'à ce qu'un gestionnaire lui soit attribué en s12.

## Story s54-hide-building-level — Masquer le niveau immeuble d'une résidence à un seul immeuble
Source: docs/prd.md

**As a** résident d'une résidence d'un seul immeuble **I want** ne pas avoir à choisir un immeuble **so that** le signalement reste simple.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — Pour une résidence d'un seul immeuble, le choix du lieu au signalement ne propose pas de niveau immeuble : il liste directement le lot et les parties communes.
- [ ] AC2 — Pour une telle résidence, les listes et le détail d'un incident n'affichent pas le nom de l'immeuble.
- [ ] AC3 — Dès qu'un second immeuble est ajouté (s09 AC6), le niveau immeuble réapparaît partout.

### Dependencies
s09.

### Agentic notes
- Brief : « Une résidence peut ne compter qu'un seul immeuble. Dans ce cas, l'interface masque le niveau immeuble. » Touche les écrans de s02 et s03.
- **Piège :** c'est un masquage d'affichage. Le modèle garde l'immeuble, et les règles de visibilité de s03 ne changent pas.

## Story s10-import-units-csv — Importer les lots par CSV
Source: docs/prd.md

**As a** admin du cabinet **I want** importer les lots d'un immeuble depuis un fichier CSV **so that** je n'aie pas à les saisir un par un.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — Un CSV valide crée tous ses lots dans l'immeuble choisi.
- [ ] AC2 — Si une ligne est invalide, aucun lot n'est créé, et l'admin voit la liste des lignes en erreur avec leur motif.
- [ ] AC3 — Un lot déjà présent (même libellé dans le même immeuble) est signalé et n'est pas dupliqué.

### Dependencies
s09.

### Agentic notes
- Le format des colonnes (libellé, étage, escalier) est à documenter et à fournir comme modèle téléchargeable. Les décisions de format se prennent en research.
- **Piège :** encodage et séparateur. Un CSV exporté d'Excel en français utilise souvent `;`.

## Story s11-common-areas — Définir les parties communes
Source: docs/prd.md

**As a** admin du cabinet **I want** définir les parties communes de la résidence et de chaque immeuble **so that** les signalements soient bien classés.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — L'admin ajoute, renomme et supprime une partie commune, rattachée soit à la résidence, soit à un immeuble.
- [ ] AC2 — Les lieux proposés au signalement (s02) reflètent la liste à jour.
- [ ] AC3 — Une partie commune qui a des incidents ne peut pas être supprimée ; elle peut être désactivée et n'est alors plus proposée.
- [ ] AC4 — Le changement de rattachement (résidence ↔ immeuble) d'une partie commune qui a des incidents est refusé.

### Dependencies
s09.

### Agentic notes
- Brief : US-06. AC3 est une décision de l'agent, prise pour garder l'historique ; à confirmer en research.
- **Piège de visibilité :** déplacer une partie commune de la résidence vers un immeuble (ou l'inverse) changerait qui voit ses incidents existants (s03). Le changement de rattachement d'une partie commune qui a des incidents doit être refusé.
- Renommer une partie commune renomme le lieu des incidents existants : c'est attendu.

## Story s12-invite-managers — Inviter les gestionnaires et répartir le portefeuille
Source: docs/prd.md

**As a** admin du cabinet **I want** inviter des gestionnaires et leur attribuer des résidences **so that** le portefeuille soit réparti.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — L'admin invite un gestionnaire par email. Celui-ci définit son mot de passe et enrôle son second facteur via le lien.
- [ ] AC2 — L'admin attribue une ou plusieurs résidences à un gestionnaire, puis peut les réaffecter.
- [ ] AC3 — Le retrait du dernier gestionnaire d'une résidence est refusé.
- [ ] AC4 — Après une réaffectation, l'ancien gestionnaire ne voit plus les incidents de la résidence retirée.
- [ ] AC5 — Chaque attribution, retrait ou changement de rôle est journalisé avec son auteur et sa date.
- [ ] AC6 — L'admin voit la liste des résidences qui n'ont aucun gestionnaire.
- [ ] AC7 — Un même compte peut être à la fois résident d'un lot et gestionnaire ou admin (syndic bénévole) : il cumule les droits de chaque rôle.

### Dependencies
s09.

### Agentic notes
- **Risque (complexité 4).** Portefeuille, cumul des rôles sur un même compte et journalisation. Une erreur ici ouvre ou ferme l'accès à des résidences entières.
- Brief : US-03, qui dit « immeubles ». Le PRD et le modèle du brief parlent de portefeuille de **résidences** ; on suit le PRD.
- AC5 répond à la contrainte du PRD sur la journalisation des changements de rôle.
- AC7 répond au PRD : un syndic bénévole est à la fois admin, gestionnaire et résident. **Piège :** les contrôles d'accès ne doivent pas supposer un seul rôle par compte.
- AC6 couvre la fenêtre laissée par s09, où une résidence peut exister sans gestionnaire.

## Story s13-quote-threshold — Seuil de validation des devis par résidence
Source: docs/prd.md

**As a** admin du cabinet **I want** fixer le seuil de validation des devis de chaque résidence **so that** les devis importants suivent la bonne règle.

### Complexity
1

### Acceptance criteria
- [ ] AC1 — L'admin définit un seuil en euros pour chaque résidence de son cabinet.
- [ ] AC2 — Un seuil négatif ou non numérique est refusé.
- [ ] AC3 — Seul l'admin du cabinet peut modifier le seuil.

### Dependencies
s09.

### Agentic notes
- Le seuil se compare au montant d'un devis (s23, s40). HT ou TTC : à trancher en research, car le brief dit seulement « montant HT et TTC saisis à part pour le seuil ».
- Le brief ne détaille aucun autre paramètre du cabinet ; ne pas en inventer.

## Story s14-validate-resident-unit — Validation du lot d'un résident
Source: docs/prd.md

**As a** gestionnaire **I want** valider le lot choisi par un nouveau résident **so that** personne ne se rattache au logement d'un autre.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Un résident qui s'inscrit est « en attente » jusqu'à la validation de son lot.
- [ ] AC2 — Tant qu'il est en attente, il ne peut ni signaler ni voir les incidents de la résidence.
- [ ] AC3 — Le gestionnaire du portefeuille voit les résidents en attente et peut valider ou refuser leur lot.
- [ ] AC4 — Un résident validé obtient les droits de s02 et s03 ; un résident refusé n'obtient aucun accès.

### Dependencies
s12.

### Agentic notes
- Brief : US-01 (« compte en attente jusqu'à validation du lot »). Cette story modifie le comportement de s01 et de s02 : un résident tout juste inscrit ne peut plus signaler ni voir la résidence avant validation. Les tests de s01 et s02 qui supposent un accès immédiat sont à adapter dans le plan de cette story, comme un changement de comportement voulu.
- Les résidents inscrits avant cette story doivent être considérés comme validés. C'est une donnée existante à traiter.

## Story s15-invite-resident — Inviter un résident et régénérer le code d'immeuble
Source: docs/prd.md

**As a** gestionnaire **I want** inviter un résident par email et régénérer le code d'un immeuble **so that** l'accès à la résidence reste maîtrisé.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — Le gestionnaire invite un résident par email sur un lot donné. Le résident crée son compte via le lien et il est rattaché à ce lot sans attente de validation.
- [ ] AC2 — Le gestionnaire régénère le code d'un immeuble de son portefeuille. L'ancien code est alors refusé à l'inscription.
- [ ] AC3 — Un gestionnaire ne peut ni inviter ni régénérer de code hors de son portefeuille.

### Dependencies
s14.

### Agentic notes
- Brief : section « Authentification » et US-01 (« code régénérable »).
- **Pièges :**
  - un lot peut avoir plusieurs occupants (propriétaire et locataire). Inviter sur un lot déjà occupé est donc permis ;
  - les résidents inscrits avec l'ancien code et encore en attente (s14) restent en attente : la régénération n'annule pas leur inscription ;
  - une invitation non utilisée doit expirer.

## Story s61-staff-report-incident — Signaler un incident pour un résident
Source: docs/prd.md

**As a** gestionnaire **I want** enregistrer un incident reçu par téléphone ou par email **so that** tous les signalements passent par l'outil, même ceux qui n'y arrivent pas.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Le gestionnaire signale un incident (titre, description, catégorie, lieu, une photo facultative) dans une partie commune ou un lot d'une résidence de son portefeuille. L'admin du cabinet le peut dans toutes les résidences du cabinet.
- [ ] AC2 — Un lieu hors du portefeuille du gestionnaire, ou d'un autre cabinet, est refusé côté serveur, même par une requête forgée hors de l'interface.
- [ ] AC3 — Le gestionnaire peut désigner le résident pour le compte duquel il signale, parmi les résidents validés de la résidence. Pour un incident privatif, la désignation est obligatoire, et seuls les résidents de ce lot peuvent être désignés.
- [ ] AC4 — Le résident désigné a sur l'incident la même visibilité que l'auteur, et l'incident apparaît dans ses « Mes incidents ».
- [ ] AC5 — L'incident indique qu'il a été saisi par le gestionnaire, et pour le compte de qui.
- [ ] AC6 — Un résident ne peut pas signaler pour le compte d'un autre.

### Dependencies
s04, s14.

### Agentic notes
- **Pour les stories suivantes :** partout où une story parle de « l'auteur » d'un incident (notifications, confirmation, fusion, créneau, SMS), le résident désigné est traité comme l'auteur. s63, s29, s37, s42 et s55 le disent explicitement.
- **Risque (complexité 4).** C'est une nouvelle ligne de visibilité : le résident désigné obtient les droits de l'auteur. Elle doit passer par la règle unique de s03, pas par un cas particulier.
- **Source :** la matrice du brief (« Signaler dans une partie commune » et « Signaler dans une partie privative » : gestionnaire Portefeuille, admin Oui). Ajoutée le 2026-12-03 après relecture du découpage, par décision humaine.
- **Hypothèse du PRD :** pendant le pilote, le gestionnaire tient un registre des signalements reçus hors outil. Cette story permet de les saisir dans l'outil, ce qui sert le signal « 70 % des signalements passent par CoproSignal ». Pour la mesure, il faut distinguer un signalement saisi par le personnel d'un signalement fait par un résident (AC5).
- La photo est facultative ici, contrairement à s02 : un appel téléphonique n'en fournit pas. C'est une décision de l'agent, à confirmer en research.
- La désignation d'un résident est facultative pour une partie commune (un constat du gestionnaire lui-même), et obligatoire pour un lot privatif (AC3) : sans elle, personne dans le lot ne verrait l'incident.

## Story s63-status-email — Prévenir l'auteur par email d'un changement de statut
Source: docs/prd.md

**As a** résident **I want** recevoir un email quand le statut de mon incident change **so that** je n'aie pas à revenir vérifier.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — À chaque changement de statut, l'auteur de l'incident et le résident désigné (s61) reçoivent un email avec le titre de l'incident, son nouveau statut et le commentaire du changement.
- [ ] AC2 — L'email ne contient que ce que le destinataire voit sur la page de détail. Son lien mène à l'incident et exige une connexion.
- [ ] AC3 — La personne qui fait le changement ne reçoit pas d'email pour sa propre action.
- [ ] AC4 — L'envoi est asynchrone : une panne du fournisseur d'email ne bloque pas le changement de statut, et l'envoi est réessayé.

### Dependencies
s05, s61.

### Agentic notes
- **Risque (complexité 4).** C'est le premier envoi asynchrone d'événements du produit. Le mécanisme (file, tâche de fond) est un choix de `/ztp-architect` ; s28, s29, s41 et s55 le réutiliseront.
- **Découpage du 2026-12-04** (audit du lot initial) : séparée de s28 pour que le résident, qui se connecte rarement (PRD), sache que son incident avance sans dépendre des abonnés ni de l'artisan.
- Brief : US-24, partie email. Pas de préférences avant s35 : l'email est toujours envoyé.
- **Tests :** ils simulent le fournisseur ; aucun vrai email.
- **Futur client natif :** la logique de notification ne vit pas dans le front.

## Story s16-qualify-incident — Qualifier un incident
Source: docs/prd.md

**As a** gestionnaire **I want** qualifier un incident (catégorie, priorité, partie commune ou privative) **so that** je décide qui le prend en charge.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — La prise en charge d'un incident « Signalé » (s05) exige désormais une catégorie, une priorité et sa nature (commune ou privative). L'incident passe « Qualifié », et la qualification est enregistrée avec son auteur et sa date.
- [ ] AC2 — Une qualification sans catégorie, sans priorité ou sans nature est refusée.
- [ ] AC3 — Un incident déjà « Qualifié », y compris pris en charge avant cette story sans qualification, peut être qualifié ou requalifié sans changer de statut.
- [ ] AC4 — Seul un gestionnaire du portefeuille ou l'admin du cabinet peut qualifier.
- [ ] AC5 — La catégorie, la priorité et la nature apparaissent sur la page de détail et dans la file du gestionnaire.

### Dependencies
s05, s12.

### Agentic notes
- **Découpage revu le 2026-12-04 :** les transitions du cycle de vie sont en s05 depuis le retrait de s56. Cette story ajoute la qualification au passage « Qualifié ». Sa valeur propre : la priorité existe, ce qui permet le tri de s17 et les échéances de s41.
- **Cette story modifie le comportement de s05 :** la prise en charge Signalé → Qualifié exige désormais la qualification. Le test de s05 AC1 sur cette transition est à adapter dans le plan de cette story, comme un changement de comportement voulu.
- AC3 couvre les incidents pris en charge entre s05 et cette story : leurs champs de qualification sont vides, pas faux. Aucune reprise de données.
- Les valeurs de priorité ne sont pas dans le brief. Les délais de US-17 (24 h, 72 h, 15 jours) suggèrent trois niveaux ; à confirmer en research.
- La catégorie choisie par le résident (s02) peut être corrigée ici.

## Story s17-manager-queue-full — File complète du gestionnaire
Source: docs/prd.md

**As a** gestionnaire **I want** une file triée par urgence et ancienneté, avec plus de filtres **so that** je priorise.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — Par défaut, la file est triée par priorité décroissante, puis par ancienneté (le plus ancien d'abord).
- [ ] AC2 — Le filtre par immeuble ne garde que les incidents de cet immeuble.
- [ ] AC3 — Le filtre par catégorie ne garde que les incidents de cette catégorie.
- [ ] AC4 — Les filtres se combinent entre eux et avec ceux de s04.

### Dependencies
s16.

### Agentic notes
- Brief : US-12, version complète sans le temps réel, qui arrive en s33.
- Un incident non qualifié (s16) n'a pas encore de priorité : sa place dans le tri est à décider en research. Il paraît logique de le mettre en tête, puisqu'il reste à qualifier.

## Story s18-reference-contractor — Référencer un artisan
Source: docs/prd.md

**As a** admin du cabinet **I want** référencer un artisan par email avec ses métiers et sa zone **so that** je puisse lui confier des interventions.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — L'admin référence un artisan avec son email, sa raison sociale, ses métiers (liste fixe) et sa zone d'intervention. Une invitation est envoyée.
- [ ] AC2 — L'artisan crée son compte via l'invitation, puis accède à un espace artisan vide.
- [ ] AC3 — L'admin désactive un artisan : il apparaît « désactivé » dans la liste des artisans du cabinet, et l'admin peut le réactiver.
- [ ] AC4 — Un artisan ne voit aucune donnée du cabinet tant qu'aucune mission ne lui est assignée.

### Dependencies
s12.

### Agentic notes
- **Risque (complexité 4).** Nouveau rôle, l'artisan, externe au cabinet. Il ne doit rien voir tant qu'aucune mission ne lui est assignée.
- Brief : US-04.
- Le format de la zone d'intervention (communes, départements, rayon) n'est pas défini ; à trancher en research.
- Un artisan qui travaille pour plusieurs cabinets avec un seul compte relève de s44. Avant s44, le comportement face à un email d'artisan déjà inscrit dans un autre cabinet est à décider en research : refuser explicitement est le plus sûr.

## Story s19-assign-contractor — Assigner un incident à un artisan
Source: docs/prd.md

**As a** gestionnaire **I want** assigner un incident qualifié à un artisan référencé **so that** l'intervention soit lancée.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Pour un incident « Qualifié », le gestionnaire du portefeuille ou l'admin voit les artisans actifs du cabinet, filtrés par le métier qui correspond à la catégorie et par la zone de la résidence.
- [ ] AC2 — Assigner un artisan passe l'incident « Assigné », et l'artisan reçoit un email.
- [ ] AC3 — L'artisan voit, dans son espace, les incidents qui lui sont assignés, avec leurs photos, quel que soit leur lieu (y compris un lot privatif).
- [ ] AC4 — L'artisan ne voit aucun incident qui ne lui est pas assigné, en liste comme en accès direct.
- [ ] AC5 — Assigner un artisan désactivé ou d'un autre cabinet est refusé.

### Dependencies
s16, s18.

### Agentic notes
- **Risque (complexité 4).** La visibilité de l'artisan traverse les règles de lieu de s03 : il voit des lots privatifs, mais seulement ceux de ses missions.
- Brief : US-15, sauf l'acceptation et la relance, qui sont en s20.
- AC3 et AC4 complètent la règle de visibilité de s03 avec la ligne « Artisan : Assigné » de la matrice.
- La correspondance entre catégories et métiers est à définir en research.

## Story s20-accept-mission — Accepter ou refuser une mission
Source: docs/prd.md

**As a** artisan **I want** accepter ou refuser une mission **so that** je gère mon planning.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — L'artisan accepte une mission assignée, et l'acceptation est enregistrée avec sa date.
- [ ] AC2 — L'artisan refuse une mission avec un motif obligatoire. L'incident revient « Qualifié », et le motif est visible du gestionnaire.
- [ ] AC3 — Un refus sans motif est refusé.
- [ ] AC4 — Sans réponse 48 h après l'assignation, l'artisan reçoit automatiquement une relance par email, une seule fois.
- [ ] AC5 — Un artisan ne peut répondre qu'aux missions qui lui sont assignées.

### Dependencies
s19.

### Agentic notes
- **Brief :** US-18 et US-15 (la relance à 48 h).
- **AC4 est le premier traitement planifié du produit** (l'envoi asynchrone existe depuis s63). Le mécanisme de tâches planifiées est un choix de `/ztp-architect`. Le test doit maîtriser le temps (horloge simulée), sans attendre 48 h.
- **Notification du gestionnaire :** US-18 dit « notifié en temps réel ». Ici, le refus est visible dans la file et sur le détail de l'incident ; le temps réel arrive en s33.
- **Retour en arrière :** après un refus, l'assignation de l'artisan ne doit pas lui laisser un accès résiduel à l'incident.

## Story s21-internal-comments — Commentaires internes
Source: docs/prd.md

**As a** gestionnaire ou artisan assigné **I want** échanger des commentaires internes **so that** les détails opérationnels ne soient pas vus par les résidents.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Un gestionnaire du portefeuille, l'admin du cabinet ou l'artisan assigné peut publier et lire les commentaires marqués internes.
- [ ] AC2 — Aucun résident ne voit un commentaire interne, ni sur le détail ni par accès direct.
- [ ] AC3 — Un résident ne peut pas publier de commentaire interne.
- [ ] AC4 — L'artisan assigné peut aussi lire et écrire les commentaires publics de l'incident.

### Dependencies
s06, s20.

### Agentic notes
- Brief : US-23, version complète. La matrice du brief réserve les commentaires internes au gestionnaire du portefeuille, à l'admin et à l'artisan assigné.
- **Pièges :**
  - un artisan dont la mission est refusée (s20) ou réassignée perd l'accès aux commentaires internes ;
  - un commentaire interne ne doit fuir par aucun chemin indirect : compteur de commentaires, aperçu, email (s63, s28), temps réel (s34), MCP (s50).

## Story s22-submit-quote — Déposer un devis
Source: docs/prd.md

**As a** artisan **I want** déposer un devis en PDF **so that** il soit validé.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — L'artisan assigné, qui a accepté la mission, dépose un PDF de 10 Mo au plus avec un montant HT et un montant TTC. L'incident passe « Devis déposé ».
- [ ] AC2 — Un fichier qui n'est pas un PDF, ou de plus de 10 Mo, est refusé.
- [ ] AC3 — Un montant TTC inférieur au montant HT, ou un montant négatif, est refusé.
- [ ] AC4 — Le devis est visible par le gestionnaire du portefeuille et l'admin, jamais par un résident.
- [ ] AC5 — Le PDF n'est servi que par un lien temporaire, après contrôle d'accès.

### Dependencies
s20.

### Agentic notes
- Brief : US-19.
- Le conseil syndical verra les devis en s39.
- Le brief prévoit un scan antivirus des fichiers ; ce n'est pas un critère du PRD. À signaler à `/ztp-architect`, pas à ajouter ici.

## Story s23-validate-quote — Valider ou refuser un devis
Source: docs/prd.md

**As a** gestionnaire **I want** valider ou refuser un devis **so that** les travaux soient autorisés.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Le gestionnaire du portefeuille valide un devis « déposé », et l'incident passe « Devis validé ».
- [ ] AC2 — Le gestionnaire refuse un devis avec un motif. L'incident revient « Assigné » et l'artisan peut déposer un nouveau devis.
- [ ] AC3 — Un devis au-dessus du seuil de la résidence (s13) est signalé comme tel au gestionnaire.
- [ ] AC4 — Seul un gestionnaire du portefeuille ou l'admin peut valider ou refuser.
- [ ] AC5 — Chaque validation ou refus est journalisé avec son auteur, son montant et sa date.

### Dependencies
s13, s22.

### Agentic notes
- **Brief :** US-16.
- **Le seuil ne bloque pas encore.** L'avis du conseil syndical arrive en s40. D'ici là, un devis au-dessus du seuil est seulement signalé. C'est s40 qui ajoute l'étape « Avis du conseil » du diagramme.
- **Refus d'un devis :** le diagramme ne montre pas de transition « devis refusé ». Le retour à « Assigné » est à confirmer en research.
- **AC5 :** répond à la contrainte du PRD sur la journalisation des validations de devis.

## Story s24-intervention-report — Clôturer son intervention
Source: docs/prd.md

**As a** artisan **I want** clôturer mon intervention avec des photos avant/après et un rapport **so that** le travail fait soit prouvé.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Sur un incident « Devis validé », l'artisan dépose un rapport, au moins une photo « après » et, en option, des photos « avant » et une facture. L'incident passe « Travaux faits ».
- [ ] AC2 — Un rapport sans photo « après » est refusé.
- [ ] AC3 — Le gestionnaire passe un incident « Travaux faits » à « Résolu ».
- [ ] AC4 — Les photos sont visibles par ceux qui voient l'incident. Le rapport et la facture ne sont visibles que par le gestionnaire, l'admin et l'artisan.
- [ ] AC5 — Photos, rapport et facture ne sont servis que par un lien temporaire, après contrôle d'accès.

### Dependencies
s23.

### Agentic notes
- Brief : US-21.
- AC4, qui précise qui voit quoi parmi les pièces jointes, est une décision de l'agent ; à confirmer en research.
- AC3 (Travaux faits → Résolu par le gestionnaire) : le diagramme ne nomme pas l'acteur ; à confirmer en research.

## Story s25-magic-link — Connexion par lien magique
Source: docs/prd.md

**As a** résident **I want** me connecter par un lien reçu par email **so that** je n'aie pas à retenir de mot de passe.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Un résident demande un lien de connexion par email, et le lien l'authentifie.
- [ ] AC2 — Un lien de plus de 15 minutes est refusé.
- [ ] AC3 — Un lien déjà utilisé est refusé.
- [ ] AC4 — La demande pour un email inconnu affiche le même message que pour un email connu.
- [ ] AC5 — Le lien magique ne contourne pas le second facteur d'un gestionnaire, d'un admin ou du super-admin.

### Dependencies
s07, s08.

### Agentic notes
- Brief : US-02.
- Futur client natif (contrainte du PRD) : le lien devra un jour ouvrir l'application. Il ne faut pas coder une URL qui l'empêche.

## Story s26-multiple-photos — Plusieurs photos par signalement
Source: docs/prd.md

**As a** résident **I want** joindre jusqu'à 5 photos **so that** le problème soit bien compris.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — Un signalement accepte de 1 à 5 photos de 10 Mo chacune au plus.
- [ ] AC2 — Une sixième photo est refusée.
- [ ] AC3 — Toutes les photos sont visibles sur la page de détail, chacune servie par un lien temporaire.

### Dependencies
s02.

### Agentic notes
- Brief : US-08, version complète.
- **Pièges :**
  - les incidents existants à une seule photo restent valides ;
  - la limite de 5 vaut au signalement. Après une fusion (s29), l'incident cible peut en regrouper davantage.

## Story s27-duplicate-suggestions — Voir les incidents du même lieu avant de signaler
Source: docs/prd.md

**As a** résident **I want** voir les incidents ouverts au même endroit avant de valider **so that** j'évite un doublon.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Après avoir choisi une partie commune, le résident voit un aperçu des incidents ouverts de ce lieu avant de valider son signalement, y compris ceux signalés par des résidents d'autres immeubles. L'aperçu ne montre que le titre, le statut et la date : ni description, ni photo, ni commentaire.
- [ ] AC2 — Aucun incident privatif n'est jamais proposé.
- [ ] AC3 — « Moi aussi » abonne le résident au suivi de l'incident sans créer de nouveau signalement.
- [ ] AC4 — Un incident suivi apparaît dans « Mes incidents » du résident abonné.
- [ ] AC5 — Un incident clôturé ou hors périmètre n'est pas proposé.
- [ ] AC6 — Un abonné « Moi aussi » a la même visibilité que l'auteur sur l'incident : détail, photos et commentaires publics, même s'il habite un autre immeuble.

### Dependencies
s03, s05.

### Agentic notes
- **Risque (complexité 4).** Nouvelle règle de visibilité : l'aperçu des doublons et l'abonné « Moi aussi » ajoutent deux lignes au tableau « Qui le voit ».
- **Brief :** US-09.
- **Règle de visibilité étendue, décidée le 2026-12-03** et reportée dans le PRD (Reference) : AC1 (aperçu limité) et AC6 (abonné = auteur) ajoutent deux lignes au tableau « Qui le voit ». Les tests de s03 restent verts : ils portent sur un résident qui n'est ni auteur ni abonné.
- Le PRD exclut la détection de doublons par IA : la proposition se fait par lieu uniquement.

## Story s28-email-notifications — Notifications par email aux abonnés et au gestionnaire
Source: docs/prd.md

**As a** utilisateur **I want** être prévenu par email des événements des incidents que je suis **so that** je n'aie pas à vérifier moi-même.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Les abonnés « Moi aussi » (s27) d'un incident reçoivent, à chaque changement de statut, le même email que son auteur (s63).
- [ ] AC2 — Le gestionnaire du portefeuille reçoit un email quand un artisan refuse une mission.
- [ ] AC3 — L'email ne contient que ce que le destinataire a le droit de voir : aucun commentaire interne, aucune donnée de devis pour un résident.
- [ ] AC4 — Ces emails passent par l'envoi asynchrone de s63 : une panne du fournisseur ne bloque ni le changement de statut ni le refus de mission.

### Dependencies
s63, s27, s20.

### Agentic notes
- **Découpage du 2026-12-04** (audit du lot initial) : l'email à l'auteur et au résident désigné est passé en s63, avec l'envoi asynchrone. Cette story étend les destinataires ; elle ne construit pas de nouveau mécanisme d'envoi.
- Brief : US-24, partie email. Les préférences arrivent en s35, le push en s36.
- **Piège :** chaque email reste filtré selon les droits de son destinataire. Un abonné voit ce que voit l'auteur (s27 AC6), pas plus.

## Story s29-merge-duplicates — Fusionner des doublons
Source: docs/prd.md

**As a** gestionnaire **I want** fusionner un incident dans un autre **so that** il n'y ait qu'un seul suivi.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Le gestionnaire du portefeuille ou l'admin du cabinet fusionne un incident « Signalé » dans un autre incident ouvert du même lieu de partie commune. Le premier passe « Fusionné » et pointe vers le second.
- [ ] AC2 — Les abonnés et les pièces jointes de l'incident fusionné sont rattachés à l'incident cible, et son auteur, ou son résident désigné (s61), en devient abonné.
- [ ] AC3 — L'auteur du doublon, ou son résident désigné (s61), est notifié par email.
- [ ] AC4 — La fusion est refusée, côté serveur et même par une requête forgée, si les deux incidents n'ont pas le même lieu de partie commune, si l'un des deux est privatif, ou si l'incident fusionné n'est plus « Signalé ».
- [ ] AC5 — Ouvrir un incident fusionné redirige vers l'incident cible, si l'utilisateur a le droit de le voir.
- [ ] AC6 — Un incident « Fusionné » n'est plus proposé comme doublon avant un signalement (s27).

### Dependencies
s28.

### Agentic notes
- **Brief :** US-14. Le diagramme n'autorise la fusion que depuis « Signalé ».
- **Règle de visibilité (revue du 2026-12-04) :** n'avoir que des incidents du même lieu commun garantit que la cible est vue exactement par les mêmes personnes que le doublon. Les abonnés et les pièces jointes transférés par AC2 ne sont donc montrés à personne de nouveau, et aucun incident privatif n'entre dans une fusion. Un doublon privatif se traite par résolution ou hors périmètre, avec un commentaire.
- « Ouvert » : ni Résolu, ni Clôturé, ni Fusionné, ni Hors périmètre, comme pour la proposition de doublons de s27 AC5. Décision de l'agent, à confirmer à la validation du plan.

## Story s30-on-call-setup — Astreinte et numéro d'urgence
Source: docs/prd.md

**As a** admin du cabinet **I want** désigner le gestionnaire d'astreinte et le numéro d'urgence de chaque résidence **so that** une urgence trouve toujours quelqu'un.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — L'admin désigne, pour chaque résidence, le gestionnaire d'astreinte (avec son numéro de mobile) et un numéro d'urgence affiché aux résidents.
- [ ] AC2 — Le gestionnaire d'astreinte doit faire partie des gestionnaires de la résidence.
- [ ] AC3 — Un numéro de téléphone mal formé est refusé.

### Dependencies
s12.

### Agentic notes
- **Décisions de l'agent, à confirmer en research :**
  - c'est l'admin qui désigne l'astreinte, car le brief ne le dit pas ;
  - il y a une astreinte fixe par résidence, sans planning de rotation, que rien ne demande.
- **Format du téléphone :** le format international E.164 est conseillé pour l'envoi de SMS.

## Story s31-emergency-sms — Signaler une urgence et alerter par SMS
Source: docs/prd.md

**As a** résident **I want** signaler une urgence **so that** le gestionnaire d'astreinte soit alerté tout de suite.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — En signalant, le résident peut marquer l'incident comme urgent et choisir un type (dégât des eaux, panne d'ascenseur, porte bloquée).
- [ ] AC2 — Un signalement urgent déclenche un SMS au gestionnaire d'astreinte de la résidence, en moins de 30 s (mode test du fournisseur).
- [ ] AC3 — Le résident voit le numéro d'urgence de la résidence dès qu'il marque l'incident comme urgent.
- [ ] AC4 — Un échec d'envoi du SMS est réessayé, puis journalisé, sans jamais bloquer l'enregistrement du signalement.
- [ ] AC5 — Le SMS ne contient aucune donnée privative au-delà du lieu et du type d'urgence.

### Dependencies
s30.

### Agentic notes
- **Risque (complexité 4).** C'est la première intégration SMS du produit. Le budget exige un mode test (le brief cite celui de Twilio) ; le choix du fournisseur revient à `/ztp-architect`. Le délai de 30 s est un critère de succès du PRD.
- **Tests :** un test qui envoie un vrai SMS est interdit. Il faut simuler le fournisseur et mesurer le délai de bout en bout dans l'environnement de test.
- **Piège :** un incident urgent sans gestionnaire d'astreinte désigné doit avoir un comportement défini. Proposition : SMS à tous les gestionnaires de la résidence. À trancher en research.

## Story s32-realtime-incident-status — Suivre le statut en direct
Source: docs/prd.md

**As a** résident **I want** voir le statut de mon incident changer sans recharger la page **so that** je sache où il en est.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — Quand le statut d'un incident change, la page de détail ouverte se met à jour sans rechargement, en moins de 3 s.
- [ ] AC2 — La mise à jour automatique passe par le même contrôle d'accès que la page de détail : pour un incident que l'utilisateur ne voit pas, elle est refusée et ne renvoie rien.
- [ ] AC3 — Après une coupure réseau, la page affiche le statut à jour dès que le réseau revient.

### Dependencies
s05.

### Agentic notes
- **Décision du 2026-12-03 : interrogation régulière d'abord.** La page interroge le serveur toutes les 2 s environ, ce qui tient le critère du PRD (moins de 3 s, sans recharger). Un canal poussé par le serveur (SSE ou WebSocket) n'est pas au périmètre : si la mesure montre un jour que l'interrogation régulière coûte trop ou ne tient plus les 3 s, ce sera une évolution via `/ztp-intent` (décision du 2026-12-03).
- **AC2 :** la mise à jour réutilise la règle de visibilité de s03 ; elle ne doit pas la recopier.
- **Coût :** une requête légère, qui ne renvoie rien si rien n'a changé (horodatage ou version de l'incident), limite la charge. Le choix revient à la research.
- Le délai de 3 s est un critère de succès du PRD.

## Story s33-realtime-manager-queue — File du gestionnaire en direct
Source: docs/prd.md

**As a** gestionnaire **I want** que ma file se mette à jour en direct **so that** je voie les nouveaux incidents et les refus sans recharger.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — Un nouvel incident de mon portefeuille apparaît dans ma file ouverte sans rechargement, en moins de 3 s.
- [ ] AC2 — Un changement de statut, dont le refus d'un artisan, se reflète dans ma file sans rechargement, en moins de 3 s.
- [ ] AC3 — Un incident hors de mon portefeuille n'apparaît jamais dans ma file, même après une mise à jour automatique.

### Dependencies
s32, s17, s20.

### Agentic notes
- Brief : US-12 et US-18 (refus notifié en temps réel).
- Les filtres actifs (s17) doivent rester respectés à l'arrivée d'un événement.

## Story s34-realtime-comments — Commentaires en direct
Source: docs/prd.md

**As a** participant **I want** voir les nouveaux commentaires sans recharger **so that** la discussion soit fluide.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — Un nouveau commentaire public apparaît sur la page de détail ouverte sans rechargement, en moins de 3 s.
- [ ] AC2 — Un commentaire interne n'est jamais renvoyé à un résident par la mise à jour automatique.

### Dependencies
s32, s21, s27.

### Agentic notes
- AC2 reprend la règle de s21 sur la mise à jour automatique.
- Même mécanisme que s32 : interrogation régulière.
- **Pièges :** un utilisateur qui perd la visibilité d'un incident pendant que sa page est ouverte (réaffectation, fin d'accès de l'artisan) ne doit plus recevoir ses commentaires. Un nouvel abonné (s27) doit les recevoir sans recharger la page.

## Story s35-notification-preferences — Préférences de notification
Source: docs/prd.md

**As a** utilisateur **I want** choisir mes notifications par canal et par type d'événement **so that** je ne sois pas submergé.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — L'utilisateur active ou désactive chaque type d'événement sur le canal email. Les autres canaux arrivent avec leurs propres réglages (push en s36, SMS en s55).
- [ ] AC2 — Une notification désactivée n'est pas envoyée par email.
- [ ] AC3 — Sans préférence enregistrée, les notifications email sont activées par défaut.

### Dependencies
s28, s29, s31.

### Agentic notes
- Brief : US-24.
- Les types d'événements se déduisent des notifications existantes (s63, s28, s29, s31). Leur liste est à fixer en research.
- AC3 est une décision par défaut de l'agent.
- **Canaux suivants :** le modèle des préférences est par couple canal × type d'événement. s36 y ajoute le push, s55 le SMS ; chacun apporte ses propres réglages.
- **Hors préférences :** le SMS d'astreinte de s31, adressé au gestionnaire, n'est pas désactivable. C'est une décision de l'agent, à confirmer en research.

## Story s36-push-notifications — Notifications push
Source: docs/prd.md

**As a** utilisateur **I want** recevoir des notifications push sur mon téléphone **so that** je sois prévenu sans ouvrir mes emails.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — L'utilisateur autorise les notifications push depuis la PWA, et son appareil est enregistré.
- [ ] AC2 — Les préférences (s35) proposent le canal push pour chaque type d'événement.
- [ ] AC3 — Un événement dont le canal push est activé envoie une notification push à ses appareils enregistrés.
- [ ] AC4 — Quand le service push signale un appareil invalide ou expiré, cet appareil est supprimé, et l'envoi aux autres appareils de l'utilisateur se poursuit.
- [ ] AC5 — Une notification push ne contient que ce que le destinataire a le droit de voir.

### Dependencies
s35.

### Agentic notes
- **Risque (complexité 4).** Intégration externe (FCM) et gestion du cycle de vie des appareils. La limite iOS des PWA s'applique.
- Le PRD cite FCM.
- **Limite iOS :** une PWA ne reçoit les notifications push que si elle est installée sur l'écran d'accueil (iOS 16.4+, à vérifier). Il faut l'indiquer à l'utilisateur, pas le contourner.
- **Futur client natif :** FCM couvre aussi les applications natives.

## Story s37-confirm-resolution — Confirmer ou rouvrir après résolution
Source: docs/prd.md

**As a** résident **I want** confirmer que le problème est résolu ou rouvrir l'incident **so that** la clôture soit fiable.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — L'auteur, ou le résident désigné (s61), d'un incident « Résolu » confirme la résolution, et l'incident passe « Clôturé ».
- [ ] AC2 — Sans réponse 7 jours après « Résolu », l'incident passe « Clôturé » automatiquement.
- [ ] AC3 — L'auteur, ou le résident désigné (s61), rouvre un incident dans les 15 jours qui suivent son passage « Résolu », avec un commentaire obligatoire, qu'il soit encore « Résolu » ou déjà « Clôturé » automatiquement (AC2). L'incident repasse « Assigné », ou « Qualifié » s'il avait été résolu sans artisan (s05).
- [ ] AC4 — Au-delà de 15 jours après « Résolu », la réouverture est refusée.
- [ ] AC5 — Un incident clôturé sans être passé « Résolu » (Hors périmètre) ne peut pas être rouvert.
- [ ] AC6 — Seul l'auteur, le résident désigné (s61), un gestionnaire du portefeuille ou l'admin du cabinet peut confirmer ou rouvrir.

### Dependencies
s24, s28.

### Agentic notes
- **Brief :** US-25 et le diagramme (rouvert → Assigné ; confirmé ou 7 jours → Clôturé).
- **Décision humaine du 2026-12-03 (écart au diagramme du brief) :** la clôture automatique reste à J+7, et la réouverture reste possible jusqu'à J+15 après « Résolu », y compris depuis « Clôturé ». Cela ajoute les transitions Clôturé → Assigné et Clôturé → Qualifié (table de s05).
- AC6 suit la matrice du brief (« Confirmer la résolution ou rouvrir » : admin Oui).
- Les échéances se testent avec une horloge simulée.

## Story s38-contractor-access-expiry — Fin d'accès de l'artisan après clôture
Source: docs/prd.md

**As a** gestionnaire **I want** que l'artisan perde l'accès à un incident 30 jours après sa clôture **so that** les données des résidents ne restent pas exposées.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Jusqu'à 30 jours après le passage « Clôturé », l'artisan assigné voit encore l'incident.
- [ ] AC2 — Au-delà de 30 jours, l'artisan n'accède plus ni à l'incident, ni à ses commentaires, ni à ses fichiers, même par accès direct ou par un lien déjà obtenu.
- [ ] AC3 — Un incident rouvert (s37) puis clôturé à nouveau laisse l'accès de l'artisan jusqu'à 30 jours après cette nouvelle clôture.

### Dependencies
s37.

### Agentic notes
- **Ordre :** le statut « Clôturé » ne devient atteignable depuis « Résolu » qu'avec s37. Cette story vient donc après s37.
- **Liens temporaires :** leur durée de vie doit rester courte pour que AC2 tienne.
- **Réouverture (s37) :** un incident « Clôturé » peut être rouvert jusqu'à J+15 après « Résolu », donc pendant que l'artisan y a encore accès. Rouvert vers « Assigné », il rend l'incident actif pour l'artisan ; le délai de 30 jours repart de la clôture suivante (AC3).

## Story s39-council-members — Désigner le conseil syndical
Source: docs/prd.md

**As a** gestionnaire **I want** désigner les membres du conseil syndical d'une résidence **so that** ils suivent ses parties communes et ses devis.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Le gestionnaire du portefeuille marque un résident validé comme membre du conseil syndical de sa résidence, ou retire ce statut.
- [ ] AC2 — Un membre du conseil voit tous les incidents des parties communes de la résidence, quel que soit l'immeuble.
- [ ] AC3 — Un membre du conseil voit tous les devis de sa résidence.
- [ ] AC4 — Un membre du conseil ne voit pas les incidents privatifs des autres résidents.
- [ ] AC5 — Chaque désignation ou retrait est journalisé.

### Dependencies
s14, s22.

### Agentic notes
- **Risque (complexité 4).** Nouveau rôle, le conseil syndical, avec une visibilité propre : toutes les parties communes, aucun lot privatif des autres.
- **Décision de l'agent, à confirmer en research :** c'est le gestionnaire qui désigne les membres. Le brief et le PRD ne disent pas qui le fait.
- **AC2 à AC4 :** ce sont les lignes « Conseil syndical » de la matrice du brief.
- **AC5 :** un changement de rôle, à journaliser selon la contrainte du PRD.

## Story s40-council-quote-opinion — Avis du conseil sur les devis au-dessus du seuil
Source: docs/prd.md

**As a** membre du conseil syndical **I want** donner mon avis sur un devis au-dessus du seuil **so that** je participe à la décision.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Un devis au-dessus du seuil de la résidence fait passer l'incident « Avis du conseil » au lieu de permettre sa validation directe. Pour une résidence sans membre du conseil, le devis suit la validation de s23, sans passer par « Avis du conseil ».
- [ ] AC2 — Chaque membre du conseil donne un avis favorable ou défavorable, avec un commentaire, une seule fois par devis.
- [ ] AC3 — Le délai de 5 jours court depuis le passage « Avis du conseil ». La décision du gestionnaire n'est possible qu'une fois tous les membres exprimés, ou à la fin du délai.
- [ ] AC4 — Majorité favorable des avis rendus : le gestionnaire peut valider le devis, et l'incident passe « Devis validé ».
- [ ] AC5 — Majorité défavorable : le gestionnaire ne peut pas valider. Il refuse le devis avec un motif, l'incident revient « Assigné » et l'artisan peut déposer un nouveau devis.
- [ ] AC6 — Égalité, ou aucun avis à la fin du délai : le gestionnaire valide ou refuse le devis, et sa décision est journalisée avec la mention « sans majorité du conseil ».
- [ ] AC7 — Un non-membre du conseil ne peut pas donner d'avis.
- [ ] AC8 — Les avis sont visibles par le gestionnaire et par les membres du conseil.

### Dependencies
s39, s23.

### Agentic notes
- **Brief :** US-26. Cette story ajoute à s23 l'étape « Avis du conseil » du diagramme.
- **Décision humaine du 2026-12-04** (revue du découpage) : en cas d'égalité ou sans avis à la fin du délai, le gestionnaire tranche (AC6). Un avis majoritairement défavorable n'autorise que le refus (AC5), ce qui applique au cas « Avis du conseil » l'écart du PRD « un devis refusé ramène l'incident à Assigné ».
- Le cas d'une résidence sans conseil (AC1) est une décision de l'agent, à confirmer à la validation du plan.
- Le point de départ du délai (AC3) est une décision de l'agent, à confirmer à la validation du plan.
- Aucune tâche planifiée : la fin du délai se constate quand le gestionnaire agit. Les tests utilisent une horloge simulée.

## Story s41-target-delay-reminders — Relances sur les délais cibles
Source: docs/prd.md

**As a** gestionnaire **I want** être relancé quand un incident dépasse son délai cible **so that** je n'oublie rien.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Chaque incident qualifié reçoit une échéance selon sa priorité (24 h, 72 h, 15 jours).
- [ ] AC2 — Chaque jour, le gestionnaire reçoit un email qui liste les incidents de son portefeuille en dépassement.
- [ ] AC3 — Un incident résolu, clôturé, fusionné ou hors périmètre ne figure jamais dans la relance.
- [ ] AC4 — Sans incident en dépassement, aucun email n'est envoyé.
- [ ] AC5 — La relance quotidienne est un type d'événement des préférences (s35) : activée par défaut, le gestionnaire peut la désactiver.

### Dependencies
s16, s35.

### Agentic notes
- Brief : US-17.
- La correspondance entre priorité et délai dépend des valeurs fixées en s16.
- Les tests utilisent une horloge simulée.

## Story s42-intervention-slot — Proposer un créneau d'intervention
Source: docs/prd.md

**As a** artisan **I want** proposer un créneau d'intervention **so that** les résidents concernés soient prévenus.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — L'artisan assigné saisit un créneau (date, heure de début et de fin) sur un incident dont le devis est validé.
- [ ] AC2 — Le créneau est visible sur la page de détail par ceux qui voient l'incident.
- [ ] AC3 — L'auteur, le résident désigné (s61) et les abonnés sont notifiés selon leurs préférences.
- [ ] AC4 — L'artisan reçoit un fichier .ics valide pour son agenda.
- [ ] AC5 — Un créneau dont la fin précède le début, ou qui est dans le passé, est refusé.

### Dependencies
s23, s35.

### Agentic notes
- Brief : US-20. Le fichier .ics évite une connexion OAuth à un agenda (brief).
- La modification d'un créneau n'est pas demandée. À signaler en research si elle paraît indispensable.

## Story s43-residence-history — Historique d'une résidence pour l'AG
Source: docs/prd.md

**As a** gestionnaire **I want** consulter et exporter l'historique des incidents d'une résidence **so that** je prépare l'assemblée générale.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — L'historique liste les incidents de la résidence, filtrables par immeuble, par période et par catégorie.
- [ ] AC2 — L'export CSV contient exactement les incidents filtrés.
- [ ] AC3 — L'export PDF liste exactement les incidents filtrés, avec pour chacun son titre, son lieu, sa catégorie, son statut, sa date de signalement et sa date de clôture.
- [ ] AC4 — Le gestionnaire du portefeuille, l'admin et les membres du conseil syndical de la résidence y ont accès. Un résident n'y a pas accès.
- [ ] AC5 — Pour un membre du conseil, l'historique et les exports ne contiennent pas les incidents privatifs des autres résidents.

### Dependencies
s05, s39.

### Agentic notes
- Brief : US-27 et la matrice (« Exporter l'historique »).
- **AC5 est une décision de l'agent**, déduite de s39 AC4. À confirmer en research.

## Story s44-multi-agency-contractor — Un compte artisan pour plusieurs cabinets
Source: docs/prd.md

**As a** artisan **I want** travailler pour plusieurs cabinets avec un seul compte **so that** je n'aie qu'un identifiant pour tous mes clients.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Référencer un email d'artisan déjà inscrit rattache son compte existant au nouveau cabinet, sans créer de second compte.
- [ ] AC2 — Un artisan rattaché à plusieurs cabinets choisit le cabinet dans lequel il travaille, et peut en changer ; il ne voit que les missions du cabinet choisi.
- [ ] AC3 — Aucune donnée d'un cabinet n'est visible dans le contexte d'un autre cabinet : missions, devis, commentaires, fichiers, même par accès direct.
- [ ] AC4 — Un cabinet ne voit rien des missions ou des devis de l'artisan dans un autre cabinet.
- [ ] AC5 — La désactivation par un cabinet ne retire pas l'accès de l'artisan aux missions des autres.
- [ ] AC6 — Les artisans existants sont repris avec leur cabinet d'origine, sans perte de mission ni d'accès.

### Dependencies
s18, s19.

### Agentic notes
- **Risque (complexité 4).** C'est le seul compte qui traverse plusieurs tenants. Il fragilise l'isolation entre cabinets construite depuis s01. Le brief garde les comptes utilisateurs et artisans en global, et les référencements par cabinet.
- **Découpage :** un seul cabinet affiché à la fois. Ainsi, chaque écran reste dans un seul tenant. La vue de toutes les missions, tous cabinets confondus, est en s59.
- **AC6 est une reprise de données** : le lien artisan → cabinet devient un lien vers plusieurs cabinets. Elle relève du parcours `full`, dans un commit à part.
- **Tests :** ceux de s03 (AC7) doivent rester verts. Il faut ajouter un test qui place un artisan commun à deux cabinets.
- La notation entre cabinets est couverte par s45 AC2.
- **Point de bascule :** cette story remplace le comportement décidé en s18 face à un email d'artisan déjà inscrit.

## Story s59-contractor-all-missions — Toutes les missions de l'artisan sur une seule vue
Source: docs/prd.md

**As a** artisan **I want** voir les missions de tous mes cabinets sur une seule vue **so that** j'organise ma journée sans changer de cabinet.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — La vue liste les missions de tous les cabinets de l'artisan, regroupées par cabinet, avec le nom de chaque cabinet.
- [ ] AC2 — Ouvrir une mission depuis cette vue place l'artisan dans le cabinet de cette mission (s44).
- [ ] AC3 — La vue ne montre ni devis, ni commentaire, ni fichier : seulement le titre, le lieu, le statut et la date de chaque mission.
- [ ] AC4 — Une mission d'un cabinet qui a désactivé l'artisan n'apparaît plus.

### Dependencies
s44.

### Agentic notes
- **Piège :** c'est le seul écran qui lit plusieurs tenants à la fois. La requête doit partir des rattachements de l'artisan, jamais d'une recherche sans filtre de cabinet.
- AC3 est une décision de l'agent : n'exposer que le strict nécessaire hors du contexte d'un cabinet. À confirmer en research.

## Story s45-contractor-rating — Noter les artisans
Source: docs/prd.md

**As a** admin du cabinet **I want** noter un artisan après chaque intervention **so that** je choisisse les meilleurs.

### Complexity
1

### Acceptance criteria
- [ ] AC1 — L'admin attribue une note de 1 à 5 à un artisan, pour un incident sur lequel cet artisan a déposé son rapport d'intervention (passé « Travaux faits », s24).
- [ ] AC2 — La note n'est visible que par le personnel du cabinet, jamais par l'artisan ni par un autre cabinet.

### Dependencies
s24, s44.

### Agentic notes
- Brief : US-29.
- L'affichage d'une moyenne dans la liste des artisans (s19) est raisonnable mais n'est pas demandé.

## Story s46-support-access — Accès support temporaire
Source: docs/prd.md

**As a** admin du cabinet **I want** accorder au support un accès temporaire en lecture seule **so that** il m'aide sans accès permanent à nos données.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — L'admin accorde au super-admin un accès en lecture seule à son cabinet, pour une durée choisie.
- [ ] AC2 — Pendant cette durée, le super-admin consulte les données du cabinet mais ne peut rien modifier.
- [ ] AC3 — À l'expiration ou à la révocation par l'admin, l'accès est refusé.
- [ ] AC4 — Un accès accordé par un cabinet ne donne aucune donnée d'un autre cabinet.
- [ ] AC5 — L'octroi, la révocation et chaque consultation sont journalisés.

### Dependencies
s08.

### Agentic notes
- **Risque (complexité 4).** Un accès d'un compte plateforme aux données d'un tenant, limité dans le temps et en lecture seule. C'est une brèche voulue dans l'isolation : elle doit se refermer seule.
- Brief : la matrice (« Support ») et la contrainte du PRD sur la journalisation des accès support.
- La durée maximale n'est pas fixée ; à proposer en research.
- L'interdiction par défaut est posée par s08 AC7 (revue du découpage du 2026-12-04) ; cette story l'ouvre temporairement sans la recopier.

## Story s47-data-retention — Durée de conservation des données
Source: docs/prd.md

**As a** admin du cabinet **I want** que les photos et données des incidents anciens soient purgées après une durée de conservation **so that** nous respections le RGPD.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — L'admin fixe la durée de conservation de son cabinet, en mois après la clôture d'un incident, pour les photos et pièces jointes. Sans réglage, une durée par défaut s'applique.
- [ ] AC2 — Une tâche planifiée supprime du stockage, et leurs métadonnées, les fichiers des incidents clôturés au-delà de cette durée.
- [ ] AC3 — La même tâche efface la description de l'incident et le texte de ses commentaires, et retire le lien vers son auteur et ses abonnés.
- [ ] AC4 — L'incident reste consultable dans l'historique avec son titre, son lieu, sa catégorie, son statut, ses dates et le montant des devis validés, sans rien de ce qui a été purgé.
- [ ] AC5 — Un incident non clôturé n'est jamais purgé.

### Dependencies
s37, s43.

### Agentic notes
- **Contrainte RGPD du PRD.** Périmètre de la purge décidé le 2026-12-03 (AC2 à AC4) : fichiers, description, commentaires et liens vers les personnes sont purgés ; titre, lieu, catégorie, statut, dates et montants validés sont gardés pour s43 et s49. La durée par défaut reste à proposer en research, sans inventer d'obligation légale.
- **Piège :** supprimer le fichier dans le stockage, pas seulement sa ligne en base.

## Story s48-account-erasure — Suppression du compte sur demande
Source: docs/prd.md

**As a** résident **I want** demander la suppression de mon compte et de mes données **so that** mon droit à l'effacement soit respecté.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Le résident demande la suppression de son compte depuis son profil, avec une confirmation.
- [ ] AC2 — Après suppression, il ne peut plus se connecter, et ses données personnelles (dont son email) sont effacées.
- [ ] AC3 — Ses incidents privatifs et leurs fichiers sont supprimés.
- [ ] AC4 — Ses incidents et commentaires dans les parties communes restent visibles, anonymisés.
- [ ] AC5 — Les photos qu'il a déposées sur des incidents de parties communes sont supprimées.
- [ ] AC6 — Ses abonnements « Moi aussi » (s27), y compris ceux hérités d'une fusion (s29), ses désignations comme résident pour le compte duquel un incident a été saisi (s61), son appartenance au conseil syndical (s39) et ses appareils enregistrés pour le push (s36) sont retirés.

### Dependencies
s06, s27, s36, s39, s61.

### Agentic notes
- **Contrainte RGPD du PRD.**
- **Périmètre :** cette story couvre les résidents. La suppression pour un artisan ou un membre du personnel est en s65 (décision humaine du 2026-12-04).
- **Décisions de l'agent, à confirmer en research :**
  - AC3 à AC5 (supprimer le privatif, anonymiser le commun) ;
  - la demande est faite par le résident lui-même, alors que le PRD dit seulement « suppression sur demande ».
- **Piège :** les journaux d'audit, qui ont leur propre obligation de conservation. À trancher en research.
- **Dépendances revues le 2026-12-04** (audit du lot initial, puis revue du découpage) : la dépendance à s29 n'avait pas de raison. s06 (commentaires, AC4), s27, s39 et s61 (liens retirés par AC6) sont nécessaires. Le numéro de mobile de s55, livrée après, est effacé par s55 AC7.

## Story s65-staff-contractor-erasure — Suppression du compte d'un artisan ou d'un membre du personnel
Source: docs/prd.md

**As a** artisan, gestionnaire ou admin du cabinet **I want** demander la suppression de mon compte et de mes données personnelles **so that** mon droit à l'effacement soit respecté, comme celui des résidents.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Un artisan, un gestionnaire ou un admin demande la suppression de son compte depuis son profil, avec une confirmation.
- [ ] AC2 — Après suppression, il ne peut plus se connecter, et ses données personnelles (email, téléphone, second facteur, appareils push) sont effacées.
- [ ] AC3 — Ses devis, rapports, factures, commentaires et actions journalisées restent dans les incidents, attribués à un auteur anonymisé (« Artisan supprimé », « Gestionnaire supprimé »).
- [ ] AC4 — La suppression est refusée pour le dernier gestionnaire d'une résidence ou le dernier admin d'un cabinet, tant qu'il n'est pas remplacé.
- [ ] AC5 — La suppression d'un artisan qui a une mission non clôturée est refusée, avec la liste de ces missions.
- [ ] AC6 — Un artisan rattaché à plusieurs cabinets (s44) est supprimé de tous ; chaque cabinet garde ses devis et rapports, anonymisés.

### Dependencies
s24, s44, s48.

### Agentic notes
- **Décision humaine du 2026-12-04** (revue du découpage) : le RGPD s'applique à toute personne physique ; la « suppression sur demande » du PRD ne se limite pas aux résidents.
- **Risque (complexité 4).** Le compte artisan traverse plusieurs cabinets (s44), et ses documents ont une valeur métier pour chacun : il faut effacer la personne sans perdre les devis, rapports et factures.
- Réutilise le mécanisme d'effacement et d'anonymisation de s48, sans le recopier.
- **À trancher en research :**
  - la raison sociale d'un artisan est une donnée de l'entreprise, pas de la personne : la garder ou non sur les documents ;
  - la durée de conservation légale des devis et factures, et celle des journaux d'audit, qui ont leurs propres obligations (même piège que s48).
- Le compte super-admin n'est pas concerné : sa suppression est une procédure d'exploitation (`docs/deployment.md`).

## Story s55-sms-notifications — Notifications SMS pour les urgences
Source: docs/prd.md

**As a** résident **I want** recevoir un SMS quand un incident urgent qui me concerne change de statut **so that** je sois prévenu même sans ouvrir l'application.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Le résident saisit et modifie son numéro de mobile dans son profil ; un numéro mal formé est refusé.
- [ ] AC2 — Les préférences (s35) proposent le canal SMS pour les seuls événements d'urgence ; il est désactivé par défaut.
- [ ] AC3 — Quand un incident urgent (s31) change de statut, son auteur, son résident désigné (s61) et ses abonnés qui ont activé le SMS pour cet événement reçoivent un SMS.
- [ ] AC4 — Un destinataire sans numéro de mobile ne reçoit pas de SMS, et l'envoi aux autres se poursuit sans erreur.
- [ ] AC5 — Le SMS ne contient que le titre de l'incident, son lieu et son nouveau statut, jamais de commentaire interne ni de donnée privative d'un autre résident.
- [ ] AC6 — L'envoi est asynchrone. Un échec ne bloque jamais le changement de statut.
- [ ] AC7 — La suppression du compte (s48) efface aussi le numéro de mobile.

### Dependencies
s31, s35, s48.

### Agentic notes
- PRD : « Notifications email, push et SMS, avec préférences par canal ». Brief : US-24 (« SMS pour les urgences »). Ajoutée le 2026-12-03 après relecture du découpage.
- AC2 (SMS désactivé par défaut) est une décision de l'agent : un SMS coûte, et il faut un numéro saisi. À confirmer en research.
- Réutilise le fournisseur SMS de s31, en mode test (budget). Les tests simulent le fournisseur.
- Le numéro de mobile est une donnée personnelle : AC7 le fait entrer dans la suppression de compte (s48).

## Story s49-agency-dashboard — Tableau de bord du cabinet
Source: docs/prd.md

**As a** admin du cabinet **I want** un tableau de bord de l'activité **so that** je pilote le cabinet.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Le tableau de bord affiche, par résidence : le délai moyen de résolution, le nombre d'incidents ouverts et le coût total des devis validés.
- [ ] AC2 — Les indicateurs sont recalculés chaque nuit, et la date du dernier calcul est affichée.
- [ ] AC3 — Les valeurs correspondent à un jeu de données de référence connu.
- [ ] AC4 — Seul le personnel du cabinet y a accès : l'admin pour toutes les résidences du cabinet, un gestionnaire pour celles de son portefeuille. Aucune donnée d'un autre cabinet n'y figure.

### Dependencies
s23, s37.

### Agentic notes
- Brief : US-28.
- **À fixer en research :**
  - la définition exacte du délai moyen (signalé → résolu ? → clôturé ?) ;
  - le coût (TTC ?).

## Story s50-mcp-read-tools — Serveur MCP : outils de lecture
Source: docs/prd.md

**As a** utilisateur **I want** consulter mes incidents depuis un harnais d'agent **so that** je travaille depuis mon assistant.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Un utilisateur authentifie un client MCP en son nom. Aucune clé ne donne plus de droits que ceux de cet utilisateur.
- [ ] AC2 — Les outils de lecture (lister les incidents, consulter un incident, lire ses commentaires) renvoient exactement ce que l'utilisateur voit dans l'application.
- [ ] AC3 — Via MCP, un résident ne voit jamais l'incident privatif d'un autre résident.
- [ ] AC4 — Via MCP, aucun utilisateur n'accède aux données d'un autre cabinet.
- [ ] AC5 — Un commentaire interne n'est jamais renvoyé à un résident via MCP.
- [ ] AC6 — Le contenu saisi par les utilisateurs (titres, descriptions, commentaires) est renvoyé dans des champs de données distincts, jamais intégré au texte de description de l'outil ni à un message d'instruction.
- [ ] AC7 — L'accès MCP d'un utilisateur peut être révoqué ; il est alors refusé.
- [ ] AC8 — Autoriser un client MCP pour un gestionnaire, un admin ou le super-admin exige son second facteur, comme toute connexion de ces comptes (s07).
- [ ] AC9 — Un artisan rattaché à plusieurs cabinets (s44) agit via MCP dans un seul cabinet à la fois, choisi comme dans l'application ; il n'y voit que les missions de ce cabinet.

### Dependencies
s21, s27, s39, s44.

### Agentic notes
- **Risque (complexité 4).** C'est un nouveau canal d'accès. Le PRD exige que les règles de visibilité soient vérifiées aussi via MCP (critère de succès).
- **Architecture :** les outils réutilisent la même couche d'autorisation que l'API. Ils ne doivent pas la recopier.
- **Authentification d'un serveur MCP distant :** la spécification s'appuie sur OAuth. Son état exact est à vérifier dans `/ztp-architect`.
- **AC8 et AC9, ajoutés le 2026-12-04** (revue du découpage) : le canal MCP ne doit contourner ni la double authentification ni le choix du cabinet de l'artisan.
- **AC6 :** les descriptions sont du contenu non fiable qui entre dans le contexte d'un agent (contrainte MCP du PRD).

## Story s51-mcp-manager-tools — Serveur MCP : outils du gestionnaire
Source: docs/prd.md

**As a** gestionnaire **I want** qualifier, assigner, commenter et faire avancer les incidents depuis un harnais d'agent **so that** je trie ma file avec mon assistant.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Les outils d'écriture (qualifier, changer un statut, assigner un artisan, commenter) appliquent les mêmes règles que l'application : mêmes transitions, mêmes droits, même portefeuille.
- [ ] AC2 — Un résident n'a accès à aucun outil d'écriture du gestionnaire.
- [ ] AC3 — Chaque action d'écriture via MCP est journalisée avec son auteur et le canal MCP.
- [ ] AC4 — La validation de devis, la fusion et les deux transitions du hors périmètre (Qualifié → Hors périmètre, Hors périmètre → Clôturé) ne sont pas exposées via MCP.

### Dependencies
s50.

### Agentic notes
- **AC4 est une décision de l'agent.** Le PRD demande que les actions sensibles restent explicites ; les exclure du canal agent est l'option la plus sûre. À confirmer en research.
- **Piège :** un commentaire de résident qui contient des instructions ne doit déclencher aucune action. Les outils ne font que ce que l'appel demande explicitement.

## Story s52-ai-text-suggestion — Suggestion de catégorie à partir de la description
Source: docs/prd.md

**As a** résident **I want** qu'une catégorie me soit suggérée à partir de ma description **so that** je signale plus vite.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Après la saisie de la description, une catégorie suggérée pré-remplit le formulaire, à partir de mots-clés associés à chaque catégorie.
- [ ] AC2 — Le résident peut modifier la catégorie suggérée avant de valider.
- [ ] AC3 — Une description qui ne correspond à aucune catégorie ne pré-remplit rien, et le formulaire reste utilisable.
- [ ] AC4 — Une suggestion hors de la liste des catégories est ignorée.

### Dependencies
s02.

### Agentic notes
- **Découpage du 2026-12-03 :** cette story construit le parcours de suggestion sans service externe. Le LLM arrive en s62 et remplace les mots-clés ; les règles restent alors le secours quand le LLM échoue.
- La table des mots-clés par catégorie est une donnée de configuration, à proposer en research. Elle se teste de façon déterministe.
- **Écart au PRD, assumé :** le PRD parle de suggestion « par IA ». Cette story seule ne tient pas cette promesse : c'est s62 qui la tient.

## Story s62-ai-llm-suggestion — Suggestion de catégorie par IA
Source: docs/prd.md

**As a** résident **I want** que la catégorie suggérée vienne d'un modèle qui comprend ma description **so that** la suggestion soit juste même sans mot-clé attendu.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — La catégorie suggérée vient d'un LLM qui reçoit la description.
- [ ] AC2 — Si le LLM ne répond pas en 5 s, la suggestion par mots-clés (s52) s'applique.
- [ ] AC3 — Une panne ou une réponse invalide du LLM n'empêche jamais le signalement, et la suggestion par mots-clés s'applique.
- [ ] AC4 — Une catégorie renvoyée hors de la liste est ignorée.

### Dependencies
s52.

### Agentic notes
- **Risque (complexité 4).** C'est le premier branchement d'un service externe non déterministe. Le parcours (pré-remplissage, modification, secours) existe déjà en s52 : cette story n'ajoute que l'intégration.
- **Tests :** ils simulent le LLM et ne vérifient jamais la qualité d'une réponse réelle.
- **Budget :** gratuit, en auto-hébergé ou en mode test. Le choix revient à `/ztp-architect`.
- **Données personnelles :** la description peut en contenir. Il faut le signaler pour le choix de l'hébergement du modèle (UE en production).

## Story s60-ai-urgency-suggestion — Suggestion de l'urgence par IA
Source: docs/prd.md

**As a** résident **I want** qu'une urgence me soit suggérée à partir de ma description **so that** une vraie urgence ne passe pas inaperçue.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Après la saisie de la description, le marquage « urgent » et le type d'urgence (s31) suggérés pré-remplissent le formulaire, avec la catégorie de s62.
- [ ] AC2 — Le résident peut modifier ou retirer l'urgence suggérée avant de valider.
- [ ] AC3 — Une urgence suggérée et conservée par le résident déclenche le même SMS d'astreinte qu'une urgence saisie à la main.
- [ ] AC4 — La règle des 5 s, la panne et la réponse invalide s'appliquent comme en s62 ; un type d'urgence hors de la liste est ignoré.

### Dependencies
s62, s31.

### Agentic notes
- Réutilise le branchement au LLM de s62, sans en ajouter.
- Une suggestion d'urgence n'envoie jamais de SMS seule : seul le signalement validé par le résident le déclenche (AC3).
- Les tests simulent le LLM.

## Story s53-ai-photo-suggestion — Suggestion par IA à partir de la photo
Source: docs/prd.md

**As a** résident **I want** que la suggestion tienne compte de ma photo **so that** elle soit plus juste.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Quand une photo est jointe, elle est transmise avec la description au modèle qui fait la suggestion.
- [ ] AC2 — La règle des 5 s, ou l'absence de suggestion, s'applique comme en s62.
- [ ] AC3 — La photo n'est jamais rendue publique pour être transmise au modèle.

### Dependencies
s60.

### Agentic notes
- **Risque (complexité 4).** Les photos peuvent montrer l'intérieur d'un logement : elles partent vers un service externe.
- Il faut un modèle multimodal compatible avec le budget.
- **Piège :** les photos peuvent montrer l'intérieur d'un logement (RGPD). L'hébergement du modèle et la conservation côté fournisseur sont à vérifier.
