# Stories Review — CoproSignal

> Relecture à froid de `docs/stories.md` contre `docs/prd.md`. Aucune intent liée : chaque story a pour source `docs/prd.md`.

Sources reviewed : `docs/prd.md` et `docs/stories.md` au commit `f96cd15` (branche `dev`). `docs/brief.md` a servi de référence pour les écarts et la matrice. Aucune intent liée, donc aucune source de tracker à vérifier.

## Perimeter coverage
| PRD feature | Covered by | OK? |
|---|---|---|
| L1 Inscription par code d'immeuble, choix du lot, connexion, déconnexion | s01 | ✅ |
| L1 Signalement avec photo, lot propre ou parties communes de la résidence | s02 | ✅ |
| L1 Visibilité selon le lieu, isolation entre cabinets | s03, s04 (personnel) | ✅ |
| L1 Suivi : Mes incidents, Incidents de ma résidence, détail avec frise | s02 AC6, s03 AC9, s05 AC5 | ✅ |
| L1 File du gestionnaire, filtres résidence et statut | s04 | ✅ |
| L1 Qualification et statuts simples avec commentaire obligatoire | s05 (scénario du brief), qualification complète en s16 | ✅ |
| L1→2 Commentaires publics puis internes | s06, s21 | ✅ |
| L2 Administration résidences, immeubles, lots, parties communes, CSV, API Adresse | s09, s54, s10, s11 | ✅ |
| L2 Gestionnaires invités et portefeuille ; validation du lot | s12, s14 | ✅ |
| L2 Invitation d'un résident ; code régénérable | s15 | ✅ |
| L2 Paramètres du cabinet (seuil des devis) | s13 | ✅ |
| L2 File complète (tri, filtres immeuble et catégorie) | s17 | ✅ |
| L2 Double authentification du personnel | s07 (+ s08 AC2, s12 AC1, s25 AC5) | ✅ |
| L2 Création d'un cabinet par le super-admin | s08 | ✅ |
| L2 Référencement des artisans | s18 | ✅ |
| L2 Cycle de vie à 11 statuts, acceptation ou refus, relance à 48 h, fin d'accès à J+30 | s56, s19, s20, s38 (déplacée au lot 3, avec justification) | ✅ |
| L2 Devis PDF, validation, seuil | s22, s23 | ✅ |
| L2 Clôture de l'intervention (photos avant/après, rapport) | s24 | ✅ |
| L3 Lien magique | s25 | ✅ |
| L3 Plusieurs photos, doublons par lieu, Moi aussi, fusion | s26, s27, s29 | ✅ |
| L3 Urgence : astreinte, SMS, numéro d'urgence | s30, s31 | ✅ |
| L3 Temps réel : file, statut, commentaires | s32, s33, s34 | ✅ |
| L3 Notifications email, push, SMS, préférences canal × événement | s28, s35, s36, s55 | ✅ |
| L3 Confirmation, réouverture, clôture automatique à 7 jours | s37 | ✅ |
| L4 Conseil syndical : membres, devis, avis | s39, s40 | ✅ |
| L4 Relances sur les délais cibles | s41 | ✅ |
| L4 Créneau, notification, .ics | s42 | ✅ |
| L4 Historique pour l'AG, exports PDF et CSV | s43 | ✅ |
| L4 Un compte artisan pour plusieurs cabinets | s44, s59 (brief US-07 « centraliser mes missions ») | ✅ |
| L4 Notation interne des artisans | s45 | ✅ |
| L4 Accès support temporaire journalisé | s46 | ✅ |
| L4 RGPD : conservation, suppression sur demande | s47, s48 | ✅ |
| L5 Tableau de bord du cabinet | s49 | ✅ |
| L5 Serveur MCP : lecture, puis écriture du gestionnaire | s50, s51 | ✅ |
| L5 Suggestion IA de catégorie et d'urgence (photo et description) | s52, s62, s60, s53 | ✅ |
| Écarts au brief : Qualifié → Résolu ; devis refusé → Assigné | s56 AC4, s23 AC2 | ✅ |
| Écart : aperçu des doublons, abonné = auteur | s27 AC1, AC6 | ✅ |
| Écart : signalement par le personnel pour un résident | s61 | ✅ |
| Écart : réouverture jusqu'à J+15, y compris depuis Clôturé | s37 AC3 | ✅ |
| Succès sécurité : un test par ligne de « Qui le voit », isolation, mêmes règles via MCP | s03, s27, s61, s39, s19, s50 AC3/AC4 | ✅ |

- [x] Chaque feature du tableau « In scope (core loop) » du PRD est livrée par au moins une story
- [x] Aucune intent liée (rien à vérifier)

