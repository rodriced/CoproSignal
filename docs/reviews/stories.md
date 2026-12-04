# Revue des stories : CoproSignal

> Relecture de `docs/stories.md` avec un regard neuf, comparée à `docs/prd.md`. Aucun intent n'est lié. Chaque problème est classé critique, majeur ou mineur.

**Sources relues :**
- `docs/stories.md` au commit 27632bf (branche `dev`), et `docs/prd.md`, modifié pour la dernière fois en e7787bb.
- `docs/brief.md`, la référence vivante du PRD. Seuls les passages US-20, US-30 et RGPD ont été vérifiés.
- Aucun intent : le dossier `docs/intents/` n'existe pas, et les 61 stories portent `Source: docs/prd.md`.
- La revue précédente a été lue pour le contexte. Ses 8 constats mineurs sont corrigés dans la révision relue.
- `docs/lots.md` n'est pas jugé. L'absence de s56, s57 et s58 est expliquée dans l'en-tête, et cette explication est cohérente.

## Couverture du périmètre
| Feature du PRD | Couverte par | OK ? |
|---|---|---|
| Inscription avec le code d'immeuble, choix du lot ; connexion, déconnexion | s01 | ✅ |
| Signalement (titre, description, catégorie, lieu, photo), jamais dans le lot d'un autre | s02 | ✅ |
| Visibilité selon le lieu et isolation entre cabinets | s03, s04, s19, s27, s39, s61 | ✅ |
| Suivi : « Mes incidents », « Incidents de ma résidence », détail avec frise | s02 AC6, s03 AC9, s05 AC5 | ✅ |
| File du gestionnaire filtrée par résidence et par statut | s04 | ✅ |
| Qualification et premiers statuts, avec commentaire obligatoire | s05, s16 | ✅ |
| Commentaires publics et internes | s06, s21 | ✅ |
| Administration : résidences, immeubles, lots, parties communes, CSV, API Adresse | s09, s10, s11, s54 | ✅ |
| Gestionnaires invités, portefeuille, validation du lot | s12, s14 | ✅ |
| Invitation d'un résident, code régénérable | s15 (code visible grâce à s09 AC8) | ✅ |
| Paramètres du cabinet, dont le seuil des devis | s13 (et durée de conservation en s47) | ✅ |
| File complète : tri par urgence et ancienneté, filtres par immeuble et par catégorie | s17 | ✅ |
| Double authentification du personnel et du super-admin, réinitialisation journalisée | s07 | ✅ |
| Mot de passe oublié | s64 | ✅ |
| Création d'un cabinet par le super-admin | s08 | ✅ |
| Référencement des artisans | s18 | ✅ |
| Cycle de vie complet (11 statuts), acceptation ou refus motivé, relance à 48 h, fin d'accès de l'artisan à 30 jours | table de s05, s19, s20, s23, s24, s29, s37, s38, s40 | ✅ |
| Devis PDF, validation, seuil | s22, s23, s40 | ✅ |
| Clôture de l'intervention (photos avant/après, rapport) | s24 | ✅ |
| Lien magique | s25 | ✅ |
| Plusieurs photos, doublons par lieu, « Moi aussi », fusion | s26, s27, s29 | ✅ |
| Urgence : astreinte, SMS, numéro d'urgence | s30, s31 | ✅ |
| Temps réel : file, statut, commentaires | s32, s33, s34 | ✅ |
| Notifications email, push et SMS, avec préférences | s63, s28, s35, s36, s55 | ✅ |
| Confirmation ou réouverture, confirmation automatique à 7 jours | s37 | ✅ |
| Conseil syndical : membres, accès aux devis, avis au-dessus du seuil | s39, s40 | ✅ |
| Relances sur les délais cibles | s41 | ✅ |
| Créneau d'intervention, notifications, fichier .ics | s42 | ✅ |
| Historique pour l'AG, exports PDF et CSV | s43 | ✅ |
| Un compte artisan pour plusieurs cabinets | s44, s59 | ✅ |
| Notation interne des artisans | s45 | ✅ |
| Accès support temporaire et journalisé | s46 | ✅ |
| RGPD : conservation, suppression sur demande | s47, s48, s55 AC7 (voir constats) | ✅ |
| Tableau de bord du cabinet | s49 | ✅ |
| Serveur MCP : lecture, puis écriture du gestionnaire | s50, s51 | ✅ |
| Suggestion par IA (catégorie et urgence, photo et description) | s52, s62, s60, s53 | ✅ |

**Contraintes et critères de succès du PRD :**
- Isolation dès la première story : s01, s03 AC7.
- Aucun fichier en URL publique : s02 AC7, s22 AC5, s24 AC5, s26 AC3, s53 AC3.
- Journalisation des actions sensibles : s07 AC7, s12 AC5, s23 AC5, s39 AC5, s40 AC6, s46 AC5, s51 AC3.
- Mêmes règles via MCP : s50 AC3 à AC5.
- Critères mesurables : SMS en moins de 30 s (s31 AC2), statut en moins de 3 s (s32 AC1), suggestion en moins de 5 s (s62 AC2).
- Écarts au brief : les 4 écarts décidés dans le PRD figurent tous dans les stories (s05, s23, s27, s37, s40, s61).

- [x] Chaque feature du tableau « In scope (core loop) » est livrée par au moins une story
- [x] Chaque intent lié est accepté et couvert : sans objet, aucun intent

