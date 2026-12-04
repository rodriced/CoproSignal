# Revue des stories — CoproSignal

> Revue du découpage `docs/stories.md` avec un contexte neuf, confrontée à `docs/prd.md`. Aucune intention liée. Chaque problème est classé critique, majeur ou mineur.

**Sources relues :**
- `docs/stories.md` au commit a6ffaa3, branche dev ;
- `docs/prd.md`, modifié en dernier au commit e7787bb ;
- `docs/brief.md`, la référence vivante nommée par le PRD (tableau « Qui le voit », US-01 à US-31).

**Intentions :** aucune. `docs/intents/` n'existe pas et les 62 stories portent `Source: docs/prd.md`. Aucune source n'est inaccessible ou en brouillon.

Hors champ : `docs/lots.md` n'est pas jugé, et l'absence des ids s56, s57 et s58 est voulue.

## Couverture du périmètre
| Feature du PRD | Couverte par | OK ? |
|---|---|---|
| Inscription email + mot de passe + code d'immeuble, choix du lot ; connexion, déconnexion | s01 | ✅ |
| Signalement titre / description / catégorie / lieu / photo, lot ou parties communes | s02 (s54 pour l'affichage) | ✅ |
| Visibilité selon le lieu et isolation entre cabinets | s03, avec s04, s19, s27, s39 et s61 pour les autres lignes | ✅ |
| Suivi : « Mes incidents », « Incidents de ma résidence », détail avec frise | s02 AC6, s03 AC9, s05 AC5 | ✅ |
| File du gestionnaire, filtres par résidence et par statut | s04 | ✅ |
| Qualification et premiers statuts, commentaire obligatoire | s05, s16 | ✅ |
| Commentaires publics et internes | s06, s21 | ✅ |
| Administration : résidences, immeubles, lots, parties communes, CSV, API Adresse | s09, s10, s11, s54 | ✅ |
| Gestionnaires invités, portefeuille, validation du lot | s12, s14 | ✅ |
| Invitation d'un résident, code régénérable | s15 | ✅ |
| Paramètres du cabinet, dont le seuil des devis | s13 (ainsi que s30 et s47 pour d'autres réglages) | ✅ |
| File complète : tri urgence / ancienneté, filtres immeuble / catégorie | s17 (voir mineur 3) | ✅ |
| 2FA du personnel et du super-admin, réinitialisation journalisée | s07 | ✅ |
| Mot de passe oublié | s64 | ✅ |
| Création d'un cabinet par le super-admin | s08 | ✅ |
| Référencement des artisans | s18 | ✅ |
| Cycle de vie complet (11 statuts), relance à 48 h, fin d'accès de l'artisan à J+30 | s05 (table), s19, s20, s22, s23, s24, s29, s37, s38, s40 | ✅ |
| Devis PDF, validation, seuil | s22, s23, s40 | ✅ |
| Clôture de l'intervention : photos avant / après, rapport | s24 | ✅ |
| Lien magique | s25 | ✅ |
| Plusieurs photos, doublons du même lieu, « Moi aussi », fusion | s26, s27, s29 | ✅ |
| Urgence : astreinte, SMS, numéro d'urgence | s30, s31 | ✅ |
| Temps réel : file, statut, commentaires | s32, s33, s34 | ✅ |
| Notifications email, push et SMS, préférences | s63, s28, s35, s36, s55 | ✅ |
| Confirmation ou réouverture, confirmation automatique à 7 jours | s37 | ✅ |
| Conseil syndical : désignation, devis, avis | s39, s40 | ✅ |
| Relances sur les délais cibles | s41 | ✅ |
| Créneau d'intervention, notification, fichier .ics | s42 | ✅ |
| Historique AG, exports PDF et CSV | s43 | ✅ |
| Un compte artisan pour plusieurs cabinets | s44, s59 | ✅ |
| Notation interne des artisans | s45 | ✅ |
| Accès support temporaire et journalisé | s46 | ✅ |
| RGPD : conservation, suppression sur demande | s47, s48, s65 | ✅ |
| Tableau de bord du cabinet | s49 | ✅ |
| Serveur MCP : lecture, puis écriture du gestionnaire | s50, s51 | ✅ |
| Suggestion IA de catégorie et d'urgence (photo et description) | s52, s62, s60, s53 | ✅ |

Les écarts au brief décidés dans le PRD sont tous portés :
- Qualifié → Résolu : s05 ;
- devis refusé → Assigné : s23 et s40 ;
- aperçu des doublons et abonné « Moi aussi » : s27 ;
- signalement par le personnel : s61 ;
- réouverture depuis Clôturé jusqu'à J+15 : s37.

Les critères de sécurité du PRD sont portés aussi :
- un test par ligne de « Qui le voit » et isolation entre cabinets : s03 ;
- mêmes règles via MCP : s50 ;
- journalisation des actions sensibles : s07, s12, s23, s39, s46.

- [x] Chaque feature du tableau « In scope (core loop) » est livrée par au moins une story
- [x] Chaque intention liée est acceptée et couverte (aucune intention liée ; rien à vérifier côté tracker)

## Périmètre
- [x] Aucune exclusion du PRD n'est rouverte :
  - pas d'application native, pas de hors-ligne, pas de syndicat secondaire ;
  - pas d'API REST publique ni de webhooks : s50 ne parle que de la couche d'autorisation interne ;
  - pas de statistiques inter-cabinets : l'écran super-admin de s07 se limite aux comptes ;
  - pas de doublons par IA : s27 propose par lieu.
- [x] Aucune story ne dépasse le périmètre. Les ajouts s61, s64 et s65 s'appuient sur des décisions humaines reportées dans le PRD (Reference, ligne « Mot de passe oublié », RGPD « suppression sur demande »).

## Qualité des stories
- [x] Chaque story est une tranche livrable de bout en bout. Aucune couche technique déguisée : s63 et s52 apportent chacune une valeur utilisateur propre.
- [ ] Chaque critère d'acceptation peut devenir un test. Presque tous le peuvent ; les exceptions sont s29 (critères qui contredisent la règle de visibilité), s10 et s17 (voir constats).
- [x] Les notes agentiques sont présentes et utiles, avec des pièges et des décisions « à confirmer en research » clairement marquées.
- [x] Complexité : aucune story notée 5. Les 17 stories notées 4 énoncent leur risque (s03, s09, s12, s61, s63, s18, s19, s27, s31, s36, s39, s44, s46, s65, s50, s62, s53).

## La liste dans son ensemble
- [x] Ordre exécutable. Chaque dépendance suivie dans l'ordre du fichier : aucun cycle, aucune dépendance vers une story placée plus bas. Les mentions de stories ultérieures sont des reports explicites, pas des hypothèses.
- [x] Ids bien formés `s<number>-<slug>` et uniques : 62 stories, s01 à s55 puis s59 à s65.
- [x] Pas de chevauchement réel. Les paires s05 / s16, s23 / s40, s63 / s28 et s48 / s65 / s55 sont découpées proprement, avec une note quand une story modifie une story antérieure.

## Constats

**Majeur**

1. **s29-merge-duplicates — les critères ouvrent une fuite de visibilité.**
   - AC4 ne refuse que la fusion entre résidences différentes ou d'un incident qui n'est plus « Signalé ». Rien n'interdit une fusion qui touche un incident privatif.
   - AC2 rend l'auteur et les abonnés du doublon abonnés de la cible. Or s27 AC6 donne à un abonné la visibilité de l'auteur.
   - Premier cas : fusionner un incident dans l'incident privatif d'un autre lot donne à des tiers l'accès au logement d'un autre résident. Cela contredit s03 AC6 et la promesse du PRD « sans jamais voir le logement d'un autre ».
   - Second cas : AC2 rattache aussi les pièces jointes. Les photos d'un doublon privatif fusionné dans un incident de partie commune deviennent visibles de toute la résidence ou de tout l'immeuble.
   - La note « Piège de visibilité » ne vise que les droits de l'auteur d'un doublon privatif fusionné vers une partie commune ; elle ne neutralise ni AC2 ni ces deux cas.
   - Correction attendue (côté humain) : un critère qui borne la fusion quand un incident privatif est en jeu (ou interdit dans ce cas l'abonnement et le transfert des pièces jointes), avec son test.

**Mineurs**

2. **s39-council-members :** AC3 (un membre du conseil, qui est un résident, voit les devis) élargit s22 AC4 (devis « jamais [visible] par un résident »). Il manque la note « Cette story modifie le comportement de s22 », avec l'adaptation du test gelé de s22 AC4, que le fichier utilise ailleurs (s07, s14, s16).
3. **s17-manager-queue-full :** AC1 ne fixe pas la place des incidents sans priorité, alors que ce sont tous les incidents « Signalé », donc l'essentiel d'une file. La note renvoie à la research ; tant que ce n'est pas tranché, le critère n'est pas testable sur ce cas.
4. **s31-emergency-sms :** le marquage « urgent » posé par le résident n'apparaît nulle part côté gestionnaire. Il n'entre ni dans l'affichage de la file ni dans son tri (s17, livrée avant, trie sur la priorité de s16). Le PRD dit « tri par urgence ». C'est à préciser : l'urgence est-elle la priorité, ou le marquage doit-il remonter dans la file ?
5. **s18-reference-contractor :** AC3 ne dit pas ce que la désactivation fait aux missions en cours ni à l'accès de l'artisan. Pourtant s44 AC5 et s59 AC4 supposent qu'elle retire l'accès aux missions de ce cabinet.
6. **s21 et s34 :** leurs pièges parlent d'une mission « réassignée », mais aucune story n'ouvre de réassignation : la table de s05 n'a aucune transition Assigné → Qualifié ou Assigné du fait du gestionnaire. Une mission acceptée sans devis déposé ne peut donc pas être reprise. Le PRD ne l'exige pas explicitement ; c'est à confirmer ou à retirer des notes.
7. **s10-import-units-csv :** AC2 dit qu'une ligne invalide annule tout l'import, et AC3 qu'un lot déjà présent est « signalé et non dupliqué ». On ne sait pas si un doublon annule l'import ou s'il est seulement ignoré. Le résultat attendu est ambigu pour un test.
8. **s42-intervention-slot :** AC3 notifie « selon leurs préférences », mais aucune story n'ajoute cet événement aux préférences de s35, et le canal n'est pas nommé.
9. **s40-council-quote-opinion :** rien ne prévient les membres du conseil qu'un avis est attendu, alors qu'ils ont 5 jours et se connectent rarement. Le PRD ne le demande pas ; c'est à signaler en research.
10. **En-tête de `docs/stories.md` :** il place s55 « après s48 » et s65 « suit s48 ». L'ordre réel est s48 → s65 → s55. C'est de la formulation, sans effet sur les dépendances.

## Verdict
Les 36 features du PRD sont couvertes, rien ne sort du périmètre et l'ordre de dépendance est exécutable. Le seul problème bloquant est s29 : ses critères, pris tels quels, figeraient en tests une fuite de la règle de visibilité, qui est le cœur de l'autorisation du produit. La correction tient en un critère, à ajouter dans `docs/stories.md`.

La méthode n'impose `Stories ready: no` que pour un critique ; la revue précédente de ce dépôt avait conclu « major / yes ». « no » est retenu ici à cause de la nature de cet écart (fuite de visibilité), en attendant la correction de s29.

Max severity: major
Stories ready: no
