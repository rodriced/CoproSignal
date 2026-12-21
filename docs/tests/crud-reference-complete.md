---
validated: no
validated by: —
---
# Acceptance tests — crud-reference-complete

> Written by the implementer in tests mode and committed with the tests, alone:
> `test(crud-reference-complete): acceptance tests`. Chore track: there is no test-review
> phase; the human validation of `docs/plans/crud-reference-complete.md` (Escalation check)
> stands in for it, and the human PR review judges these tests.
>
> The new tests are appended to the two files frozen by crud-reference (plan, "Files"): their
> existing tests AC1, AC4 and AC5 are unchanged; only the import lines grew.

| AC | Test | Layer | Red run (skeletons) |
| --- | --- | --- | --- |
| AC6 | `src/features/notes/notes.service.test.ts` › AC6 | service, repository mocked | `promise resolved "undefined" instead of rejecting` |
| AC7 | `src/features/notes/notes.service.test.ts` › AC7 | service, repository mocked | `promise resolved "undefined" instead of rejecting` |
| AC11 | `src/features/notes/notes.service.test.ts` › AC11 | service, repository mocked | `promise resolved "undefined" instead of rejecting` |
| AC8 | `src/features/notes/notes.service.test.ts` › AC8 | service, repository mocked | `promise resolved "undefined" instead of rejecting` |
| AC9 | `src/features/notes/notes.repository.test.ts` › AC9 | repository, real Postgres (`coprosignal_test`) | `expected undefined to match object` (own-agency control) |
| AC10 | — (HTTP status checked in verification, no extra E2E) | page | — |

## Frozen files
- src/features/notes/notes.rules.test.ts
- src/features/notes/notes.service.test.ts
- src/features/notes/notes.repository.test.ts
- e2e/crud-reference.spec.ts

## Findings
No test review on the chore track (see above): `validated: no` records that no reviewer ran,
not a finding against the tests.
