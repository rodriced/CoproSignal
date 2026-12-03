# Stories Review: CoproSignal

> Fresh-context review of `docs/stories.md` against `docs/prd.md`. No intents are linked. Each issue is classified as critical, major or minor.

**Sources reviewed:** `docs/prd.md` and `docs/stories.md` at git commit 2c36304 on branch `dev`. The PRD names `docs/brief.md` as the living reference, so parts of it were checked at the same commit: the "Qui le voit" table, the roles × permissions matrix and the lot table. The previous review of this file, done at commit 15d6509, was read to see what has been fixed since. There are no linked intents, and every story says `Source: docs/prd.md`. Nothing was inaccessible.

## Perimeter coverage
| PRD feature | Covered by | OK? |
|---|---|---|
| L1 Sign-up with the building code and choice of unit; log in, log out | s01 | ✅ |
| L1 Report with one photo, in your own unit or any common area, never another resident's unit | s02 | ✅ |
| L1 Visibility by location ("Qui le voit") and isolation between agencies | s03, s04 (later rows: s19, s27, s39, s46) | ✅ |
| L1 Tracking: "Mes incidents", "Incidents de ma résidence", detail page with status timeline | s02 AC6, s03 AC9, s05 AC5 | ✅ |
| L1 Manager queue filtered by residence and status | s04 | ✅ |
| L1 Simple statuses with a mandatory comment | s05 (category and priority qualification comes in s16) | ✅ |
| L1→2 Public comments, then internal comments | s06, s21 | ✅ |
| L2 Administration, CSV import, API Adresse | s09, s10, s11, s54 | ✅ |
| L2 Invited managers, portfolio, validation of the resident's unit | s12, s14 | ✅ |
| L2 Resident invitation, regenerable building code | s15 | ✅ |
| L2 Agency settings and quote threshold | s13 | ✅ |
| L2 Full manager queue | s16, s17 | ✅ |
| L2 Mandatory 2FA for managers and admins | s07 (enrolment at invitation in s08 and s12) | ✅ |
| L2 Agency creation by the super-admin | s08 | ✅ |
| L2 Contractor listing | s18 | ✅ |
| L2 Full lifecycle (11 statuses), assignment, accept or refuse, 48 h reminder, 30-day access expiry | s56, s19, s20, s38 (s38 placed in L3, which the header declares) | ✅ |
| L2 Quote PDF, validation, threshold | s22, s23, s13 (+ s40) | ✅ |
| L2 Intervention closure: photos and report | s24 | ✅ |
| L3 Magic link | s25 | ✅ |
| L3 Multiple photos, duplicates, "Moi aussi", merge | s26, s27, s29 | ✅ |
| L3 Emergency: on-call manager, SMS, emergency number | s30, s31 | ✅ |
| L3 Real time: queue, status, comments | s32, s33, s34 | ✅ |
| L3 Email, push and SMS notifications, preferences by channel and event | s28, s35, s36, s55 | ✅ |
| L3 Resident confirmation or reopening, auto-confirmation at 7 days | s37 | ✅ |
| L4 Council: members, quote access, opinion above the threshold | s39, s40 | ✅ |
| L4 Reminders on target delays | s41 | ✅ |
| L4 Intervention slot, notification, .ics file | s42 | ✅ |
| L4 History for the general assembly, PDF and CSV export | s43 | ✅ |
| L4 One contractor account for several agencies | s44, s59 | ✅ |
| L4 Contractor rating | s45 | ✅ |
| L4 Temporary support access, logged | s46 | ✅ |
| L4 GDPR: retention and erasure | s47, s48 | ✅ |
| L5 Agency dashboard | s49 | ✅ |
| L5 MCP: read tools, then manager write tools | s50, s51 | ✅ |
| L5 AI suggestion of category and urgency, from description and photo | s52, s60, s53 | ✅ |
| Brief deviations of 2026-12-03 (Qualifié→Résolu, refused quote → Assigné, duplicate preview, subscriber visibility) | s56 AC4, s23 AC2, s27 AC1/AC6 | ✅ |
| Logging of sensitive actions (quote validation, support access, role change) | s23 AC5, s46 AC5, s12 AC5, s39 AC5 | ✅ |

- [x] Every feature of the PRD "In scope (core loop)" table is delivered by at least one story.
- [x] Every linked intent is accepted and its outcome covered. Not applicable: there are no linked intents.

Findings from the previous review that are now fixed:
- the s37 contradiction is resolved (reopening is allowed up to day 15, including from "Clôturé");
- the gap where staff could not report an incident is closed by s61;
- the admin can now merge (s29) and confirm or reopen (s37);
- s35 is limited to email;
- s58 is removed and the missing s57 is explained;
- the missing dependencies of s27, s28 and s39 are now declared.

## Scope
- [x] No change to a PRD exclusion. There is no native app, no secondary syndicates and no offline mode (s32 AC3 only resyncs after a network cut). There is no REST API or webhooks, no cross-agency statistics, and duplicates are found by location only (s27).
- [ ] No story goes beyond the perimeter. s61 adds a visibility rule that the PRD does not record (see finding 1).

