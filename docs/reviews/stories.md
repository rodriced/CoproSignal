# Stories review: CoproSignal

> I reviewed `docs/stories.md` with fresh context against `docs/prd.md`. No intents are linked. I classified each issue as critical, major or minor.

**Sources reviewed:**
- `docs/prd.md` and `docs/stories.md`, both at commit e7787bb on branch `dev`. That is the last commit touching either file, and the working tree was clean.
- `docs/brief.md`, which the PRD names as its reference. I only spot-checked it, for cabinet settings and US-07, US-10, US-11, US-22 and US-30.
- There are no intents and no `docs/intents/` directory. Every story says `Source: docs/prd.md`.
- I did not judge `docs/lots.md`, as asked. The missing ids s56, s57 and s58 are explained in the file header, and that explanation is consistent.

## Perimeter coverage
| PRD feature | Covered by | OK? |
|---|---|---|
| Sign up with building code, choose a unit; log in, log out | s01 | ✅ |
| Report with title, description, category, location, one photo; own unit or any common area, never another resident's unit | s02 | ✅ |
| Visibility by location ("Qui le voit" table) and isolation between cabinets | s03, s04, s19, s27, s39, s61 | ✅ |
| Tracking: "Mes incidents", "Incidents de ma résidence", detail page with status timeline | s02 AC6, s03 AC9, s05 AC5 | ✅ |
| Manager queue filtered by residence and status | s04 | ✅ |
| Qualification and first statuses with mandatory comment | s05, s16 | ✅ |
| Public and internal comments | s06, s21 | ✅ |
| Administration: residences, buildings, units, common areas, CSV import, API Adresse | s09, s10, s11, s54 | ✅ |
| Invited managers and portfolio; manager validates the resident's unit | s12, s14 | ✅ |
| Manager invites a resident; regenerable building code | s15 (code made visible by s09 AC8) | ✅ |
| Cabinet settings, including each residence's quote threshold | s13 (retention period in s47) | ✅ |
| Full manager queue: sort by urgency and age, filters by building and category | s17 | ✅ |
| Mandatory 2FA for staff and super-admin, logged reset of a lost second factor | s07 | ✅ |
| Forgotten password reset by email link | s64 | ✅ |
| Super-admin creates a cabinet | s08 | ✅ |
| Contractor referencing (trades, area) | s18 | ✅ |
| Full lifecycle with 11 statuses, assignment, accept or reasoned refusal, 48 h reminder, contractor access ends 30 days after closure | s05 (transition table), s19, s20, s24, s29, s37, s38, s40 | ✅ |
| PDF quote, manager validation, residence threshold | s22, s23, s40 | ✅ |
| Intervention closure with before/after photos and report | s24 | ✅ |
| Magic link login | s25 | ✅ |
| Several photos, same-location duplicates, "Moi aussi", merging | s26, s27, s29 | ✅ |
| Emergency: on-call manager, SMS, emergency number shown | s30, s31 | ✅ |
| Real time: queue, status, comments | s32, s33, s34 | ✅ |
| Email, push and SMS notifications with preferences per channel and event | s63, s28, s35, s36, s55 | ✅ |
| Resident confirms or reopens; automatic confirmation at 7 days | s37 | ✅ |
| Council: members, access to quotes, opinion above threshold | s39, s40 | ✅ |
| Reminders on target delays by priority | s41 | ✅ |
| Intervention slot, residents notified, .ics file | s42 | ✅ |
| Residence history for the general assembly, PDF and CSV exports | s43 | ✅ |
| One contractor account for several cabinets | s44, s59 | ✅ |
| Internal contractor rating | s45 | ✅ |
| Temporary, logged, read-only support access | s46 | ✅ |
| GDPR: retention period and erasure on request | s47, s48, s55 AC7 | ✅ |
| Cabinet dashboard | s49 | ✅ |
| MCP server: read tools, then manager write tools, same rights | s50, s51 | ✅ |
| AI category and urgency suggestion from photo and description | s52, s62, s60, s53 | ✅ |

**PRD constraints and success criteria also checked:**
- Isolation from the first story: s01 and s03 AC7.
- No public file URLs: s02 AC7, s22 AC5, s24 AC5, s26 AC3, s53 AC3.
- Sensitive actions logged: s12 AC5, s23 AC5, s39 AC5, s40 AC6, s46 AC5.
- Same rules over MCP: s50 AC3 to AC5.
- Measurable targets: SMS within 30 s (s31 AC2), status update within 3 s (s32 AC1), suggestion within 5 s (s62 AC2).
- Demo seed with Marie and Paul: s01.
- Data for the pilot measurement: s61 AC5.

