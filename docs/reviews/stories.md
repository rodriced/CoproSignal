# Relecture du découpage — CoproSignal

> Relecture à froid de `docs/stories.md` par rapport à `docs/prd.md` et aux intents acceptés qu'il référence. Chaque problème est classé critique, majeur ou mineur.

**Sources relues :**
- `docs/stories.md` et `docs/prd.md` au commit `d35e5d5` (branche `dev`). Le PRD a été modifié pour la dernière fois au commit `e7787bb`.
- `docs/brief.md`, la référence vivante nommée par le PRD. Seuls le tableau « Qui le voit » (l.49-57) et les US-10, 11, 12 et 24 ont été lus.
- Intents : aucun. `docs/intents/` n'existe pas et les 61 stories ont toutes « Source: docs/prd.md ». Aucune source n'est inaccessible.
- Exclus de la relecture : `docs/lots.md` n'est pas jugé, et l'absence des ids s56, s57 et s58 est voulue (expliquée dans l'en-tête).

## Couverture du périmètre
| Feature du PRD | Couverte par | OK ? |
|---|---|---|
| Inscription (email, mot de passe, code d'immeuble, choix du lot) ; connexion, déconnexion | s01 | ✅ |
| Signalement (titre, description, catégorie, lieu, une photo ; son lot ou toute partie commune, jamais le lot d'un autre) | s02 | ✅ |
| Visibilité selon le lieu (« Qui le voit ») et isolation entre cabinets | s03 ; s04 (personnel) ; s19 (artisan) ; s27 (aperçu des doublons, « Moi aussi ») ; s39 (conseil) ; s61 (résident désigné) | ✅ |
| Suivi : « Mes incidents », « Incidents de ma résidence », détail avec frise | s02 AC6, s03 AC9, s05 AC5 | ✅ |
| File du gestionnaire filtrée par résidence et statut | s04 | ✅ |
| Qualification et premiers statuts (Signalé → Qualifié → Résolu / Hors périmètre), commentaire obligatoire | s05, s16 | ✅ |
| Commentaires publics et internes | s06, s21 | ✅ |
| Administration (résidences, immeubles, lots, parties communes, import CSV, API Adresse) | s09, s10, s11, s54 | ✅ |
| Gestionnaires invités, portefeuille, validation du lot | s12, s14 | ✅ |
| Invitation d'un résident, code d'immeuble régénérable | s15 (+ s09 AC8 pour l'affichage du code) | ✅ |
| Paramètres du cabinet, dont le seuil des devis | s13 | ✅ |
| File complète (tri urgence/ancienneté, filtres immeuble et catégorie) | s17 | ✅ |
| Double authentification du personnel, réinitialisation journalisée | s07 (+ s08 AC2, s12 AC1) | ✅ |
| Mot de passe oublié | s64 | ✅ |
| Création d'un cabinet par le super-admin | s08 | ✅ |
| Référencement des artisans | s18 | ✅ |
| Cycle de vie complet (11 statuts), assignation, acceptation ou refus motivé, relance à 48 h, fin d'accès à 30 jours | s05 (table des transitions), s19, s20, s22, s23, s24, s29, s37, s38, s40 | ✅ |
| Devis PDF, validation, seuil | s22, s23, s40 | ✅ |
| Clôture de l'intervention (photos avant/après, rapport) | s24 | ✅ |
| Lien magique | s25 | ✅ |
| Plusieurs photos, doublons du même lieu, « Moi aussi », fusion | s26, s27, s29 | ✅ |
| Urgence (astreinte, SMS, numéro d'urgence) | s30, s31 | ✅ |
| Temps réel (file, statut, commentaires) | s32, s33, s34 | ✅ |
| Notifications email, push et SMS, préférences par canal et par événement | s63, s28, s35, s36, s55 | ✅ |
| Confirmation ou réouverture, confirmation automatique à 7 jours | s37 | ✅ |
| Conseil syndical (désignation, accès aux devis, avis au-dessus du seuil) | s39, s40 | ✅ |
| Relances sur les délais cibles | s41 | ✅ |
| Créneau d'intervention, résidents notifiés, fichier .ics | s42 | ✅ |
| Historique pour l'AG, exports PDF et CSV | s43 | ✅ |
| Un compte artisan pour plusieurs cabinets | s44, s59 | ✅ |
| Notation interne des artisans | s45 | ✅ |
| Accès support temporaire et journalisé | s46 (interdiction par défaut en s08 AC7) | ✅ |
| RGPD : durée de conservation, suppression sur demande | s47 ; s48 pour les résidents seulement | ⚠️ partielle (voir les problèmes) |
| Tableau de bord du cabinet | s49 | ✅ |
| Serveur MCP (lecture pour tous les rôles, puis écriture du gestionnaire, mêmes droits) | s50, s51 | ✅ |
| Suggestion de catégorie et d'urgence par IA (photo et description) | s52, s62, s60, s53 | ✅ |

Contraintes et critères de succès transverses :
- **Journalisation des actions sensibles :** s07 AC7, s12 AC5, s23 AC5, s39 AC5, s46 AC5.
- **Aucun fichier public :** s02 AC7, s03 AC8, s22 AC5, s24 AC5, s53 AC3.
- **Isolation dès la première story :** notes de s01.
- **SMS en moins de 30 s :** s31 AC2.
- **Temps réel en moins de 3 s :** s32 AC1.
- **IA en moins de 5 s :** s62 AC2.
- **Règles vérifiées aussi via MCP :** s50 AC3 et AC4.
- **Un test par ligne de « Qui le voit » :** les trois lignes du brief, plus les lignes ajoutées par les écarts du PRD (aperçu des doublons, abonné, résident désigné), sont portées par s03 AC1 à AC6, s27 AC1 et AC6, et s61 AC4.

- [x] Chaque feature du tableau « In scope (core loop) » du PRD est livrée par au moins une story (s48 partiellement, voir les problèmes)
- [x] Chaque intent lié est accepté et couvert : sans objet, aucun intent

## Périmètre
- [x] Aucune exclusion du PRD n'est modifiée (aucun intent n'est nécessaire)
- [x] Aucune story ne sort du périmètre. Chaque exclusion vérifiée :
  - pas d'application native ;
  - pas de syndicat secondaire ;
  - pas de mode hors-ligne : s32 AC3 ne fait que se resynchroniser après une coupure ;
  - pas d'API REST ni de webhooks ;
  - pas de statistiques inter-cabinets : l'écran du super-admin en s07 liste seulement des comptes ;
  - pas de détection des doublons par IA : s27 propose les doublons par lieu, et s52 suggère une catégorie, pas un doublon.

## Qualité des stories
- [x] Chaque story est une tranche livrable de bout en bout, pas une couche technique
- [x] Chaque critère d'acceptation peut devenir un test (deux réserves mineures, voir les problèmes)
- [x] Les notes agentiques sont présentes et utiles partout
- [x] Chaque story a une complexité, aucune n'est à 5, et chaque 4 annonce son risque (« Risque (complexité 4) » dans s03, s09, s12, s61, s63, s18, s19, s27, s31, s36, s39, s44, s46, s50, s62, s53)

## La liste dans son ensemble
- [x] L'ordre des dépendances est exécutable. Chaque dépendance déclarée des 61 stories pointe vers une story placée plus haut, et il n'y a aucun cycle. Les placements annoncés dans l'en-tête correspondent au fichier (s54 après s09, s64 après s08, s61 après s15, s63 après s61, s55 après s48, s59 après s44, s60 après s62). Les changements de comportement d'une story antérieure sont tous déclarés : s07 → s01, s14 → s01/s02, s16 → s05, s40 → s23, s44 → s18.
- [x] Les ids sont bien formés, uniques et stables. Il n'y a ni doublon ni renumérotation, et les trous s56, s57 et s58 sont expliqués.
- [x] Aucune story ne recouvre une autre. Les tranches voisines sont découpées explicitement : s63/s28, s52/s62, s44/s59, s05/s16, s14/s15.

## Problèmes
- **majeur — s48 / couverture RGPD :** le PRD promet la « suppression sur demande » pour tous, mais s48 ne couvre que les résidents. Sa note reconnaît le manque (« La suppression pour un artisan ou un membre du personnel n'a pas encore de story ») et le renvoie à plus tard, sans décision humaine enregistrée ni modification du PRD. Le cœur de la promesse est livré (données et photos des résidents), mais l'artisan, dont le compte peut être celui d'une personne physique, et le personnel restent sans recours dans l'outil. Pour corriger, l'humain a deux options :
  - ajouter une story, ou étendre s48 ;
  - restreindre explicitement la ligne RGPD du PRD (ou passer par `/ztp-intent`).
- **mineur — s29 :** les critères sont numérotés dans le désordre (AC6 avant AC5). Les tests et le plan les citeront par numéro.
- **mineur — s20 / s63 :** la note de s20 présente AC4 comme « le premier traitement asynchrone et planifié du produit », alors que s63, placée avant, pose déjà l'envoi asynchrone. Il faudrait écrire « premier traitement planifié ».
- **mineur — s33 et s34 :** « sans rechargement » n'a pas de délai, contrairement à s32 AC1 (moins de 3 s). Sans borne, le test d'acceptation doit en choisir une arbitrairement.
- **mineur — s45 :** l'expression « pour un incident qu'il a traité » est ambiguë : artisan assigné, travaux faits (s24) ou incident clôturé ? La dépendance déclarée (s44) n'inclut pas s24. L'ordre du fichier reste exécutable, mais le critère n'est pas testable sans trancher.

## Verdict
Aucun problème critique : toutes les features du PRD sont couvertes, rien ne sort du périmètre et l'ordre est exécutable. Le point majeur sur s48 reste à trancher par l'humain avant d'ouvrir le pilote.

Max severity: major
Stories ready: yes
