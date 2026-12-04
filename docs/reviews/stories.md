# Revue du découpage — CoproSignal

> Revue en contexte neuf de `docs/stories.md` contre `docs/prd.md` et les intents acceptés liés. Chaque problème est classé : critical, major ou minor.

**Sources relues :**
- `docs/prd.md`, au commit e7787bb.
- `docs/stories.md`, au commit ed3c3a6 sur `dev`.
- `docs/brief.md`, référence vivante nommée par le PRD, consultée pour le tableau « Qui le voit » et les US.
- `templates/stories-review-checklist.md`.

Aucun intent : `docs/intents/` n'existe pas et toutes les stories portent `Source: docs/prd.md`. `docs/lots.md` n'est pas jugé.

## Couverture du périmètre
| Feature du PRD | Couverte par | OK ? |
|---|---|---|
| Inscription email/mot de passe + code d'immeuble, choix du lot ; connexion, déconnexion | s01 | ✅ |
| Signalement titre/description/catégorie/lieu/photo, lot ou partie commune, jamais le lot d'un autre | s02 | ✅ |
| Visibilité selon le lieu et isolation entre cabinets | s03 (+ s04, s19, s27, s39, s61) | ✅ |
| Suivi : Mes incidents, Incidents de ma résidence, détail avec frise | s02 AC6, s03 AC9, s05 AC5 | ✅ |
| File du gestionnaire, filtres résidence et statut | s04 | ✅ |
| Qualification et premiers statuts, commentaire obligatoire | s05, s16 | ✅ |
| Commentaires publics et internes | s06, s21 | ✅ |
| Administration résidences/immeubles/lots/parties communes, CSV, API Adresse | s09, s10, s11, s54 | ✅ |
| Gestionnaires invités, portefeuille, validation du lot | s12, s14 | ✅ |
| Invitation d'un résident, code régénérable | s15 (code visible : s09 AC8) | ✅ |
| Paramètres du cabinet, dont le seuil des devis | s13 (+ s30, s47) | ✅ |
| File complète : tri urgence/ancienneté, filtres immeuble/catégorie | s17 | ✅ |
| 2FA du personnel et du super-admin, réinitialisation journalisée | s07 (enrôlement : s08 AC2, s12 AC1) | ✅ |
| Mot de passe oublié | s64 | ✅ |
| Création d'un cabinet par le super-admin | s08 | ✅ |
| Référencement des artisans | s18 | ✅ |
| Cycle de vie complet (11 statuts), assignation, acceptation/refus, relance 48 h, fin d'accès 30 j | s05 (table), s19, s20, s22, s23, s24, s29, s37, s38, s40 | ✅ |
| Devis PDF, validation, seuil | s22, s23, s40 | ✅ |
| Clôture de l'intervention, photos avant/après, rapport | s24 | ✅ |
| Lien magique | s25 | ✅ |
| Plusieurs photos, doublons par lieu, « Moi aussi », fusion | s26, s27, s29 | ✅ |
| Urgence : astreinte, SMS, numéro d'urgence | s30, s31 | ✅ |
| Temps réel : file, statut, commentaires | s32, s33, s34 | ✅ |
| Notifications email, push, SMS, préférences canal × événement | s63, s28, s35, s36, s55 | ✅ |
| Confirmation ou réouverture, clôture automatique à 7 j | s37 | ✅ |
| Conseil syndical : désignation, devis, avis | s39, s40 | ✅ |
| Relances sur délais cibles | s41 | ✅ |
| Créneau d'intervention, résidents notifiés, .ics | s42 | ✅ |
| Historique AG, exports PDF/CSV | s43 | ✅ |
| Compte artisan multi-cabinets | s44, s59 | ✅ |
| Notation interne des artisans | s45 | ✅ |
| Accès support temporaire journalisé | s46 | ✅ |
| RGPD : conservation, suppression sur demande | s47, s48, s65 | ✅ |
| Tableau de bord du cabinet | s49 | ✅ |
| Serveur MCP lecture puis écriture gestionnaire | s50, s51 | ✅ |
| Suggestion catégorie et urgence par IA (photo + description) | s52, s62, s60, s53 | ✅ |
| Écarts au brief du 2026-12-03 (cycle de vie, doublons, signalement par le personnel, réouverture) | s05/s23/s40, s27 AC1/AC6, s61, s37 | ✅ |

- [x] Chaque feature du tableau « In scope (core loop) » est livrée par au moins une story.
- [x] Intents : aucun n'est lié, il n'y a donc aucune source tracker à vérifier.

## Périmètre
- [x] Aucune exclusion du PRD n'est réintroduite. Il n'y a ni app native, ni syndicat secondaire, ni hors-ligne, ni API REST publique ou webhooks. Il n'y a pas non plus de statistiques inter-cabinets : l'écran super-admin de s07 ne liste que des comptes. Les doublons sont proposés par lieu seulement (s27).
- [x] Aucune story ne dépasse le périmètre. s61, s64, s65 et l'extension de s40 s'appuient sur des décisions humaines datées et sur les écarts du PRD. Deux légères divergences documentées sont relevées en minor : s51 AC4 et le secours par mots-clés de s52/s62.

