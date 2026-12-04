# Revue des stories — CoproSignal

> Relecture à froid de `docs/stories.md` par rapport à `docs/prd.md`, sans intent liée. Chaque problème est classé critique, majeur ou mineur.

Sources relues :
- `docs/prd.md` et `docs/stories.md` au commit 46a5efd (branche `dev`).
- `docs/brief.md`, la référence vivante nommée par le PRD : tableau « Qui le voit », table des US et diagramme `docs/brief-diagrams/cycle-de-vie-incident.png`.
- Aucune intent : `docs/intents/` n'existe pas, et les 62 stories indiquent `Source: docs/prd.md`.
- `docs/lots.md` : seulement l'ordre de livraison, pour vérifier les références en avant. Il n'est pas jugé ici.

## Couverture du périmètre
| Feature du PRD / écart décidé | Couverte par | OK ? |
|---|---|---|
| Inscription email + mot de passe + code d'immeuble, choix du lot ; connexion, déconnexion | s01 | ✅ |
| Signalement avec une photo, dans son lot ou toute partie commune, jamais le lot d'un autre | s02 | ✅ |
| Visibilité selon le lieu, isolation entre cabinets | s03, s04 AC7, s19, s27, s39, s61 | ✅ |
| Suivi : « Mes incidents », « Incidents de ma résidence », détail avec frise | s02 AC6, s03 AC9, s05 AC5 | ✅ |
| File du gestionnaire, filtres par résidence et par statut | s04 | ✅ |
| Qualification et statuts simples, commentaire obligatoire | s05, s16 | ✅ |
| Commentaires publics et internes | s06, s21 | ✅ |
| Administration : résidences, immeubles, lots, parties communes, import CSV, API Adresse | s09, s10, s11, s54 | ✅ |
| Gestionnaires invités et portefeuille ; validation du lot | s12, s14 | ✅ |
| Invitation d'un résident ; code d'immeuble régénérable | s15 (code visible : s09 AC8) | ✅ |
| Paramètres du cabinet, dont le seuil des devis | s13 (plus la durée de conservation en s47) | ✅ |
| File complète : tri par urgence et ancienneté, filtres immeuble et catégorie | s17 | ✅ |
| 2FA obligatoire pour gestionnaires, admins, super-admin ; réinitialisation journalisée | s07 | ✅ |
| Mot de passe oublié | s64 | ✅ |
| Création d'un cabinet par le super-admin | s08 | ✅ |
| Référencement des artisans | s18 | ✅ |
| Cycle de vie complet (11 statuts), assignation, acceptation ou refus, relance 48 h, fin d'accès à 30 jours | s56, s19, s20, s38 (+ s22–s24, s29, s37, s40) | ✅ (voir le finding sur s40) |
| Devis PDF, validation, seuil | s22, s23, s40 | ✅ |
| Clôture de l'intervention : photos avant/après, rapport | s24 | ✅ |
| Lien magique | s25 | ✅ |
| Plusieurs photos, doublons par lieu, « Moi aussi », fusion | s26, s27, s29 | ✅ |
| Urgence : astreinte, SMS, numéro d'urgence | s30, s31 | ✅ |
| Temps réel : file, statut, commentaires | s32, s33, s34 | ✅ |
| Notifications email, push, SMS, préférences par canal et par événement | s63, s28, s35, s36, s55 | ✅ |
| Confirmation ou réouverture, clôture automatique à 7 jours | s37 | ✅ |
| Conseil syndical : désignation, devis, avis au-dessus du seuil | s39, s40 | ✅ |
| Relances sur les délais cibles | s41 | ✅ |
| Créneau d'intervention, résidents notifiés, .ics | s42 | ✅ |
| Historique pour l'AG, exports PDF et CSV | s43 | ✅ |
| Un compte artisan pour plusieurs cabinets | s44, s59 | ✅ |
| Notation interne des artisans | s45 | ✅ |
| Accès support temporaire et journalisé | s46 | ✅ |
| RGPD : conservation et suppression sur demande | s47, s48 | ✅ (voir les findings sur s48 et s55) |
| Tableau de bord du cabinet | s49 | ✅ |
| Serveur MCP : lecture, puis écriture du gestionnaire | s50, s51 | ✅ |
| Suggestion de catégorie et d'urgence par IA, depuis la photo et la description | s52, s62, s60, s53 | ✅ |
| Écart : Qualifié → Résolu sans intervention ; devis refusé → Assigné | s56 AC4, s23 AC2 | ✅ (le cas « Avis du conseil » n'a pas de sortie, voir s40) |
| Écart : aperçu des doublons ; abonné « Moi aussi » = auteur | s27 AC1, AC6 | ✅ |
| Écart : signalement par le personnel pour le compte d'un résident | s61 | ✅ |
| Écart : réouverture jusqu'à J+15, même après la clôture automatique | s37 AC3 | ✅ |

- [x] Chaque feature du tableau « In scope (core loop) » est livrée par au moins une story.
- [x] Intents : aucune n'est liée, donc rien à vérifier.

## Périmètre
- [x] Aucune exclusion du PRD n'est rouverte, donc aucune intent n'est requise :
  - pas d'app native, de syndicat secondaire ni de mode hors-ligne (s32 AC3 ne gère qu'une reconnexion) ;
  - pas d'API REST ni de webhook ;
  - pas de statistiques inter-cabinets ;
  - doublons par lieu uniquement.
