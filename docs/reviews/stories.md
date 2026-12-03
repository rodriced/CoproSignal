# Stories Review: CoproSignal

> A fresh-context review of `docs/stories.md` against `docs/prd.md`. No intents are linked. Each issue is classified as critical, major or minor.

**Sources reviewed:** `docs/prd.md` and `docs/stories.md` at git commit 15d6509 on branch `dev`. I also read `docs/brief.md` at the same commit, because the PRD names it as the living reference and its acceptance criteria apply. There are no linked intents: `docs/intents/` does not exist, and all 59 stories give `Source: docs/prd.md`. Nothing was inaccessible.

## Perimeter coverage
| PRD feature | Covered by | OK? |
|---|---|---|
| L1 Sign-up with building code, choice of unit; log in / log out | s01 | ✅ |
| L1 Report with one photo, own unit or any common area, never another resident's unit | s02 | ✅ |
| L1 Visibility by location ("Qui le voit" table) and isolation between agencies | s03, s04 (plus later rows: s19, s27, s39, s46) | ✅ |
| L1 Tracking: "Mes incidents", "Incidents de ma résidence", detail page, status timeline | s02 AC6, s03 AC9, s05 AC5 | ✅ |
| L1 Manager queue filtered by residence and status | s04 | ✅ |
| L1 Simple qualification and statuses, mandatory comment | s05 (matches the brief's simplified US-13) | ✅ |
| L1→2 Public comments, then internal comments | s06, s21 | ✅ |
| L2 Administration: residences, buildings, units, common areas, CSV import, API Adresse | s09, s10, s11, s54 | ✅ |
| L2 Invited managers, portfolio, validation of the resident's unit | s12, s14 | ✅ |
| L2 Resident invitation; regenerable building code | s15 | ✅ |
| L2 Agency settings, including the quote threshold | s13 | ✅ |
| L2 Full manager queue: sort and filters | s16 (priority), s17 | ✅ |
| L2 Mandatory 2FA for managers and admins | s07 (s08, s12 at invitation) | ✅ |
| L2 Agency creation by the super-admin | s08 | ✅ |
| L2 Contractor listing | s18 | ✅ |
| L2 Full lifecycle (11 statuses), assignment, accept/refuse, 48 h reminder, contractor access ends at 30 days | s56, s19, s20, s38 (moved to L3, declared) | ✅ |
| L2 Quote PDF, validation, threshold | s22, s23 (+ s40) | ✅ |
| L2 Intervention closure: before/after photos, report | s24 | ✅ |
| L3 Magic link | s25 | ✅ |
| L3 Multiple photos, duplicates by location, "Moi aussi", merge | s26, s27, s29 | ✅ |
| L3 Emergency: on-call manager, SMS, emergency number | s30, s31 | ✅ |
| L3 Real time: queue, status, comments | s32, s33, s34 (s58 conditional) | ✅ |
| L3 Email / push / SMS notifications and preferences | s28, s35, s36, s55 | ✅ |
| L3 Resident confirmation or reopening, auto-confirm at 7 days | s37 | ✅ |
| L4 Council members, access to quotes, opinion above threshold | s39, s40 | ✅ |
| L4 Reminders on target delays | s41 | ✅ |
| L4 Intervention slot, notification, .ics | s42 | ✅ |
| L4 History for the general assembly (AG), PDF/CSV export | s43 | ✅ |
| L4 One contractor account for several agencies | s44, s59 | ✅ |
| L4 Internal contractor rating | s45 | ✅ |
| L4 Temporary, logged, read-only support access | s46 | ✅ |
| L4 GDPR retention, erasure on request | s47, s48 | ✅ |
| L5 Agency dashboard | s49 | ✅ |
| L5 MCP: read tools, then manager write tools | s50, s51 | ✅ |
| L5 AI suggestion of category and urgency, from text and photo | s52, s60, s53 | ✅ |
| Brief deviations of 2026-12-03 (Qualifié→Résolu, refused quote → Assigné, duplicate preview and subscriber visibility) | s56 AC4, s23 AC2, s27 AC1/AC6 | ✅ |
| Security success criteria (one test per row, agency isolation, same rules through MCP) | s03, s04, s19, s27, s39, s50 | ✅ |

- [x] Every feature of the PRD "In scope (core loop)" table is delivered by at least one story. One gap at the permission level is noted below (major).
- [x] Every linked intent is accepted and its outcome covered. Not applicable: there are no linked intents.

## Scope
- [x] Any change to a PRD exclusion has an explicit approved intent decision. No exclusion is reopened: there is no native app, no secondary syndicates, no offline mode (s32 AC3 only resyncs after a network cut), no REST API or webhooks, no cross-agency statistics, and no AI-based duplicate detection.
- [x] No story goes beyond the perimeter. s54 comes from the brief, s59 from brief US-07 ("centraliser mes missions"), and s07 AC5 (lockout) is security hardening.

## Story quality
- [ ] Each story is an end-to-end shippable slice, not a technical layer. s58 is not (see findings).
- [ ] Every acceptance criterion can become a test. s37 is contradictory, s40 is underspecified.
- [x] Agentic notes are present and useful in all 59 stories.
- [ ] Complexity scored; no unsplit 5; every 4 states its risk. All 14 stories scored 4 state their risk, but three 5s are kept unsplit.

## The list as a whole
- [x] Dependency order executable: no cycle, no forward reference that makes the order impossible. Some prerequisites are implied but not declared (minor).
- [x] Ids well-formed and unique: 59 stories, s01 to s60, with s57 absent.
- [ ] No overlap or duplication between stories. s58 overlaps s32, s33 and s34.

## Findings
1. **major (s56, s52, s58):** three stories are still scored 5 and marked "Complexité 5, gardée" (kept). The rule is that a 5 is never left as one story. The header says the 2026-12-03 recalibration split the 5s, but these three were kept anyway. s56 combines the lifecycle switch with the lot 1 data migration. s52 combines connecting to the LLM with the first suggestion. s58 is the push channel. Each needs to be split further, or re-scored with a written justification that the human accepts.
2. **major (s58):** this is a technical replacement, not user value. Its own note says "Elle n'ajoute aucune fonction visible : c'est la même valeur, servie autrement" (it adds no visible feature; same value, served differently). It is also conditional on a future measurement. It re-claims the same slice as s32, s33 and s34 (overlap), and it inflates the perimeter that `/ztp-status` counts. It fits better as a measured follow-up (intent or chore) than as a perimeter story.
3. **major (s37):** AC2 and AC3/AC4 contradict each other as written. Auto-close at day 7 moves the incident to "Clôturé", so reopening "within 15 days after Résolu" can never happen from "Résolu" between day 7 and day 15. The story's own note admits this, and s38 depends on how it is decided. The acceptance tests cannot be frozen until this is settled. It is a product decision and belongs in the story, not left to research.
4. **major (coverage, brief matrix):** the brief's permission matrix, which the PRD names as the spec, lets the gestionnaire (within their portfolio) and the agency admin report an incident, in common areas and private units ("Signaler…": Portefeuille / Oui). s02 only covers the resident, and no story gives staff a way to report. This matters for the hypothesis, where the manager logs reports that arrive by phone or email. Either add a story, or record in the PRD that this is excluded.
5. **minor (coverage, brief matrix):** smaller gaps between the matrix and the stories:
   - The super-admin may "Gérer résidences, immeubles, lots, gestionnaires", but s09 and s12 cover the admin only.
   - The admin may merge (s29 AC1 names only the gestionnaire) and confirm or reopen (s37 AC5).
   - Each should be confirmed or explicitly excluded.
6. **minor (s35):** AC1 to AC3 offer channel × event preferences for push and SMS before those channels exist: push arrives in s36, resident SMS in s55. At s35, AC2 can only be tested on email. The criteria should be limited to channels that exist, or the story should state that s36 and s55 enable those toggles.
7. **minor (s40):** AC3 ("majority of opinions given within 5 days") does not define a tie, the no-opinion case, or when the 5 days start. The behaviour cannot be tested deterministically until research settles it.
8. **minor (s51):** AC4 removes quote validation, merge and out-of-scope closure from the MCP tools. The PRD only says sensitive actions must stay "explicites et tracées" (explicit and logged). This narrows a PRD feature and is flagged for research. It needs explicit human confirmation.
9. **minor (s27, s28, s39):** prerequisites are implied but not declared. s27 AC5 needs s56's statuses, s28 AC2 needs s20's refusal, and s39 AC3 needs s22's quotes. The order still works top to bottom, but the dependency lists are incomplete.
10. **minor (s31):** the behaviour when no on-call manager is designated is undefined (it is left to research), and s30 does not require one.
11. **minor (ids):** the header explains s54 to s56 and s58 to s60, but not why s57 is missing. One line would stop a later reader from looking for a lost story.

## Verdict
There is no critical finding. The breakdown covers the whole PRD perimeter, reopens no exclusion, and can be executed in order. It is still marked not ready, which is a judgement call: the only fixed rule is that a critical means no. The reasons are the three unsplit 5s, which break the rule that a 5 is always split, the AC contradiction in s37, and the uncovered staff-reporting permission. These are markdown edits for the human to make before `/ztp-architect`.

Max severity: major
Stories ready: no
