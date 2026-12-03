# Stories Review: CoproSignal

> Fresh-context review of `docs/stories.md` against `docs/prd.md`. Each issue is classified critical, major or minor.

**Sources reviewed:** `docs/prd.md` and `docs/stories.md` at commit f57a324 on branch `dev`. No intents are linked (`docs/intents/` does not exist), and every story gives `docs/prd.md` as its Source. Because the PRD makes it the living reference, these parts of `docs/brief.md` were also checked: the "Qui le voit" table (l.51-57), the US table (l.102-143), the simplified lot 1 stories (l.275-283) and the lot breakdown (l.305-309). The previous review (written at a9a3437) was compared to see which findings had been fixed.

## Perimeter coverage
| PRD feature | Covered by | OK? |
|---|---|---|
| L1 Signup with building code and unit choice; login; logout | s01 | ✅ |
| L1 Report with one photo, in own unit or any common area | s02 | ✅ |
| L1 Visibility by location ("Qui le voit") + isolation between agencies | s03, s04 (later rows: s19, s27, s39, s61) | ✅ |
| L1 Mes incidents / Incidents de ma résidence / detail with status timeline | s02 AC6, s03 AC9, s05 AC5 | ✅ |
| L1 Manager queue filtered by residence and status | s04 | ✅ |
| L1 Qualification + simple statuses with mandatory comment (simplified US-13) | s05 | ✅ |
| L1→2 Public comments, then internal comments | s06, s21 | ✅ |
| L2 Residences, buildings, units, common areas, CSV import, API Adresse | s09, s10, s11, s54 | ✅ |
| L2 Invited managers, portfolio, unit validation | s12, s14 | ✅ |
| L2 Resident invitation, regenerable building code | s15 | ✅ |
| L2 Agency settings incl. quote threshold | s13 | ✅ |
| L2 Full manager queue (sort + building/category filters) | s16, s17 | ✅ |
| L2 Mandatory 2FA for staff | s07 (+ s08 AC2, s12 AC1) | ✅ |
| L2 Super-admin creates an agency | s08 | ✅ |
| L2 Contractor referencing | s18 | ✅ |
| L2 Full lifecycle (11 statuses), accept/refuse, 48 h reminder, contractor access ends at closure + 30 days | s56, s19, s20, s38 (the move to lot 3 is documented) | ✅ (dead ends, see major finding 3) |
| L2 PDF quote, validation, threshold | s22, s23 | ✅ |
| L2 Intervention closure: before/after photos + report | s24 | ✅ |
| L3 Magic link | s25 | ✅ |
| L3 Multiple photos, duplicates by location, "Moi aussi", merge | s26, s27, s29 | ✅ |
| L3 Emergency: on-call manager, SMS, emergency number | s30, s31 | ✅ |
| L3 Real time: queue, status, comments | s32, s33, s34 (polling, decision recorded) | ✅ |
| L3 Email/push/SMS notifications with per-channel/per-event preferences | s28, s35, s36, s55 | ✅ |
| L3 Confirm/reopen, auto-confirm at 7 days | s37 | ✅ |
| L4 Council: members, quotes, opinion above threshold | s39, s40 | ✅ |
| L4 Target-delay reminders | s41 | ✅ |
| L4 Intervention slot, residents notified, .ics | s42 | ✅ |
| L4 Residence history, PDF/CSV export | s43 | ✅ |
| L4 One contractor account across agencies | s44, s59 | ✅ |
| L4 Internal contractor rating | s45 | ✅ |
| L4 Temporary read-only support access, logged | s46 | ✅ |
| L4 GDPR retention of photos and data; erasure on request | s47 (AC2-AC4 now cover non-file data), s48 | ✅ |
| L5 Agency dashboard | s49 | ✅ |
| L5 MCP server: read tools, then manager write tools | s50, s51 | ✅ (s51 narrows the scope, see minor finding 10) |
| L5 AI category + urgency suggestion from photo + description | s52, s60, s53 | ✅ |
| PRD deviations of 2026-12-03 (Qualifié→Résolu, rejected quote→Assigné, duplicate preview + subscriber visibility, staff report on behalf of a resident, reopening up to D+15) | s56 AC4, s23 AC2, s27 AC1/AC6, s61, s37 AC3 | ✅ |
| Security tests: one per "Qui le voit" row, isolation between two agencies, same rules over MCP | s03 (notes + AC7), s50 AC3/AC4 | ✅ |
| Logging: quote validation, support access, role change | s23 AC5, s46 AC5, s12 AC5, s39 AC5 | ✅ |

- [x] Every feature of the PRD "In scope (core loop)" table is delivered by at least one story.
- [x] Every linked intent is accepted and its outcome covered; canonical tracker sources verified. Not applicable: no linked intent.

## Scope
- [x] Any change to a PRD exclusion has an explicit approved intent decision. No exclusion comes back: no native app, no secondary unions, no offline mode, no REST/webhooks, no cross-agency usage stats, no AI or semantic duplicate detection (s27 matches duplicates by location only). s59 reads several tenants for a single contractor; that is not platform supervision.
- [x] No story goes beyond the perimeter. s54 comes from the brief. s07 AC5 (lockout) and s59 are flagged as agent decisions for research to confirm.

