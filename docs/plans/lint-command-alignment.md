---
validated: yes
track: chore
---
# Plan — Chore lint-command-alignment

Branch: `chore/lint-command-alignment`

## Goal
Align the lint command and its documentation on what the pre-commit hook enforces (`lint-staged`,
`eslint --max-warnings=0`), and fix the hooks note in `strategie.md`.

## Done when
- `package.json` script `lint` is `eslint --max-warnings=0 .`: the same severity as `.lintstagedrc.json`.
- `pnpm lint` exits 0 on the repo, and exits non-zero on a temporary file carrying one ESLint warning
  (file removed afterwards, absent from the commit).
- `strategie.md` › Définition de fini keeps `pnpm exec lint-staged`; its notes say `pnpm lint` applies
  the same rule (`--max-warnings=0`) to the whole repo, and describe the hooks exactly:
  pre-commit = `lint-staged`, `gitleaks`, `pnpm typecheck`; commit-msg = `commitlint` then `pnpm test`
  (skipped for the acceptance-test commit); pre-push = refuses `main`, then `pnpm typecheck`, `pnpm test`.
- `AGENTS.local.md` convention line reads « lint : `pnpm lint` (tout le dépôt), `lint-staged` au commit,
  warnings refusés »; `AGENTS.md` reassembled by `install.sh` carries the same line.
- `docs/foundation.md` unchanged.

## Files
- `package.json` (script `lint` only)
- `.claude/rules/04-tests/strategie.md` (Définition de fini notes only)
- `AGENTS.local.md` (Formatage / lint convention line only)
- `AGENTS.md` (reassembled by `/Users/rod/Work/AI/MikeCodeur/zero-to-prod/install.sh`, run from the worktree root)
- `docs/plans/lint-command-alignment.md`

## Escalation check
- Product code that changes behavior: no (dev script and docs).
- Schema migration: no. Authorization: no. API contract: no. Business rule: no.
- Runtime dependency added or upgraded: no.

## Verification
Once each: `pnpm lint` on the repo (expected exit 0; any warning → list it and stop); `pnpm lint` with a
temporary `src/lint-probe.ts` holding one warning (expected non-zero), then delete the file; grep
`max-warnings` / `lint-staged` in `AGENTS.local.md`, `AGENTS.md`, `strategie.md`, `package.json`;
`git diff --stat dev` limited to the files above. No test suite: no code under test changes.

## Tasks (ordered)
1. [x] `package.json`: `"lint": "eslint --max-warnings=0 ."`.
2. [x] `strategie.md`: rewrite the two notes under Définition de fini as in Done when.
3. [x] `AGENTS.local.md`: update the lint convention line; rerun `install.sh` to reassemble `AGENTS.md`.
4. [x] Run the verification; commit `chore: align lint command on the pre-commit hook`.