## Story quality
- [x] Each story is an end-to-end shippable slice. No technical layer.
- [ ] Every acceptance criterion can become a test. s18 AC3 cannot be tested at its place in the order (finding 2), and s40 AC3 is underspecified (finding 6).
- [x] Agentic notes are present and useful in all 59 stories.
- [x] Complexity is scored and all fifteen stories scored 4 state their risk. s56 and s52 remain 5s, kept as an exception the human documented (finding 3).

## The list as a whole
- [x] Dependency order is executable: there is no cycle. One acceptance criterion refers forward (s18 AC3, finding 2).
- [x] Ids are well-formed and unique: s01–s56, s59, s60, s61 (59 stories). The header explains the gaps at s57 and s58.
- [ ] No overlap: s18 AC3 duplicates s19 AC5 (finding 2).

## Findings
1. **major — s61:** AC3 and AC4 create a new visibility rule: the resident a manager designates gets the same rights as the author, including on a private-unit incident.
   - The brief's matrix does give staff the right to report ("Signaler…": Portefeuille / Oui), but nothing in it covers reporting on behalf of a resident.
   - The PRD lists its deviations from the "Qui le voit" table in its "Écarts au brief" (deviations from the brief) section ("le tableau gagne ces deux lignes", the table gains these two rows) and stops there.
   - The human decision is recorded only in stories.md (the note dated 2026-12-03). That means the approved scope, and the PRD's "un test par ligne du tableau « Qui le voit »" (one test per row) success criterion, do not include this third row.
   - Fix: record it in the PRD's "Écarts au brief" section, the same way the other two were recorded.
2. **major — s18 AC3:** "ne peut alors plus recevoir de mission" (can then no longer receive a mission) depends on assignment, which only arrives in s19. At s18, that clause cannot be written as a test that fails red. It also duplicates s19 AC5 ("Assigner un artisan désactivé … est refusé", assigning a deactivated contractor is refused).
   - Fix: limit AC3 to what s18 can observe, for example the contractor shows as deactivated or can no longer log in, and leave the refusal to s19 AC5.
3. **minor — s56, s52:** both are still scored 5 and left as one story. The skill rule is that a 5 is always split. Both now carry a written justification, "maintenue par décision humaine du 2026-12-03" (kept by human decision), which is the path the previous review offered. This is recorded as a documented exception, not a blocker. s56 should go through the `full` track, with the migration in its own commit, as its note says.
4. **minor — s44 (and s14):** the complexity scale is applied unevenly.
   - s44 includes a data migration (AC6: the contractor → agency link becomes one-to-many) and is scored 4. s56 is scored 5 precisely because of its migration.
   - s14 also backfills existing data ("les résidents déjà inscrits au lot 1 doivent être considérés comme validés", lot-1 residents count as validated) and is scored 3.
   - The risk is stated in both, so this is about consistency, not a missing note.
5. **minor — s61:** it is unclear which author rights the designated resident gets. AC4 grants visibility only. It does not say whether this resident:
   - receives the status emails (s28 AC1 names "l'auteur et les abonnés", the author and the subscribers);
   - can confirm or reopen (s37 AC1/AC3 say "l'auteur").

   It is also unclear whether designation is mandatory for a private-unit incident. If it is not, nobody in that unit sees the incident.
6. **minor — s40 AC3:** this was flagged before and is still open. A tie, no opinion at all within 5 days, and the start of the 5-day window are all left to research. The test cannot be written deterministically until those are decided.
7. **minor — s51 AC4:** this was flagged before and is still marked "à confirmer en research" (to be confirmed in research). Removing quote validation, merge and out-of-scope closure from MCP narrows the PRD feature. It needs explicit human confirmation.
8. **minor — s31:** this was flagged before. What happens when no on-call manager is designated is still left to research, and s30 does not require one.
9. **minor — s15:** the notes require an unused invitation to expire, but no acceptance criterion says so (s08 AC3 does it for admin invitations). The rule will not be tested.
10. **minor — undeclared prerequisites:** the order still works top to bottom, but these are not in the dependency lists:
    - s34 AC2 needs s21;
    - s47 AC3 ("consultable dans l'historique", still viewable in the history) probably needs s43;
    - s27 AC5 lists "fusionné" before s29 makes that status reachable, so its test has to seed the status directly.
11. **minor — s48 AC2:** it erases a "nom" (name), but no story collects a name (s01 only takes an email and a password). Either name where the name is collected, or drop it from the AC.

## Verdict
There is no critical finding. The whole PRD perimeter is covered, no exclusion is reopened, and the order can be executed. The two majors are small markdown edits:
- record the s61 visibility rule in the PRD;
- narrow s18 AC3.

Neither blocks `/ztp-architect`. Both should be fixed before s18 and s61 start their cycle.

Max severity: major
Stories ready: yes
