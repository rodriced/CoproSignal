---
validated: no
validated by: —
---
# Acceptance tests — crud-reference

> Written by the implementer in tests mode and committed with the tests, alone:
> `test(crud-reference): acceptance tests`. Chore track: there is no test-review phase; the
> human validation of `docs/plans/crud-reference.md` (Escalation check) stands in for it, and
> the human PR review judges these tests.

| AC | Test | Layer | Red run (skeletons) |
| --- | --- | --- | --- |
| AC1 | `src/features/notes/notes.service.test.ts` › AC1 | service, repository mocked | `expected "vi.fn()" to be called with arguments` |
| AC2 | `e2e/crud-reference.spec.ts` › AC2 | end-to-end, chromium, port 3900 | `expect(page).toHaveURL` — received `/notes/new` |
| AC3 | `src/features/notes/notes.rules.test.ts` › AC3 | pure rules | `expected false to be true` |
| AC4 | `src/features/notes/notes.service.test.ts` › AC4 | service, repository mocked | `promise resolved "undefined" instead of rejecting` |
| AC5 | `src/features/notes/notes.repository.test.ts` › AC5 | repository, real Postgres (`coprosignal_test`) | `expected undefined to match object` |

## Frozen files
- src/features/notes/notes.rules.test.ts
- src/features/notes/notes.service.test.ts
- src/features/notes/notes.repository.test.ts
- e2e/crud-reference.spec.ts

## Findings
No test review on the chore track (see above): `validated: no` records that no reviewer ran,
not a finding against the tests.