## Qualité des stories
- [x] Chaque story est une tranche livrable de bout en bout. Aucune couche technique déguisée.
- [x] Les critères sont testables. Quelques imprécisions sont relevées en minor : s32 AC3, s42 AC3, s49 AC3.
- [x] Les notes agentiques sont présentes partout et utiles.
- [x] La complexité est notée partout. Aucune story n'est notée 5. Les stories notées 4 énoncent toutes leur risque : s03, s09, s12, s18, s19, s27, s31, s36, s39, s44, s46, s50, s53, s61, s62, s63, s65.

## La liste dans son ensemble
- [x] L'ordre de dépendance est exécutable. Les 62 stories vérifiées dans l'ordre du fichier : aucun cycle, aucune dépendance déclarée vers une story placée plus bas. Les mentions de stories ultérieures sont toutes dans des notes de type « arrive en sXX ».
- [x] Les ids sont tous au format `s<number>-<slug>` et uniques. Les trous s56, s57 et s58 sont expliqués dans l'en-tête.
- [x] Pas de chevauchement réel. Trois recouvrements mineurs sont signalés plus bas.

## Constats
1. **minor — s29 (note « Règle de visibilité »)** : la note affirme que les pièces jointes transférées « ne sont montrées à personne de nouveau ». C'est faux pour une partie commune d'immeuble. L'auteur ou un abonné de l'incident cible qui habite un autre immeuble voit les photos de la cible (s27 AC6). Il verra donc après la fusion les photos du doublon, qu'il ne voyait pas avant. Ce comportement est conforme au brief (US-14 : « pièces jointes regroupées »), mais la note donne une garantie fausse à la research.
2. **minor — s27 AC5 / s29 (note sur « ouvert »)** : les deux stories ne définissent pas « ouvert » de la même façon. s29 dit « ni Résolu, ni Clôturé, ni Fusionné, ni Hors périmètre, comme pour s27 AC5 ». Or s27 AC5 n'exclut que Clôturé et Hors périmètre (Fusionné est exclu par s29 AC6). Un incident « Résolu » serait donc proposé pour « Moi aussi », mais ne pourrait pas servir de cible de fusion.
3. **minor — s29 AC3 / s63 AC1** : le passage Signalé → Fusionné est un changement de statut, donc s63 envoie déjà un email à l'auteur. s29 AC3 risque de produire une seconde notification. Il faut préciser si c'est le même email ou un email distinct.
4. **minor — s21 AC4 / s06 AC1 + s19 AC3** : dès s19, l'artisan voit l'incident, donc s06 AC1 lui permet déjà de commenter publiquement. s21 AC4 réattribue une capacité déjà livrée.
5. **minor — s42 AC3** : « notifiés selon leurs préférences », mais l'événement « créneau » n'est pas déclaré comme type de préférence (s35), et sa valeur par défaut n'est pas fixée. s41 AC5, lui, le fait pour la relance. Le test n'est donc pas déterminé.
6. **minor — s49 AC3** : « un jeu de données de référence connu » ne devient un test qu'une fois tranchées les définitions renvoyées à la research : délai moyen, coût HT ou TTC.
7. **minor — s32 AC3** : « dès que le réseau revient » n'a pas de borne de temps. Il manque une limite, par exemple les 3 s de AC1.
8. **minor — s14** : la reprise des résidents inscrits avant la story (« considérés comme validés ») n'existe que dans une note. Aucun critère ne la teste.
9. **minor — s47 AC3** : la purge retire le lien vers l'auteur et les abonnés, mais ne nomme ni le résident désigné (s61) ni les commentaires d'avis du conseil (s40). La règle générale de s61 couvre probablement le désigné ; il vaut mieux l'écrire.
10. **minor — s51 AC4** : par décision de l'agent « à confirmer en research », la fusion et le hors périmètre sont retirés du canal MCP. Le PRD promet les outils d'écriture du gestionnaire et n'exige pour les actions sensibles qu'elles restent « explicites et tracées ». Ses actions sensibles listées sont la validation de devis, l'accès support et le changement de rôle. C'est une réduction de périmètre, à faire trancher par un humain avant le plan.
11. **minor — s32 (note)** : le choix de l'interrogation régulière et l'exclusion de SSE/WebSocket sont des décisions d'architecture. Elles ne figurent ni dans le PRD ni dans un ADR, seulement dans les stories et dans `docs/chiffrage.md`. Elles relèvent de `/ztp-architect`.
12. **minor — s52 / s62 AC2-AC3** : le secours par mots-clés va au-delà du PRD (« sinon elle est ignorée »). C'est compatible avec « ne bloque jamais », mais l'écart est seulement « assumé » dans une note, sans décision humaine explicite.
13. **minor — s20** : la perte d'accès de l'artisan après un refus n'est qu'une note. Il n'y a pas de critère dédié ; elle n'est couverte qu'indirectement par s19 AC4.
14. **minor — s65** : AC2 efface le téléphone, qui inclut le numéro d'astreinte de s30, mais s30 n'est pas dans ses dépendances. L'ordre du fichier reste correct.
15. **minor — en-tête de `docs/stories.md`** : il dit « s55 après s48 », alors que s65 s'intercale entre les deux. C'est une formulation à ajuster.

## Verdict
Les 36 features du PRD et ses écarts au brief sont toutes couvertes. Il n'y a aucune fuite hors périmètre, aucune story notée 5, aucune dépendance vers l'avant et aucun id en double. Les quinze constats sont mineurs. Les points 10 (s51 AC4) et 2 (définition de « ouvert ») gagnent à être tranchés avant la research des stories concernées.

Max severity: minor
Stories ready: yes
