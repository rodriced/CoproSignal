# Stories Review: CoproSignal

> Fresh-context review of `docs/stories.md` against `docs/prd.md`. Every issue is classified critical, major or minor.

**Sources reviewed:** `docs/prd.md` and `docs/stories.md` at commit a9a3437 on branch `dev`. No intents are linked, and every story gives `docs/prd.md` as its Source. The PRD makes `docs/brief.md` a living reference, so parts of it were checked: the "Qui le voit" table (l.51-57) and the lot 1 user stories (US-13 = changing the status, l.281). The rest of the brief was not re-read.

## Perimeter coverage
| PRD feature | Covered by | OK? |
|---|---|---|
| L1 Signup with building code, unit choice, login, logout | s01 | ✅ |
| L1 Report with one photo, in own unit or a common area | s02 | ✅ |
| L1 Visibility by location + isolation between agencies | s03, s04 (+ s19, s27, s39, s61 for the later rows) | ✅ |
| L1 "Mes incidents", "Incidents de ma résidence", status timeline | s02 AC6, s03 AC9, s05 AC5 | ✅ |
| L1 Manager queue, residence and status filters | s04 | ✅ |
| L1 Qualification and simple statuses (US-13), mandatory comment | s05 | ✅ |
| L1→2 Public comments, then internal comments | s06, s21 | ✅ |
| L2 Residences, buildings, units, common areas, CSV import, API Adresse | s09, s10, s11, s54 | ✅ |
| L2 Invited managers, portfolio, unit validation | s12, s14 | ✅ |
| L2 Resident invitation, regenerable building code | s15 | ✅ |
| L2 Agency settings, quote threshold | s13 | ✅ |
| L2 Full manager queue | s16, s17 | ✅ |
| L2 Mandatory 2FA for staff | s07 (+ enrolment in s08 AC2, s12 AC1) | ✅ |
| L2 Super-admin creates an agency | s08 | ✅ |
| L2 Contractor referencing | s18 | ✅ |
| L2 Full lifecycle, accept/refuse, 48 h reminder, access ends 30 days after closure | s56, s19, s20, s38 (placement documented) | ✅ |
| L2 PDF quote, validation, threshold | s22, s23 | ✅ |
| L2 Intervention closure with before/after photos and report | s24 | ✅ |
| L3 Magic link | s25 | ✅ |
| L3 Multiple photos, duplicates by location, "Moi aussi", merge | s26, s27, s29 | ✅ |
| L3 Emergency: on-call manager, SMS, emergency number | s30, s31 | ✅ |
| L3 Real time: queue, status, comments | s32, s33, s34 | ✅ |
| L3 Email, push and SMS notifications, preferences | s28, s35, s36, s55 | ✅ |
| L3 Confirmation or reopening, auto-confirmation at 7 days | s37 | ✅ |
| L4 Council: members, quotes, opinion above threshold | s39, s40 | ✅ |
| L4 Reminders on target delays | s41 | ✅ |
| L4 Intervention slot, notification, .ics | s42 | ✅ |
| L4 History for the AG, PDF/CSV exports | s43 | ✅ |
| L4 One contractor account across agencies | s44, s59 | ✅ |
| L4 Contractor rating | s45 | ✅ |
| L4 Temporary support access, logged | s46 | ✅ |
| L4 GDPR: retention of photos **and data**, deletion on request | s47 (files only), s48 | ⚠️ partial: see major finding 4 |
| L5 Agency dashboard | s49 | ✅ |
| L5 MCP server: read tools, then manager write tools | s50, s51 | ✅ (s51 narrows it: see minor finding 8) |
| L5 AI suggestion of category and urgency (description + photo) | s52, s60, s53 | ✅ |
| PRD deviation: Qualifié → Résolu with no contractor | s56 AC4 | ✅ |
| PRD deviation: rejected quote → Assigné | s23 AC2 | ✅ |
| PRD deviation: duplicate preview + subscriber gets the author's visibility | s27 AC1, AC6 | ✅ |
| PRD deviation: staff report on behalf of a resident | s61 | ✅ |
| PRD deviation: reopening up to D+15, including after Clôturé | s37 AC3 | ✅ |
| Security: one test per "Qui le voit" row, isolation test, same rules over MCP | s03 (notes + AC7), s50 AC3/AC4 | ✅ |
| Logging: quote validation, support access, role change | s23 AC5, s46 AC5, s12 AC5, s39 AC5 | ✅ |