## Scope
- [x] Aucune exclusion du PRD n'est modifiée. Pas d'app native ; pas de syndicat secondaire ; s32 AC3 couvre la reconnexion, pas un mode hors ligne ; pas d'API REST ni de webhooks (s50 renvoie à la couche d'autorisation interne) ; pas de statistiques inter-cabinets ; doublons proposés par lieu seulement (s27).
- [x] Aucune story ne dépasse le périmètre. s52 (suggestion par mots-clés) est une tranche de la feature IA, et elle est signalée comme écart assumé.

## Story quality
- [x] Chaque story est une tranche livrable de bout en bout, pas une couche technique (le seed est une tâche de s01)
- [x] Chaque critère d'acceptation peut devenir un test (exceptions mineures plus bas : s61 AC4, s40 AC3)
- [x] Notes agentiques présentes et utiles dans les 60 stories
- [ ] Complexité notée ; aucun 5 non découpé — **s56 reste à 5** ; chaque story notée 4 nomme son risque (vérifié pour les 16 stories notées 4)

## The list as a whole
- [x] L'ordre de haut en bas s'exécute : aucun cycle, aucune référence vers l'avant dans l'ordre de la liste. Le champ Dependencies est incomplet pour plusieurs stories (mineur, voir plus bas).
- [x] Ids bien formés et uniques : 60 en-têtes, s01–s56, s59–s62. s57 et s58 sont documentés comme jamais attribué et retiré.
- [x] Pas de vrai doublon (un léger chevauchement entre s21 et s06)

## Findings
- **major** — s56-incident-lifecycle — Elle reste notée 5 et n'est pas découpée (cycle de vie complet plus reprise des données du lot 1). La méthode ne permet pas de garder un 5 en une seule story. La note s'appuie sur une décision humaine explicite du 2026-12-03, en connaissance de l'écart. C'est donc un écart assumé : il ne bloque pas, mais reste un major tant que la personne qui l'a accepté ne le reconsidère pas.
- **minor** — dependencies — Des champs Dependencies sont incomplets. L'ordre de la liste reste correct, mais toute exécution parallèle fondée sur le champ déclaré casserait :
  - s16 et s56 ne déclarent pas s05, alors que s16 AC1/AC3 utilisent les statuts de s05 et que s56 AC5 les reprend. s05 n'est pas dans leur chaîne (s16→s12→s09→s08→s07→s04).
  - s28 AC1 et s37 AC1/AC3/AC6 dépendent de s61 sans la déclarer.
  - s34 AC2 et s38 AC2 dépendent des commentaires internes de s21 sans la déclarer.
- **minor** — s61-staff-report-incident — La seconde phrase d'AC4 (« Les stories suivantes (s28, s37) le traitent aussi comme l'auteur ») porte sur le comportement de stories futures et ne peut pas être testée dans s61. Par ailleurs, le résident désigné est absent des destinataires de s55 AC3 (SMS) et de s42 AC3 (créneau), qui ne nomment que l'auteur et les abonnés. Ce traitement de « comme l'auteur » est incohérent.
- **minor** — s40-council-quote-opinion — AC3 rend la validation impossible quand aucun avis n'est rendu sous 5 jours (aucune majorité favorable). L'incident peut alors rester bloqué en « Avis du conseil » sans aucune transition de sortie dans la table de s56. Le point est renvoyé à la research, mais le critère tel qu'écrit mène à une impasse.
- **minor** — s41-target-delay-reminders — AC1 fige les délais 24 h / 72 h / 15 j, alors que s16 laisse le nombre de niveaux de priorité à la research. Les deux doivent rester alignés.
- **minor** — s44 / s14 / s56 — L'échelle est appliquée de façon incohérente. s44 contient une reprise de données explicite (AC6, parcours `full`, commit à part) et reste notée 4. s14 traite des données existantes et reste notée 3. Or s56 est maintenue à 5 précisément à cause de sa reprise de données.
- **minor** — s53-ai-photo-suggestion — AC2 dit « ou l'absence de suggestion s'applique comme en s62 », mais en cas d'échec s62 bascule sur les mots-clés et ne laisse pas l'absence de suggestion. La formulation contredit s62.
- **minor** — s21-internal-comments — AC4 (l'artisan assigné lit et écrit les commentaires publics) recouvre s06 AC1 (« tout utilisateur qui voit l'incident ») une fois s19 livrée.
- **minor** — s51-mcp-manager-tools — AC4 exclut la « clôture hors périmètre », alors qu'AC1 expose « changer un statut ». Il manque de préciser quelles transitions (Qualifié → Hors périmètre, Hors périmètre → Clôturé) sont exclues, pour que l'exclusion puisse être testée.

## Verdict
Fichiers relus : docs/prd.md, docs/stories.md, docs/brief.md (référence), templates/stories-review-checklist.md.

Max severity: major
Stories ready: yes
