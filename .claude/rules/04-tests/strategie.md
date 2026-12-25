# Stratégie de tests · CoproSignal

Sources : PRD, `docs/stories.md` (critères d'acceptation), ADR 001–020 (notamment 003, 004, 011, 017, 020),
`AGENTS.local.md` › Project commands, `package.json`, `.husky/*`, `.lintstagedrc.json`.
Arbitrée par l'humain le 2026-12-18. Le comment écrire un test : `tests.md` (même dossier) et le
skill `testing-doctrine`.

## Définition de fini

Une story est finie quand :

| Contrôle | Commande | Quand |
|---|---|---|
| Tests unitaires et d'intégration | `pnpm test` (ciblé : `pnpm vitest run {files}`) | à la fin de la story (`Full suite: execute-end`) ; ciblé après chaque tâche |
| Typage | `pnpm typecheck` | une fois, à la fin de la story, après la dernière modification |
| Lint | `pnpm exec lint-staged` (`eslint --max-warnings=0` sur les fichiers indexés) | avant chaque commit (hook pre-commit) |
| Build de production | `pnpm build` | à la livraison, seulement si une route, le manifeste ou la configuration de packaging a bougé (`Build stage: ship-if-route`) |
| E2E de la story | `pnpm test:e2e` | une fois, à la livraison : specs ajoutées ou modifiées par la story + `e2e/smoke.spec.ts`, sur chromium |
| Smoke test en production | — | après le déploiement ; aucune commande déclarée au manifeste (`Smoke test: —`), étape décrite dans `docs/deployment.md` |
| Scan de secrets | — | aucune commande déclarée au manifeste (`Secret scan: —`) ; le hook pre-commit lance pourtant `gitleaks git --pre-commit --staged` (incohérence manifeste ↔ hook, signalée) |

Notes :
- `pnpm lint` (`eslint --max-warnings=0 .`) applique la même règle que le hook (`--max-warnings=0`) à tout le dépôt ; le hook pre-commit, lui, lance `lint-staged` sur les seuls fichiers indexés.
- Hooks : pre-commit = `lint-staged`, `gitleaks`, `pnpm typecheck` ; commit-msg = `commitlint` puis `pnpm test` (sauté pour le commit des tests d'acceptation) ; pre-push = refuse `main`, puis `pnpm typecheck`, `pnpm test`.

Et quand :
- la revue ne laisse aucun défaut critique ouvert ;
- l'écran a été regardé (contrôle visuel, Playwright chromium, viewports mobile et desktop), avec ses captures ;
- le test humain, si la story en demande un (voir « Test humain »), a été fait.

## Règles à protéger

Niveaux : **U** = unitaire pur (`*.rules.ts`) · **S** = service, repository et intégrations mockés (ADR 020, `services.md`) · **I** = intégration sur Postgres réel, rôle `coprosignal_app`, justifiée par du SQL : politique d'accès, repository, auth (`policy.md`, `data.md`) · **A** = adaptateur, service mocké · **E2E** = Playwright, 1 scénario max par story.
Fichiers : chemins selon les conventions (`src/features/<feature>/…`). Une règle, un seul niveau.

### Politique d'accès — un seul fichier, table de cas (`it.each`), niveau I

`src/server/auth/access-policy.test.ts` — chaque cas = acteur × objet × attendu sur **liste, détail et lien de fichier**. Niveau I et non U : un test de `can()` seul resterait vert si la traduction SQL (`rulesToAST` → `@ucast/sql`) cassait. Chaque story qui ajoute une ligne l'ajoute ici, jamais dans son propre test. La matrice des rôles ne vit que dans ce fichier.

Couche de toutes les lignes P : politique d'accès (CASL + filtre SQL + RLS) · Niveau : I · Fichier : `src/server/auth/access-policy.test.ts`.

| # | Cas (source) | Si elle casse | État |
|---|---|---|---|
| P01 | PC résidence → tous les résidents de la résidence (s03 AC1) | résidents privés d'info commune | à écrire |
| P02 | PC immeuble → résidents de l'immeuble (s03 AC2) | idem | à écrire |
| P03 | PC immeuble → auteur d'un autre immeuble (s03 AC3) | l'auteur perd son signalement | à écrire |
| P04 | PC immeuble → refus résident autre immeuble non auteur, liste + id direct (s03 AC4) | fuite entre immeubles | à écrire |
| P05 | Lot → auteur (s03 AC5) | — | à écrire |
| P06 | Lot → refus voisin même immeuble, liste + id (s03 AC6) | **fuite d'un logement** | à écrire |
| P07 | Autre cabinet → refus même avec id valide (s03 AC7, s49 AC4) | **fuite inter-tenant** (critère PRD) | à écrire |
| P08 | Lien photo délivré seulement si l'incident est visible (s03 AC8, s24 AC5, s22 AC5) | fichier privé servi | à écrire |
| P09 | Gestionnaire : tout son portefeuille, privatif compris ; refus hors portefeuille (s04 AC1-2) | — | à écrire |
| P10 | Admin : tout son cabinet (s04 AC7, s09 AC7) | — | à écrire |
| P11 | Super-admin : aucune donnée métier, même par id (s08 AC7) | compte plateforme lit les tenants | à écrire |
| P12 | Résident en attente ou refusé : rien (s14 AC2, AC4) | accès avant validation | à écrire |
| P13 | Résident désigné = auteur (s61 AC4) | — | à écrire |
| P14 | Abonné « Moi aussi » = auteur (s27 AC6) | — | à écrire |
| P15 | Aperçu doublons : titre/statut/date seulement, jamais privatif, ni clôturé/HP/fusionné (s27 AC1-2-5, s29 AC6) | fuite de description/photo | à écrire |
| P16 | Artisan : seulement ses missions, lot compris ; rien avant mission ; plus rien après refus (s18 AC4, s19 AC3-4, s20 note) | artisan voit tout le cabinet | à écrire |
| P17 | Artisan : accès ≤ 30 j après clôture, refus après, lien déjà obtenu compris ; rouvert → recalcul (s38 AC1-3) | accès résiduel | à écrire |
| P18 | Artisan multi-cabinet : seulement le cabinet choisi (s44 AC2-4, s50 AC9) | fuite inter-tenant | à écrire |
| P19 | Conseil : toutes PC de la résidence, aucun privatif d'autrui, devis de la résidence (s39 AC2-4, s43 AC5) | — | à écrire |
| P20 | Commentaire interne : staff + artisan assigné, jamais résident (s21 AC1-2, s06 AC2) | fuite interne | à écrire |
| P21 | Devis : gestionnaire/admin/conseil, jamais résident (s22 AC4) | — | à écrire |
| P22 | Rapport/facture : staff + artisan ; photos : quiconque voit l'incident (s24 AC4) | — | à écrire |
| P23 | Note artisan : staff du cabinet seulement (s45 AC2) | — | à écrire |
| P24 | Support : lecture seule, pendant la durée, son cabinet seul ; refus à expiration/révocation (s46 AC2-4) | brèche qui ne se referme pas | à écrire |
| P25 | Réaffectation : l'ancien gestionnaire perd l'accès (s12 AC4) | — | à écrire |
| P26 | Cumul des rôles sur un compte (s12 AC7) | syndic bénévole bloqué | à écrire |
| P27 | **Matrice des actions** : qui signale où (lot propre / PC / jamais lot d'autrui, staff dans portefeuille) ; qui change un statut, qualifie, assigne, fusionne, valide un devis, modifie le seuil, crée un cabinet, réinitialise un 2FA, invite, régénère un code, désigne le conseil, donne un avis, confirme/rouvre, note (s02 AC3, s61 AC2/AC6, s05 AC3, s16 AC4, s19, s29, s23 AC4, s13 AC3, s08 AC4, s07 AC6-7, s15 AC3, s39, s40 AC7, s37 AC6, s20 AC5, s21 AC3, s46 AC2) | escalade de droit | à écrire |

### Canaux qui réutilisent la politique — un test d'adaptateur chacun, pas la matrice

| # | Règle (source) | Si elle casse | Couche | Niveau | Fichier de test | État |
|---|---|---|---|---|---|---|
| C01 | MCP : un résident ne voit jamais le privatif d'autrui (s50 AC3) — **exigé par le PRD** | agent lit un logement | outil MCP | I | `src/features/mcp/mcp-read-tools.test.ts` | à écrire |
| C02 | MCP : clé = droits de l'utilisateur, révocation, 2FA staff (s50 AC1, AC7, AC8) | clé passe-partout | MCP auth | I | `src/features/mcp/mcp-auth.test.ts` | à écrire |
| C03 | MCP : contenu utilisateur en champs de données, jamais dans la description d'outil (s50 AC6) | injection de prompt | outil MCP | A | `src/features/mcp/mcp-read-tools.test.ts` | à écrire |
| C04 | MCP : outils exclus (devis, fusion, HP) absents ; résident sans outils d'écriture ; écriture journalisée canal MCP (s51 AC2-4) | action sensible via agent | outil MCP | A | `src/features/mcp/mcp-write-tools.test.ts` | à écrire |
| C05 | Temps réel : abonnement refusé sur un incident invisible ; jamais de commentaire interne à un résident (s32 AC2, s33 AC3, s34 AC2) | fuite en push live | route temps réel | A | `src/app/api/realtime/…test.ts` | à écrire |
| C06 | Email/push/SMS : contenu filtré selon les droits du destinataire (s63 AC2, s28 AC3, s36 AC5, s55 AC5, s31 AC5) | fuite par notification | service notifications | S | `src/features/notifications/notification-content.test.ts` | à écrire |

### Règles métier

| # | Règle (source) | Si elle casse | Couche | Niveau | Fichier de test | État |
|---|---|---|---|---|---|---|
| R01 | Machine à états : transitions ouvertes exactement, les autres refusées ; chaque story ajoute ses lignes (s05 AC1, s16, s20 AC2, s22-24, s29, s37, s40) | statut incohérent | `incident-lifecycle.rules.ts` | U | `src/features/incidents/incident-lifecycle.rules.test.ts` | à écrire |
| R02 | Changement de statut : commentaire obligatoire, historique enregistré (ancien, nouveau, auteur, date) (s05 AC2, AC4) | frise vide / non traçable | service | S | `src/features/incidents/update-incident-status.service.test.ts` | à écrire |
| R03 | Inscription : code valide → résident rattaché ; lot de cet immeuble seulement ; code inconnu ou régénéré → aucun compte ; email déjà pris refusé (s01 AC1-4, s15 AC2) | comptes hors résidence | service | S | `src/features/residents/sign-up-resident.service.test.ts` | à écrire |
| R04 | Identifiants faux → message générique ; déconnexion invalide la session (s01 AC6-7) | énumération / session zombie | auth | I | `src/server/auth/session.test.ts` | à écrire |
| R05 | 2FA staff obligatoire, code faux/expiré refusé, résident sans 2FA, verrou 5 essais / 15 min (s07 AC1-5) | compte staff sans 2FA | auth | I | `src/server/auth/two-factor.test.ts` | à écrire |
| R06 | Jetons à usage unique et durée limitée : reset 30 min + sessions fermées + 2FA conservé ; lien magique 15 min + 2FA ; invitations expirées/utilisées (s64, s25 AC2-3-5, s08 AC3, s12 AC1, s15 AC1, s18 AC2) | prise de compte | auth | I | `src/server/auth/tokens.test.ts` | à écrire |
| R07 | Même message pour email inconnu (s64 AC2, s25 AC4) | énumération des comptes | auth | I | `src/server/auth/tokens.test.ts` | à écrire |
| R08 | Signalement : champs obligatoires, rien d'enregistré sinon ; statut « Signalé » (s02 AC1, AC4) | incidents incomplets | service | S | `src/features/incidents/create-incident.service.test.ts` | à écrire |
| R09 | Fichiers : image ≤ 10 Mo, 1 à 5 photos, PDF ≤ 10 Mo, type vérifié (s02 AC5, s26 AC1-2, s22 AC2) | stockage saturé / fichier piégé | `attachment.rules.ts` | U | `src/features/attachments/attachment.rules.test.ts` | à écrire |
| R10 | Aucune URL publique : lien signé, expiré refusé, clé modifiée refusée (s02 AC7) | fichier public | storage | U | `src/server/storage/signed-link.test.ts` | existe |
| R11 | Résidence ≥ 1 immeuble ; code d'adhésion unique ; lot rattaché non supprimable (s09 AC1, AC5, AC6) | orphelins | service | S | `src/features/residences/residence.service.test.ts` | à écrire |
| R12 | API Adresse : trouvée → enregistrée avec position ; introuvable ou panne → rien d'enregistré (s09 AC2-3) | adresse non validée en base | service + faux client | S | `src/features/residences/residence.service.test.ts` | à écrire |
| R13 | Import CSV atomique, lignes en erreur listées, doublons signalés, `;` et encodage Excel (s10) | import partiel | service | S | `src/features/residences/import-units.service.test.ts` | à écrire |
| R14 | Partie commune avec incidents : pas de suppression ni de changement de rattachement ; désactivée → plus proposée (s11 AC3-4) | **visibilité des incidents existants change** | service | S | `src/features/residences/common-area.service.test.ts` | à écrire |
| R15 | Dernier gestionnaire d'une résidence / dernier admin : retrait et suppression refusés (s12 AC3, s65 AC4) | résidence orpheline | service | S | `src/features/managers/portfolio.service.test.ts` | à écrire |
| R16 | Journal d'audit : rôle, 2FA reset, devis, conseil, support, écritures MCP (s12 AC5, s07 AC7, s23 AC5, s39 AC5, s46 AC5, s51 AC3) — chaque action dans le test de son service | contrainte PRD non tenue | services | S | dans le test de chaque service | à écrire |
| R17 | SIRET : format vérifié, facultatif pour un bénévole (s08 AC5-6) | — | `agency.rules.ts` | U | `src/features/agencies/agency.rules.test.ts` | à écrire |
| R18 | Seuil ≥ 0 numérique (s13 AC2) | — | input schema | U | `src/features/residences/residence.input.test.ts` | à écrire |
| R19 | Qualification : catégorie + priorité + nature obligatoires ; requalification sans changer de statut (s16 AC1-3) | tri/échéances faux | service | S | `src/features/incidents/qualify-incident.service.test.ts` | à écrire |
| R20 | File : tri priorité décroissante puis ancienneté ; filtres combinés (s17 AC1, AC4) | urgences noyées | repository | I | `src/features/incidents/incidents.repository.test.ts` | à écrire |
| R21 | Artisans proposés : actifs, métier ↔ catégorie, zone ; désactivé ou autre cabinet refusé (s19 AC1, AC5) | mauvais prestataire | service | S | `src/features/contractors/assign-contractor.service.test.ts` | à écrire |
| R22 | Refus de mission : motif obligatoire, retour « Qualifié » ; relance 48 h une seule fois (`now` injecté) (s20 AC2-4) | relances en boucle | service + job | S | `src/features/contractors/mission.service.test.ts` | à écrire |
| R23 | Devis : seulement après acceptation ; TTC ≥ HT ≥ 0 (s22 AC1, AC3) | montants absurdes | `quote.rules.ts` | U | `src/features/quotes/quote.rules.test.ts` | à écrire |
| R24 | Devis au-dessus du seuil signalé ; refus → « Assigné », nouveau dépôt possible (s23 AC2-3) | — | service | S | `src/features/quotes/review-quote.service.test.ts` | à écrire |
| R25 | Avis du conseil : 1 avis par membre, délai 5 j, majorité favorable/défavorable/égalité, mention « sans majorité » ; sans conseil → validation directe (s40 AC1-6) | devis validé contre le conseil | `quote-opinion.rules.ts` | U | `src/features/quotes/quote-opinion.rules.test.ts` | à écrire |
| R26 | Rapport d'intervention : ≥ 1 photo « après » (s24 AC2) | — | service | S | `src/features/incidents/intervention-report.service.test.ts` | à écrire |
| R27 | « Moi aussi » abonne sans créer d'incident (s27 AC3-4) | doublons | service | S | `src/features/incidents/follow-incident.service.test.ts` | à écrire |
| R28 | Fusion : même PC, jamais privatif, source « Signalé », refus forgé ; abonnés + pièces + auteur rattachés (s29 AC1-2, AC4) | fusion qui ouvre une visibilité | service | S | `src/features/incidents/merge-incidents.service.test.ts` | à écrire |
| R29 | Astreinte ∈ gestionnaires de la résidence ; téléphone valide (s30 AC2-3, s55 AC1) | SMS à un tiers | service + rules | S | `src/features/residences/on-call.service.test.ts` | à écrire |
| R30 | Urgence : job SMS envoyé dans la transaction, réessai puis journal, jamais bloquant (s31 AC2, AC4) | signalement perdu | service + job | S | `src/features/incidents/emergency.service.test.ts` | à écrire |
| R31 | Notifications : bons destinataires (auteur, désigné, abonnés, gestionnaire au refus), pas l'auteur de l'action, envoi asynchrone non bloquant (s63 AC1, AC3-4, s28 AC1-2, AC4, s55 AC3-4, AC6) | spam / statut bloqué | service | S | `src/features/notifications/notify-status-change.service.test.ts` | à écrire |
| R32 | Préférences : email actif par défaut, SMS inactif par défaut, désactivé → rien envoyé (s35, s41 AC5, s55 AC2) | RGPD / spam | `preferences.rules.ts` | U | `src/features/notifications/preferences.rules.test.ts` | à écrire |
| R33 | Push : appareil invalide supprimé, envoi aux autres poursuivi (s36 AC4) | envoi interrompu | service + faux FCM | S | `src/features/notifications/push.service.test.ts` | à écrire |
| R34 | Confirmation / clôture auto 7 j / réouverture ≤ 15 j, jamais après HP, retour Assigné ou Qualifié (s37 AC1-5) | incident clos à tort | `incident-lifecycle.rules.ts` + job | U | `src/features/incidents/resolution.rules.test.ts` | à écrire |
| R35 | Échéances 24 h / 72 h / 15 j ; relance quotidienne : seulement dépassements, exclut clos/fusionné/HP, aucun email si vide (s41 AC1-4) | relances fausses | rules + job | U | `src/features/incidents/target-delay.rules.test.ts` | à écrire |
| R36 | Créneau : fin > début, pas dans le passé ; `.ics` valide (s42 AC4-5) | — | rules | U | `src/features/incidents/intervention-slot.rules.test.ts` | à écrire |
| R37 | Exports AG : CSV et PDF = exactement l'ensemble filtré (s43 AC2-3) | historique faux en AG | repository | I | `src/features/history/history.repository.test.ts` | à écrire |
| R38 | Artisan multi-cabinet : un seul compte rattaché ; désactivation locale ; reprise des existants (s44 AC1, AC5-6, s59 AC4) | perte de missions | repository | I | `src/features/contractors/contractors.repository.test.ts` | à écrire |
| R39 | Note : seulement après « Travaux faits », 1 à 5 (s45 AC1) | — | service | S | `src/features/contractors/rate-contractor.service.test.ts` | à écrire |
| R40 | Purge RGPD : fichiers supprimés du stockage + métadonnées, textes effacés, liens auteur/abonnés retirés, champs d'historique gardés, jamais un incident non clos (`now` injecté) (s47 AC2-5) | RGPD non tenu / historique perdu | repository | I | `src/features/retention/retention.repository.test.ts` | à écrire |
| R41 | Effacement résident : connexion impossible, données effacées, privatifs supprimés, PC anonymisées, liens retirés (s48 AC2-6, s55 AC7) | RGPD | service | S | `src/features/accounts/erase-resident.service.test.ts` | à écrire |
| R42 | Effacement staff/artisan : documents gardés anonymisés, refus si mission ouverte, multi-cabinet (s65 AC2-3, AC5-6) | perte de devis | service | S | `src/features/accounts/erase-staff.service.test.ts` | à écrire |
| R43 | Tableau de bord : valeurs = jeu de référence connu (s49 AC3) | pilotage faux | repository | I | `src/features/dashboard/dashboard.repository.test.ts` | à écrire |
| R44 | Suggestion : mots-clés → catégorie, aucune correspondance → rien, hors liste ignorée (s52 AC1, AC3-4) | — | rules | U | `src/features/suggestions/keyword-suggestion.rules.test.ts` | à écrire |
| R45 | LLM : timeout 5 s, panne ou réponse invalide → repli mots-clés, jamais bloquant ; urgence suggérée hors liste ignorée (s62 AC2-4, s60 AC4) | signalement bloqué | intégration + faux client | S | `src/features/suggestions/llm-suggestion.service.test.ts` | à écrire |
| R46 | Photo envoyée au modèle sans URL publique (s53 AC3) | photo de logement exposée | intégration | A | `src/features/suggestions/llm-suggestion.service.test.ts` | à écrire |
| R47 | Secret du tick des jobs (ADR 017) | jobs déclenchables par tous | route | U | `src/server/jobs/tick.test.ts` | existe |

### E2E — au plus un par story, effet vu de l'extérieur

Couche : application déployée localement (build de production) · Niveau : E2E, 1 scénario.

| # | Scénario | Story | Si elle casse | Fichier de test | État |
|---|---|---|---|---|---|
| E01 | Résident signale avec photo → accusé de réception → l'incident dans « Mes incidents » | s02 | la boucle de signalement est rompue | `e2e/s02-report-incident.spec.ts` | à écrire |
| E02 | Gestionnaire passe « Qualifié » → le résident voit le nouveau statut et la frise au rechargement (boucle Marie/Paul/gestionnaire du PRD) | s05 | la boucle centrale du PRD est rompue | `e2e/s05-update-incident-status.spec.ts` | à écrire |
| E03 | Statut changé → page résident ouverte mise à jour en < 3 s sans rechargement (critère mesurable du PRD, seul niveau qui le voit) | s32 | critère temps réel du PRD non tenu | `e2e/s32-realtime-incident-status.spec.ts` | à écrire |
| E04 | Page / manifeste PWA | fondation | application ou PWA non servie | `e2e/smoke.spec.ts` | existe |

Aucun E2E pour les autres stories : leurs règles vivent plus bas.

## Ce qu'on ne teste pas, et pourquoi

La doctrine exige un test par AC : chaque ligne ci-dessous devient, dans le plan de la story, un AC vérifié par contrôle visuel ou test humain, accepté par la revue.

| Règle | Raison |
|---|---|
| Ordre d'affichage simple (s02 AC6, s04 AC1 ordre, s06 AC3) | Risque faible, visible au contrôle visuel ; le tri métier (R20) est, lui, testé |
| Affichages de champs (s05 AC5 frise, s16 AC5, s42 AC2, s54 AC1-3, s44/s59 regroupement, s49 AC2 date du calcul) | Rendu d'écran → contrôle visuel ; s54 est un masquage, la visibilité ne change pas (couverte par P01-P04) |
| Redirection d'un incident fusionné (s29 AC5) | La cible repasse par la politique d'accès (P*) ; la redirection seule est de la présentation |
| Hachage du mot de passe (s01 AC5) | Fourni par Better Auth (ADR 003) ; un test resterait vert si notre code disparaissait |
| Envoi SMS en < 30 s (s31 AC2) | En démo, les jobs tournent au tick, sans worker permanent (ADR 017) : le délai réel dépend de l'hébergement. R30 vérifie l'envoi transactionnel ; le délai se mesure en test humain sur l'URL déployée |
| Autorisation push dans la PWA (s36 AC1) | Permission navigateur / limite iOS : non automatisable de façon fiable → test humain sur appareil |
| Qualité de la suggestion LLM (s62 AC1, s53 AC1) | Non déterministe ; seul le repli (R45) est testé |
| Rendu du PDF d'export (s43 AC3, mise en page) | Le contenu est testé par R37 sur les données ; la mise en page au contrôle visuel |
| « Peut modifier la suggestion » (s52 AC2, s60 AC2) | Champ de formulaire éditable → contrôle visuel |
| Reconnexion après coupure réseau (s32 AC3) | Coûteux et instable en E2E ; test humain |
| Temps réel de la file et des commentaires (s33 AC1-2, s34 AC1) | Même mécanisme qu'E03 ; un E2E de plus par story dépasserait le budget pour rien |

## Données de test

- Base de test : `coprosignal_test`, sur le PostgreSQL 17 local (`postgres:17-alpine` via `compose.yaml`), décrite par `.env.test` (versionné, valeurs locales fictives), jamais une base distante.
- Niveaux : `pnpm test:unit` (projet Vitest `unit`, sans base ni réseau) · `pnpm test:integration` (projet `integration` : `*.repository.test.ts`, `src/server/db/**`, `src/server/auth/**`, rôle `coprosignal_app`, refuse toute base non locale ou sans suffixe `_test`). `pnpm test` lance les deux. Exemple d'intégration : `src/server/db/tenant.repository.test.ts`.
- Réinitialisation de la base de test : `pnpm test:db:reset` (recrée `coprosignal_test`, migrations, puis seed ; refuse un hôte non local ou un nom sans `_test`). `pnpm db:reset` reste celle de la base de développement.
- Comptes de test : fictifs, créés par le seed (`src/server/db/seed.ts`, vide à la fondation ; chaque story y ajoute sa part) :
  - s01 : un cabinet, la résidence « Les Jardins du Parc » avec les bâtiments A et B, leurs lots et parties communes, un gestionnaire rattaché, Marie (résidente en B) et Paul (résident en A) ;
  - s03 / s04 : un second cabinet, un second gestionnaire et une seconde résidence, un admin du cabinet ;
  - s07 : un super-admin.

## Test humain

- Signalement d'un incident sur mobile (s02), avant chaque livraison à partir de celle de s02.
  - **Écran** : le formulaire de signalement, puis « Mes incidents », sur mon téléphone, connecté en Marie (compte du seed).
  - **Ce que je fais** : je signale une fuite dans une partie commune, avec une photo prise sur le moment, puis je recharge « Mes incidents ».
  - **Ce que je regarde** : l'appareil photo s'ouvre et la photo est la bonne, dans le bon sens ; le clavier ne cache ni le champ en cours ni le bouton d'envoi ; je comprends tout de suite que le signalement est parti ; l'incident est toujours dans la liste après rechargement.
  - **Échec** : un seul de ces points manque → je ne livre pas, j'ouvre un ticket.
- Envoi du SMS d'urgence en moins de 30 s (s31 AC2), sur l'URL déployée, à la livraison de s31.
- Notification push reçue sur un appareil réel, après autorisation dans la PWA (s36), à la livraison de s36.
- Reconnexion du temps réel après une coupure réseau (s32 AC3), à la livraison de s32.