## Story quality
- [x] Each story is an end-to-end shippable slice, not a technical layer. The seed is a task inside s01.
- [~] Every acceptance criterion can become a test. Exceptions: s40 AC3 has an undefined outcome, and the second sentence of s61 AC4 is a cross-reference, not a criterion (minor findings).
- [x] Agentic notes are present and useful in every story.
- [ ] Complexity scored; no unsplit 5; every 4 states its risk. Every 4 states its risk (s03, s09, s12, s61, s18, s19, s27, s28, s31, s36, s39, s44, s46, s50, s53). s56 and s52 are still 5.

## The list as a whole
- [~] Dependency order executable: no cycle, no forward reference. There is no cycle and no blocking forward reference. Some dependencies are left undeclared (s33, s34), and s27 refers to a state (Fusionné) that only s29, later in the list, makes reachable.
- [x] Ids well formed, unique and stable. s54/s55/s56/s59/s60/s61 are placed by dependency, and the gaps s57/s58 are documented in the header. The lot table matches the body.
- [x] No overlap. The s16/s56, s23/s40, s18/s44, s44/s59 and s52/s60/s53 pairs are clean successive evolutions.

## Findings
1. **major, s56-incident-lifecycle:** it is still complexity 5 as a single story. The product owner's exception of 2026-12-03 is recorded, and the AC5 migration is isolated in its own revertible commit. But the method rule says a 5 never stays one story, and this review cannot waive it. The human must accept this residual major knowingly, or split the story.
2. **major, s52-ai-text-suggestion:** the same applies: complexity 5 kept by an explicit human exception. The residual major stands unless the human accepts it or splits the story.
3. **major, s56 transition table (affects s20 and s40):** the lifecycle has dead ends, and s56 AC1 refuses any transition that is not in the table.
   - (a) **Unfavourable council.** There is no exit from "Avis du conseil" when the majority is unfavourable, there is a tie, or no opinion arrives within 5 days. The table only has Avis du conseil → Devis validé, and s40 AC3 forbids validation without a favourable majority, so the incident is stuck. An Avis du conseil → Assigné transition (quote refused) is missing, and s40 needs a criterion for it.
   - (b) **Assigned contractor.** The only way out of "Assigné" before a quote is the contractor's own refusal (s20). A contractor who never answers after the 48 h reminder, or one deactivated while assigned, blocks the incident: no story lets the manager unassign or reassign. The s21 notes already assume a "réassignée" mission that no story delivers.
4. **minor, s33-realtime-manager-queue:** still open from the last review. Its dependencies list only s32. They leave out s20 (contractor refusal, AC2) and s17 (filters named in the notes).
5. **minor, s34-realtime-comments:** still open. AC2 relies on internal comments (s21), but only s32 is declared.
6. **minor, s27-duplicate-suggestions:** still open. AC5 excludes "fusionné" incidents, a state only s29 (later) makes reachable. This needs a note that the criterion is tested on seeded state.
7. **minor, designated resident (s61) left out downstream:**
   - s55 AC3 and s42 AC3 notify "l'auteur et les abonnés" only.
   - s29 AC2 subscribes the author of the merged duplicate, but not its designated resident. That resident would lose track of the incident.
   - s47 AC3 removes links to the author and subscribers, but not to the designated resident.

   s61 AC4 promises this resident the author's rights, so each of these criteria should name them. Also, the second sentence of s61 AC4 ("Les stories suivantes (s28, s37) le traitent aussi comme l'auteur") cannot be tested inside s61 and reads better as a note.
8. **minor, s40-council-quote-opinion:** AC3 leaves undefined what happens on a tie or when no opinion is given within 5 days. It is deferred to research, but as written the criterion cannot be tested on those paths. This is tied to major finding 3a.
9. **minor, s47-data-retention:** AC1 says the retention period applies to "photos et pièces jointes", while AC3 uses the same period to purge descriptions, comments and links to people. AC1's wording should cover all the purged data.
10. **minor, s51-mcp-manager-tools:** still open. AC4 removes quote validation, merging and out-of-scope closure from the "outils d'écriture du gestionnaire" the PRD promises. The PRD asks for sensitive actions to stay "explicites et tracées", not to be excluded. Narrowing the scope should be a human decision now, not one research confirms later.
11. **minor, s17-manager-queue-full:** the PRD and US-12 ask for a sort "par urgence". s17 sorts by priority (s16), and no story makes an incident flagged urgent by a resident (s31) stand out in the queue (s17 or s33). Either state that priority stands in for urgency, or add the urgent flag to the sort.

Fixed since a9a3437: s61 forward reference (s28 AC1 and s37 AC1/AC3/AC6 now name the designated resident), s47 non-file data purge, s48 "nom", s11 rule on changing a common area's attachment (now AC4).

## Verdict
There is no critical finding. Before s19/s20/s40 reach `/ztp-plan`, the lifecycle dead ends (finding 3) should be fixed in `docs/stories.md`: an exit from "Avis du conseil" and manager-side unassignment. The two unsplit 5s (s56, s52) remain residual majors, carried by the recorded human exception.

Max severity: major
Stories ready: yes