- [x] Aucune story ne sort du périmètre. s59 (vue de toutes les missions) découle de l'US-07 du brief (« centraliser mes missions ») et de la feature multi-cabinet du PRD.

## Qualité des stories
- [x] Chaque story est une tranche livrable de bout en bout, pas une couche technique. s63 et s52 ont une valeur propre.
- [ ] Chaque critère d'acceptation peut devenir un test. Exception : s40 AC3 laisse un état sans issue (voir les findings).
- [x] Les notes agentiques sont présentes et utiles partout.
- [ ] Les complexités sont notées, et chaque 4 énonce son risque. En revanche, s56 reste notée 5 sans être découpée, par exception humaine documentée.

## La liste dans son ensemble
- [ ] Ordre des dépendances : aucun cycle, mais une référence en avant (s55 AC7 vers s48), plus des dépendances non déclarées.
- [x] Les ids sont bien formés, uniques et stables. s57 et s58 sont absents, ce qui est expliqué en tête de fichier.
- [x] Pas de chevauchement réel. Les découpages s05/s56, s16/s56, s28/s63, s52/s62/s60/s53 et s30/s31 sont nets.

## Findings
- **majeur — s40 / s56 (table des transitions) :** un devis peut se retrouver bloqué au statut « Avis du conseil ».
  - La table de s56 ne donne qu'une sortie : Avis du conseil → Devis validé. Cela suit le diagramme.
  - Or s40 AC3 interdit de valider sans majorité favorable. Avec un avis majoritairement défavorable, ou si aucun avis n'est rendu en 5 jours, l'incident n'a plus aucune transition et reste bloqué.
  - L'écart du PRD (« un devis refusé ramène l'incident à Assigné ») n'est appliqué qu'à « Devis déposé ».
  - Il manque une transition Avis du conseil → Assigné (devis refusé) et un critère de s40 qui la teste. Les cas d'égalité et d'absence d'avis sont aussi renvoyés à la research, alors que l'issue dépend d'eux.
- **majeur — s55 AC7 :** référence en avant.
  - Le critère exige que la suppression de compte (s48) efface le numéro de mobile. Mais s48 vient après s55 dans `docs/stories.md`, et s55 ne déclare pas s48 en dépendance.
  - Dans l'ordre du fichier, AC7 ne peut pas être testé quand s55 est livrée. La note « qui peut avoir été livrée avant » rend ce critère conditionnel.
  - `docs/lots.md` livre s48 (lot 4) avant s55 (lot 5), mais c'est le fichier des stories qui fait foi pour l'ordre.
  - Correction : déclarer s48 en dépendance de s55, ou placer s48 avant s55.
- **majeur (exception acceptée) — s56 :** la complexité 5 n'est pas découpée.
  - Le barème de la méthode classe cela en majeur. Le maintien est une décision humaine explicite du 2026-12-03, prise en connaissance de l'écart, avec la migration isolée sur le parcours `full` dans un commit séparé.
  - Signalé pour la traçabilité. Aucune action n'est attendue sauf si cette décision est revue.
- **mineur — s48 :** personne n'est chargé d'effacer certaines données.
  - La note confie l'effacement des abonnements (s27) et des fusions (s29) à ces stories, « livrées après celle-ci ». Or s27 et s29 précèdent s48, dans le fichier comme dans les lots, et aucune n'a de critère d'effacement.
  - Les critères de s48 ne couvrent ni les liens d'abonnement, ni la désignation de s61, ni l'appartenance au conseil (s39).
- **mineur — s33, s34 :** dépendances non déclarées.
  - s33 AC2 (refus d'un artisan) suppose s20, et sa note suppose s17. s34 AC2 (commentaires internes) suppose s21, et sa note suppose s27.
  - Ces stories sont placées plus haut dans le fichier, donc l'ordre s'exécute. Mais seule s32 est déclarée, ce qui fragilise tout regroupement en lots.
- **mineur — s25 AC5 :** le critère ne cite que « gestionnaire ou admin » et omet le super-admin. C'est incohérent avec s07 AC1 et s64 AC5, qui soumettent le super-admin à la 2FA.
- **mineur — s46 AC4 / s08 :** l'invariant « sans accès accordé, le super-admin ne voit aucune donnée métier » n'arrive qu'avec s46. Entre s08 et s46, aucun critère ne fixe l'accès du super-admin aux données d'un cabinet. s03 AC7 ne vise que « un utilisateur d'un cabinet ».

## Verdict
Aucun critique. Les deux majeurs non acceptés (s40/s56 et s55 AC7) sont des corrections de quelques lignes dans `docs/stories.md`. Il vaut mieux les faire avant `/ztp-architect`.

Max severity: major
Stories ready: yes