## Périmètre
- [x] Aucune exclusion du PRD n'est modifiée, donc aucun intent n'est requis.
- [x] Aucune story ne sort du périmètre. Chaque exclusion vérifiée :
  - application native, syndicats secondaires et statistiques inter-cabinets : absents ;
  - hors-ligne : s32 AC3 n'est qu'une resynchronisation après une coupure ;
  - API REST et webhooks : absents, le serveur MCP les remplace ;
  - détection de doublons par IA : les doublons sont proposés par lieu uniquement (s27). La suggestion par mots-clés de s52 porte sur la catégorie, pas sur les doublons.

## Qualité des stories
- [x] Chaque story est une tranche livrable de bout en bout, sans couche technique. s52 est une étape assumée, mais elle livre une valeur au résident.
- [ ] Chaque critère d'acceptation peut devenir un test. Exceptions mineures : s61 AC4, s51 AC4 et s40 (voir constats).
- [x] Les notes agentiques sont présentes et utiles dans les 61 stories.
- [x] Chaque story a sa complexité, et aucune n'est notée 5. Les seize stories notées 4 énoncent leur risque : s03, s09, s12, s61, s63, s18, s19, s27, s31, s36, s39, s44, s46, s50, s62, s53.

## La liste dans son ensemble
- [x] L'ordre des dépendances est exécutable. Il n'y a pas de cycle, et chaque dépendance déclarée précède la story qui la déclare. Il reste une référence en avant implicite (s27 AC5).
- [x] Les ids sont bien formés, uniques et stables. Il y en a 61 : s01 à s55 et s59 à s64. Les placements annoncés dans l'en-tête correspondent à l'ordre du fichier.
- [x] Il n'y a ni chevauchement ni doublon. Les découpages s63/s28, s52/s62/s60/s53, s32/s33/s34 et s44/s59 sont nets.

## Constats
- **majeur**, s50-mcp-read-tools : AC1 (« un utilisateur authentifie un client MCP en son nom ») n'exige pas la double authentification pour un gestionnaire, un admin ou le super-admin. Le PRD l'impose au personnel, et s25 AC5 et s64 AC5 l'exigent explicitement sur les autres chemins d'authentification. Sans ce critère, le canal MCP peut contourner le second facteur, et s51 y ajoute les outils d'écriture du gestionnaire. Il manque un critère du type : « l'autorisation d'un client MCP pour un compte du personnel exige le second facteur ».
- **mineur**, s50-mcp-read-tools : rien ne dit dans quel cabinet agit, via MCP, un artisan rattaché à plusieurs cabinets (s44 AC2 : un cabinet choisi à la fois). s44 précède s50 dans le fichier, mais s50 ne le déclare pas et ne traite pas le cas.
- **mineur**, s42, s55 et s29 : le résident désigné de s61 a « les mêmes droits que l'auteur » (PRD). Pourtant :
  - s42 AC3 et s55 AC3 ne notifient que « l'auteur et les abonnés » ;
  - s29 AC2 et AC3 ne traitent que « l'auteur du doublon ».
  s61 AC4 ne cite que s63 et s37 comme stories qui traitent le désigné comme l'auteur. Ces trois stories risquent donc de lire « auteur » au pied de la lettre.
- **mineur**, s61-staff-report-incident : la seconde phrase d'AC4 (« Les stories suivantes (s63, s37) le traitent aussi comme l'auteur ») impose une obligation à des stories ultérieures. On ne peut pas la tester dans s61 : elle relève des notes agentiques.
- **mineur**, s27-duplicate-suggestions : AC5 exclut les incidents « fusionnés », alors que la transition vers Fusionné n'arrive qu'avec s29, placée après. Le statut existe dès s05, donc le test reste faisable avec une donnée préparée, mais c'est une référence en avant qui n'est pas signalée.
- **mineur**, s16 et s14 : l'une comme l'autre modifie un comportement déjà couvert par des tests gelés.
  - s16 AC1 fait exiger la qualification lors de la prise en charge (le test de s05 AC1 sur Signalé → Qualifié).
  - s14 met en attente les résidents inscrits via s01, ce qui touche les parcours de s01 et s02.
  Contrairement à s07 pour s01 AC6, aucune des deux ne dit que le test antérieur est à adapter dans son plan, comme un changement de comportement voulu.
- **mineur**, s07-staff-two-factor : AC1 et AC6 supposent un compte super-admin. Le seed de s01 n'en contient pas, et seule la note de s08 dit qu'il « vient du seed ». s07 ne dit ni qu'elle l'ajoute, ni par quel écran le super-admin réinitialise le second facteur d'un admin : la note ne prévoit qu'un écran pour l'admin.
- **mineur**, s40-council-quote-opinion : le cas d'une résidence sans membre du conseil n'est pas défini. Faut-il quand même passer par « Avis du conseil » ? La condition « tous les membres exprimés » est-elle alors satisfaite d'emblée ? AC1 et AC3 ne le tranchent pas.
- **mineur**, s51-mcp-manager-tools : AC4 exclut « la clôture hors périmètre » sans préciser s'il s'agit de Qualifié → Hors périmètre, de Hors périmètre → Clôturé, ou des deux. Le test ne peut pas être écrit sans interprétation.
- **mineur**, s48-account-erasure : déjà relevé lors de la revue précédente, et toujours sans trace :
  - l'effacement ne couvre que les résidents. Pour les artisans et le personnel, il est seulement renvoyé à la research, et rien ne le rattache à la « suppression sur demande » du PRD ;
  - les appareils push enregistrés par s36, livrée avant, ne sont pas cités. Ce sont pourtant des données personnelles, et seul le libellé générique d'AC2 les couvre.

Aucun constat critique : la couverture du PRD est complète et rien ne sort du périmètre. Le constat majeur (2FA via MCP) ne bloque pas le découpage, mais il doit être corrigé dans `docs/stories.md` avant la research de s50.

## Verdict
Max severity: major
Stories ready: yes