- [x] Every feature of the PRD "In scope (core loop)" table is delivered by at least one story
- [x] Every linked intent is accepted and its outcome covered; canonical tracker sources verified (not applicable: no intents)

## Scope
- [x] Any change to a PRD exclusion has an explicit approved intent decision (no exclusion is touched)
- [x] No story goes beyond the perimeter. Each exclusion checked:
  - Native app, secondary syndicates per building, super-admin usage supervision: absent.
  - Offline mode: s32 AC3 is only a resync after a network outage, not offline mode.
  - Public REST API and webhooks: absent. The MCP server replaces them.
  - AI duplicate detection: duplicates are matched by location only (s27). s52 uses keywords to suggest a category, which is not duplicate detection.
  - s59 and s54 derive from in-scope features and from the brief.
  - s61, s27 AC1/AC6 and s37's reopen after closure match the deviations the PRD records under Reference.

## Story quality
- [x] Each story is an end-to-end shippable slice, not a technical layer. s52 is a deliberate stepping stone, but it ships keyword suggestion to residents and declares its own gap.
- [x] Every acceptance criterion can become a test. Values left to research or plan (5 tries, 15 min, 30 min, default retention) are flagged as proposals to confirm.
- [x] Agentic notes present and useful in all 61 stories
- [x] Complexity scored and no 5 left. All sixteen 4s state their risk in the notes: s03, s09, s12, s61, s63, s18, s19, s27, s31, s36, s39, s44, s46, s50, s62, s53.

## The list as a whole
- [x] Dependency order executable: no cycle, and no story depends on one placed after it. The order works top to bottom. A few dependencies are missing from the declarations (see findings).
- [x] Ids well-formed (`s<number>-<slug>`), unique and stable. There are 61 ids, and the header's placement notes match the file order.
- [x] No overlap or duplication between stories. Each place where a later story changes an earlier one is stated in the later story's notes, except s07 (see findings): s14→s01, s16→s05, s40→s23, s44→s18, s28/s63.

## Findings
- **minor**, s16-qualify-incident: it declares only s12, yet AC1 changes s05's Signalé → Qualifié transition. None of its declared dependencies leads back to s05 (s12→s09→s08→s07→s04→…). The file order is correct, but anything that schedules by declared dependencies could run s16 before s05. It should declare s05.
- **minor**, s07-staff-two-factor: AC1 forces 2FA enrolment before a manager can access anything. That contradicts s01 AC6 ("the seeded manager can log in with email and password"), whose acceptance test will already be frozen. Unlike s14, s16, s40 and s44, s07's notes do not say it changes an earlier story, so its cycle may stop on a frozen test it believes is wrong.
- **minor**, s25-magic-link: it sends email but declares only s07. Neither s07 nor its chain brings an email provider (s08 or s64 does). s08 and s64 each say they plug in the provider "if delivered first", but s25 is not mentioned.
- **minor**, s35-notification-preferences: its event list comes from s29 and s31, which it does not declare (only s28). AC1 says email is "the only channel at this stage" although s31's SMS exists before it. The note explains why, but the criterion is worded inaccurately.
- **minor**, s41-target-delay-reminders: the daily email to the manager is not tied to s35's preferences, and s41 does not depend on s35. s42 AC3 does say "according to their preferences". The PRD asks for preferences per channel and per event, so it is unclear whether this event can be switched off.
- **minor**, s48-account-erasure: AC2 erases a "téléphone" that no resident has yet; the resident mobile number arrives with s55, and the s48 note says so itself. Also, erasure only covers residents. Erasure for other people with personal data (contractors, staff) is left to research. That is acceptable, but nothing yet traces it to the PRD's "suppression sur demande".
- **minor**, s49-agency-dashboard: AC4 opens the dashboard to "le personnel du cabinet". It does not say whether a manager sees every residence of the cabinet or only those in their portfolio, which is the rule s04 AC2 applies elsewhere.
- **minor**, s09-manage-residences: the note says "s46 lui interdit toute donnée métier d'un cabinet sans accès accordé". The ban is actually in s08 AC7; s46 only opens it temporarily, as its own note says. This is a stale cross-reference.

There are no critical or major issues. Coverage of the PRD is complete and nothing leaks out of scope.

## Verdict
Max severity: minor
Stories ready: yes
