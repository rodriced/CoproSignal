---
validated: yes
track: chore
---
# Plan — Chore crud-reference-complete

Branch: `chore/crud-reference-complete`

## Goal
Complete the reference CRUD `Note` (merged in #8) with update, publish/unpublish/archive and delete, and make an unknown note id a real 404.

## Done when
- `/notes/<id>/edit` edits a draft's title and body; a published or archived note cannot be edited.
- The detail page offers Publish (draft), Unpublish and Archive (published), and Delete; each goes through a Server Action → service → repository, and the result is visible after reload.
- `publishNote(ctx, input, now)` sets `status = published` and `published_at = now` (injected clock); `unpublishNote` sets `status = draft` and clears `published_at`, so a published note can be edited again; `archiveNote` and `unpublishNote` use `canTransition` (new transition published → draft in `notes.rules.ts`). Forbidden transition → `ConflictError`, nothing written.
- Deleting removes the row; the note then answers as not found.
- An unknown or other-agency note id on `/notes/<id>` and `/notes/<id>/edit` answers **HTTP 404**, with a French not-found page. If Cache Components makes a real 404 status impossible after streaming starts, the implementer stops and reports the mechanism found instead of shipping a 200.
- New tests (budget 25, 5 used today): AC6–AC9 below, each proven red first, then frozen. Existing frozen tests unchanged.
- `docs/reference/crud.md`: service, action, page and test sections show update/publish/archive/delete; section 9 ("Ce qui manque") no longer lists publish/modify.
- `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm test:e2e` (crud-reference + smoke) green.

## Acceptance criteria
- AC6 — a draft is updated; a published note cannot be updated (`ConflictError`, nothing written). Service test.
- AC7 — publish sets `published` + `published_at = now`; publishing an archived note is refused, nothing written. Service test.
- AC11 — unpublish returns a published note to `draft` with `published_at` cleared; unpublishing a draft is refused, nothing written. Service test.
- AC8 — delete removes the note; deleting an unknown id → `NotFoundError`. Service test.
- AC9 — update and delete of another agency's note touch 0 rows (RLS on `UPDATE`/`DELETE`). Repository test, real Postgres.
- AC10 — unknown note id → French not-found page with `noindex`. **Human decision (2026-12-21): HTTP status stays 200** (Cache Components sends the shell before the lookup; a real 404 needs the Proxy). Missing and other-agency ids answer identically, so nothing leaks. Project-wide choice deferred to an ADR when incidents (s02/s03) meet the same issue.

## Files
- `src/features/notes/`: `notes.rules.ts` (add published → draft; the frozen AC3 test stays valid), `notes.input.ts`, `notes.repository.ts`, `notes.service.ts`, `notes.actions.ts`, `notes.service.test.ts`, `notes.repository.test.ts`; `components/` (`note-form.tsx` reused for edit, new `note-actions.tsx` client leaf, `note-detail.tsx`)
- `src/app/(app)/notes/[noteId]/page.tsx`, `src/app/(app)/notes/[noteId]/edit/page.tsx`, `src/app/(app)/not-found.tsx` (or the segment's `not-found.tsx`)
- `src/server/errors.ts` (only if a code translation is missing)
- `docs/reference/crud.md`, `docs/decisions/021-reference-crud.md` is immutable: a new consequence goes in the guide, not in ADR 021
- `docs/tests/crud-reference-complete.md` (needed by the commit-msg hook for the red test commit), this plan

## Escalation check
Product code that changes behavior: yes · schema migration: no (`status`, `published_at` exist) · authorization: no (agency RLS only, no CASL) · API contract: no · business rule: reference only (transitions) · runtime dependency: no.
**Human decision (2026-12-21): run as a chore anyway**, same as crud-reference. No review phase: this validation, the verification and the human PR review stand in for it.

## Sandbox
Same as crud-reference: `.env.test` / local `coprosignal_test`, port 3900, `playwright.config.ts` already loads `.env.test`. No `.env.local` read or copied. `e2e/crud-reference.spec.ts` stays the single scenario, unchanged.

## Verification
Focused `pnpm vitest run {files}` per task; once at the end: `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm test:db:reset`, `pnpm test:e2e e2e/crud-reference.spec.ts e2e/smoke.spec.ts`; HTTP status of `/notes/<random-uuid>` and `/notes/<random-uuid>/edit` = 404; UI check (Playwright screenshots, mobile + desktop): edit, publish, unpublish then edit, archive, delete. Results in `docs/verif/crud-reference-complete.md`.

## Tasks (ordered)
1. [x] `pnpm test:db:reset`
2. [x] Acceptance tests AC6–AC9 and AC11 (+ skeletons), proven red, committed `test(crud-reference-complete): acceptance tests`
3. [x] Input schemas, repository (`updateNoteById`, `deleteNoteById`, select for update), services (`updateNote`, `publishNote`, `unpublishNote`, `archiveNote`, `deleteNote`)
4. [x] Actions, edit page, `note-actions.tsx`, `data-testid` on the new buttons
5. [x] Not-found page for unknown ids (AC10: 200 + noindex, human decision)
6. [x] Update `docs/reference/crud.md`
7. [x] Full verification, UI check, verification record