- [~] Every feature of the PRD "In scope (core loop)" table is delivered by at least one story. Yes, except that data retention for non-file data is only partly covered (s47).
- [x] Every linked intent is accepted and its outcome covered. Not applicable: no linked intent.

## Scope
- [x] Any change to a PRD exclusion has an explicit approved intent decision. No exclusion is reintroduced: no native app, no offline mode, no REST/webhooks, no cross-agency stats, no AI duplicate detection, no secondary unions.
- [x] No story goes beyond the perimeter. s54, s59 and the s07 AC5 lockout trace back to the brief or come from splits, and are flagged for confirmation.

## Story quality
- [x] Each story is an end-to-end shippable slice, not a technical layer. The seed is a task inside s01, which is correct.
- [~] Every acceptance criterion can become a test. Exception: s61 AC4 can only be tested once s28/s37 exist (see major finding 1).
- [x] Agentic notes are present and useful in every story.
- [ ] Complexity scored; no unsplit 5; every 4 states its risk. s56 and s52 stay at 5. Every 4 states its risk.

## The list as a whole
- [~] Dependency order is executable and has no cycle. There is one forward reference in an acceptance criterion (s61) and some undeclared implicit dependencies (minor).
- [x] Ids are well formed, unique and stable. The gaps s57/s58 and the late ids s54/s55/s56/s59/s60/s61 are documented in the header.
- [x] No real overlap. The splits s52/s60/s53, s44/s59 and s16/s56 are clean.

## Findings
1. **major, s61-staff-report-incident:** AC4 references later stories. It requires the designated resident to receive the author's notifications (s28) and to be able to confirm or reopen (s37), but both are scheduled in lot 3, after s61 (lot 2). That part of the criterion cannot be tested when s61 ships. And neither s28 AC1 nor s37 AC1/AC6 mentions the designated resident, so nothing downstream will test it. Two possible fixes: limit s61 AC4 to what exists in lot 2 (visibility, "Mes incidents"), or add the designated resident to the criteria of s28 and s37.
2. **major, s56-incident-lifecycle:** complexity 5 kept as a single story. The method rule is that "a 5 never stays one story". A human decision dated 2026-12-03 is recorded, but this review cannot waive the rule. The human must either confirm the exception explicitly, accepting the method deviation, or split it (for example, the lot 1 data migration (AC5) as its own revertible slice).
3. **major, s52-ai-text-suggestion:** same issue. Complexity 5 kept by human decision, which the rule forbids. Confirm the exception explicitly or split it.
4. **major, s47-data-retention:** the PRD promises "durée de conservation des photos **et données**". The ACs only purge files and attachments (AC1-AC2), AC3 keeps the incident data, and the scope of non-file data (comments, descriptions, quotes, reports) is left to research. Half of the perimeter item has no testable criterion.
5. **minor, s33-realtime-manager-queue:** the declared dependencies (s32 only) leave out s20, which provides artisan refusal (AC2), and s17, which provides the filters named in the notes. The file order happens to satisfy them, but the Dependencies field is incomplete.
6. **minor, s34-realtime-comments:** AC2 relies on internal comments (s21), but only s32 is declared. Same issue as finding 5.
7. **minor, s48-account-erasure:** AC2 erases the "nom", but no story collects a resident's name (s01 asks only for email, password and code). Either the criterion is wrong or a collection step is missing.
8. **minor, s51-mcp-manager-tools:** AC4 removes quote validation, merging and out-of-scope closure from the "outils d'écriture du gestionnaire" the PRD promises. The PRD asks for sensitive actions to be "explicites et tracées", not excluded. This scope narrowing should be a human decision now rather than something research confirms later.
9. **minor, s11-common-areas:** the rule "changing the attachment of a common area that has incidents is refused" is only in the notes. It is a visibility invariant (s03) and should be an AC, otherwise it will not be tested.
10. **minor, s27-duplicate-suggestions:** AC5 excludes "fusionné" incidents, a state that only becomes reachable with s29, which comes after. It is testable through seeded state but not reachable in the product when s27 ships; worth a note.

## Verdict
There is no critical finding, so the breakdown can move forward. Findings 1 and 4 should still be fixed in `docs/stories.md`, and the two unsplit 5s (findings 2 and 3) need an explicit human decision before s56 and s52 go to `/ztp-plan`.

Max severity: major
Stories ready: yes
